/**
 * Security Rules Specification & Verification Matrix for Pantry Pintar
 * Verifies the "Dirty Dozen" adversarial payloads against firestore.rules.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Profile Read',
    operation: 'get',
    path: '/users/alice',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User PII Read',
    operation: 'get',
    path: '/users/alice',
    auth: { uid: 'bob', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Users Collection Scraping',
    operation: 'list',
    path: '/users',
    auth: { uid: 'alice', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection on Profile Create',
    operation: 'create',
    path: '/users/alice',
    auth: { uid: 'alice', email_verified: true },
    payload: {
      uid: 'alice',
      name: 'Alice',
      email: 'alice@gmail.com',
      avatar: '',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unverified Email Write',
    operation: 'create',
    path: '/users/unverified',
    auth: { uid: 'unverified', email_verified: false },
    payload: {
      uid: 'unverified',
      name: 'Unverified',
      email: 'u@example.com',
      avatar: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Identity Spoofing on Saved Recipe',
    operation: 'create',
    path: '/users/alice/saved_recipes/recipe_1',
    auth: { uid: 'alice', email_verified: true },
    payload: {
      userId: 'bob',
      title: 'Nasi Lemak',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Orphaned Saved Recipe Without Parent User Doc',
    operation: 'create',
    path: '/users/charlie/saved_recipes/recipe_1',
    auth: { uid: 'charlie', email_verified: true },
    payload: {
      userId: 'charlie',
      title: 'Nasi Lemak',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'ID Poisoning with Invalid Characters',
    operation: 'create',
    path: '/users/alice/saved_recipes/invalid$id!@#',
    auth: { uid: 'alice', email_verified: true },
    payload: {
      userId: 'alice',
      title: 'Nasi Lemak',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Array Exhaustion / Invalid Element Type',
    operation: 'create',
    path: '/users/alice/saved_recipes/recipe_2',
    auth: { uid: 'alice', email_verified: true },
    payload: {
      userId: 'alice',
      title: 'Nasi Lemak',
      ingredients: [12345],
      instructions: [],
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable Field Tampering on Update',
    operation: 'update',
    path: '/users/alice/saved_recipes/recipe_1',
    auth: { uid: 'alice', email_verified: true },
    payload: {
      title: 'Hacked Title',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Client Timestamp Forgery on Rating',
    operation: 'create',
    path: '/users/alice/ratings/rating_1',
    auth: { uid: 'alice', email_verified: true },
    payload: {
      userId: 'alice',
      recipeTitle: 'Nasi Lemak',
      stars: 5,
      createdAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unauthorized Catalog Write',
    operation: 'create',
    path: '/explore_and_country/exp_1',
    auth: { uid: 'alice', email_verified: true },
    payload: {
      title: 'Injected Recipe',
      isPublished: true,
    },
    expected: 'PERMISSION_DENIED',
  },
];
