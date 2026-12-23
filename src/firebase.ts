import { initializeApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  indexedDBLocalPersistence,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  serverTimestamp,
  runTransaction,
} from 'firebase/firestore';
import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import firebaseConfig from '../firebase-applet-config.json';
import { GUEST_UID, addGuestRecipe, getGuestRecipes, removeGuestRecipe } from './guest';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
// The Android app does not use popups, so it skips the web-only popup setup in getAuth().
export const auth = Capacitor.isNativePlatform()
  ? initializeAuth(app, { persistence: indexedDBLocalPersistence })
  : getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup connection check required by Firebase guidelines
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

// Blueprint-aligned validation & sanitization helpers
const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const inFlightProfileSyncs = new Map<string, Promise<void>>();
const syncedProfileUids = new Set<string>();

export function sanitizeDocId(raw: string, fallbackPrefix = 'rec'): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 100);
  if (cleaned && VALID_ID_REGEX.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}_${Date.now()}`;
}

function clampString(val: unknown, maxLen: number, fallback = ''): string {
  const trimmed = typeof val === 'string' ? val.trim() : '';
  const resolved = trimmed || fallback;
  return resolved.slice(0, maxLen);
}

function clampStringList(val: unknown, maxItems: number, maxItemLen = 300): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => String(item ?? '').trim().slice(0, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

/** Google blocks sign-in popups inside Android apps, so Android's own account picker is used instead. */
async function signInWithNativeGoogle() {
  const { credential } = await FirebaseAuthentication.signInWithGoogle();
  if (!credential?.idToken) {
    throw new Error('Google did not return a sign-in token.');
  }
  return signInWithCredential(auth, GoogleAuthProvider.credential(credential.idToken));
}

export async function signInWithGooglePopup(): Promise<User> {
  const result = Capacitor.isNativePlatform()
    ? await signInWithNativeGoogle()
    : await signInWithPopup(auth, googleProvider);
  await syncUserProfile(result.user);
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  syncedProfileUids.clear();
  await signOut(auth);
  if (Capacitor.isNativePlatform()) {
    // Forget the chosen Google account so the picker appears again next time.
    await FirebaseAuthentication.signOut().catch(() => {});
  }
}

export function subscribeToAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Atomically ensures /users/{uid} exists in Firestore before any subcollection writes.
 * Deduplicates concurrent calls from signInWithPopup and onAuthStateChanged.
 */
export async function syncUserProfile(user: User): Promise<void> {
  const uid = user.uid;
  if (!uid || !VALID_ID_REGEX.test(uid)) return;

  if (syncedProfileUids.has(uid)) {
    return;
  }

  const existingPromise = inFlightProfileSyncs.get(uid);
  if (existingPromise) {
    return existingPromise;
  }

  const syncTask = (async () => {
    const userPath = `users/${uid}`;
    const userRef = doc(db, 'users', uid);

    const name = clampString(
      user.displayName || user.email?.split('@')[0] || 'Google User',
      120,
      'Google User'
    );
    const email = clampString(user.email || 'user@example.com', 254, 'user@example.com');
    const avatar = clampString(user.photoURL || '', 1000, '');

    try {
      await runTransaction(db, async (tx) => {
        const snap = await tx.get(userRef);
        if (!snap.exists()) {
          tx.set(userRef, {
            uid,
            name,
            email,
            avatar,
            createdAt: serverTimestamp(),
            lastLoginAt: serverTimestamp(),
          });
        } else {
          tx.update(userRef, {
            name,
            avatar,
            lastLoginAt: serverTimestamp(),
          });
        }
      });
      syncedProfileUids.add(uid);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }
  })().finally(() => {
    inFlightProfileSyncs.delete(uid);
  });

  inFlightProfileSyncs.set(uid, syncTask);
  return syncTask;
}

export interface SavedRecipeInput {
  title: string;
  description?: string;
  cuisineType?: string;
  country?: string;
  category?: string;
  prepTime?: string;
  cost?: string;
  difficulty?: string;
  image?: string;
  youtubeUrl?: string;
  ingredients?: string[];
  instructions?: string[];
  rating?: number;
  ratingCount?: number;
}

function toRecipeItem(id: string, data: any) {
  return {
    ...data,
    id,
    cuisine_type: data.cuisineType,
    youtube_url: data.youtubeUrl,
    rating_count: data.ratingCount,
  };
}

export async function fetchUserSavedRecipes(uid: string): Promise<any[]> {
  if (!uid || !VALID_ID_REGEX.test(uid)) return [];
  if (uid === GUEST_UID) return getGuestRecipes().map((r) => toRecipeItem(r.id, r));
  const colPath = `users/${uid}/saved_recipes`;
  try {
    const q = query(
      collection(db, 'users', uid, 'saved_recipes'),
      where('userId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => toRecipeItem(d.id, d.data()));
    // Sort newest first in memory (avoids requiring a custom composite index)
    items.sort((a: any, b: any) => {
      const aSec = a.createdAt?.seconds ?? 0;
      const bSec = b.createdAt?.seconds ?? 0;
      return bSec - aSec;
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function saveUserRecipe(uid: string, input: SavedRecipeInput): Promise<string> {
  if (!uid || !VALID_ID_REGEX.test(uid)) {
    throw new Error('Invalid user ID.');
  }
  const currentUser = auth.currentUser;
  if (currentUser && currentUser.uid === uid) {
    await syncUserProfile(currentUser);
  }

  const recipeId = sanitizeDocId(input.title, 'recipe');
  const docPath = `users/${uid}/saved_recipes/${recipeId}`;
  const recipeRef = doc(db, 'users', uid, 'saved_recipes', recipeId);

  const ratingNum =
    typeof input.rating === 'number' && !Number.isNaN(input.rating)
      ? Math.min(5, Math.max(0, Number(input.rating)))
      : 4.8;
  const ratingCountNum =
    typeof input.ratingCount === 'number' && !Number.isNaN(input.ratingCount)
      ? Math.min(1000000, Math.max(0, Math.round(Number(input.ratingCount))))
      : 1;

  const recipeData = {
    userId: uid,
    title: clampString(input.title, 200, 'Untitled Recipe'),
    description: clampString(input.description || '', 2000),
    cuisineType: clampString(input.cuisineType || '', 120),
    country: clampString(input.country || '', 100),
    category: clampString(input.category || '', 100),
    prepTime: clampString(input.prepTime || '', 60),
    cost: clampString(input.cost || '', 60),
    difficulty: clampString(input.difficulty || '', 60),
    image: clampString(input.image || '', 1000),
    youtubeUrl: clampString(input.youtubeUrl || '', 500),
    ingredients: clampStringList(input.ingredients, 50),
    instructions: clampStringList(input.instructions, 50),
    rating: ratingNum,
    ratingCount: ratingCountNum,
  };

  if (uid === GUEST_UID) {
    addGuestRecipe(recipeId, recipeData);
    return recipeId;
  }

  const payload = {
    ...recipeData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await runTransaction(db, async (tx) => {
      const existingSnap = await tx.get(recipeRef);
      if (!existingSnap.exists()) {
        tx.set(recipeRef, payload);
      }
    });
    return recipeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function deleteUserRecipe(uid: string, recipeId: string): Promise<void> {
  if (!uid || !VALID_ID_REGEX.test(uid) || !recipeId || !VALID_ID_REGEX.test(recipeId)) {
    return;
  }
  if (uid === GUEST_UID) {
    removeGuestRecipe(recipeId);
    return;
  }
  const docPath = `users/${uid}/saved_recipes/${recipeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'saved_recipes', recipeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function updateSavedRecipeRating(
  uid: string,
  recipeId: string,
  rating: number,
  ratingCount: number
): Promise<void> {
  if (!uid || !VALID_ID_REGEX.test(uid) || !recipeId || !VALID_ID_REGEX.test(recipeId)) {
    return;
  }
  const docPath = `users/${uid}/saved_recipes/${recipeId}`;
  const recipeRef = doc(db, 'users', uid, 'saved_recipes', recipeId);
  try {
    const snap = await getDoc(recipeRef);
    if (!snap.exists()) return;
    await updateDoc(recipeRef, {
      rating: Math.min(5, Math.max(0, Number(rating))),
      ratingCount: Math.min(1000000, Math.max(0, Math.round(Number(ratingCount)))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function saveUserRating(uid: string, recipeTitle: string, stars: number): Promise<void> {
  if (!uid || !VALID_ID_REGEX.test(uid)) return;
  const currentUser = auth.currentUser;
  if (currentUser && currentUser.uid === uid) {
    await syncUserProfile(currentUser);
  }

  const ratingId = sanitizeDocId(recipeTitle, 'rate');
  const docPath = `users/${uid}/ratings/${ratingId}`;
  const ratingRef = doc(db, 'users', uid, 'ratings', ratingId);
  const clampedStars = Math.min(5, Math.max(1, Math.round(Number(stars))));

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ratingRef);
      if (!snap.exists()) {
        tx.set(ratingRef, {
          userId: uid,
          recipeTitle: clampString(recipeTitle, 200, 'Recipe'),
          stars: clampedStars,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.update(ratingRef, {
          stars: clampedStars,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function fetchUserRatingsMap(uid: string): Promise<Record<string, number>> {
  if (!uid || !VALID_ID_REGEX.test(uid)) return {};
  const colPath = `users/${uid}/ratings`;
  try {
    const q = query(
      collection(db, 'users', uid, 'ratings'),
      where('userId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    const map: Record<string, number> = {};
    snap.docs.forEach((d) => {
      const data = d.data();
      if (typeof data.recipeTitle === 'string' && typeof data.stars === 'number') {
        map[data.recipeTitle] = data.stars;
      }
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function fetchExploreCatalogFromFirestore(): Promise<any[]> {
  if (!auth.currentUser) return [];
  const colPath = 'explore_and_country';
  try {
    const q = query(
      collection(db, colPath),
      where('isPublished', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}
