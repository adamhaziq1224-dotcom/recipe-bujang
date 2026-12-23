# Firestore Security Specification

## 1. Data Invariants
1. **Strict PII Isolation**: A user's `/users/{userId}` document contains PII (`email`, `name`, `avatar`) and MUST only be readable (`get`) and writable (`create`, `update`) by `request.auth.uid == userId`. Listing `/users` is strictly denied (`allow list: if false`).
2. **Master Gate Relational Ownership**: A `/users/{userId}/saved_recipes/{recipeId}` or `/users/{userId}/ratings/{ratingId}` document cannot be created unless the parent `/users/{userId}` document exists and `incoming().userId == request.auth.uid == userId`.
3. **Verified Google Identity**: All write operations require `request.auth != null && request.auth.token.email_verified == true`.
4. **Immutable Ownership & Timestamps**: `uid` / `userId` and `createdAt` can never be mutated after creation; `createdAt` on create and `updatedAt` / `lastLoginAt` on create/update must equal `request.time`.
5. **Bounded Payloads & Path Hardening**: Every single-doc operation validates document IDs via `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars). Every string enforces explicit `.size()` bounds and arrays enforce `.size() <= 50` plus first-element type validation.
6. **Zero Cross-User Contamination**: List queries on subcollections enforce `request.auth.uid == userId && resource.data.userId == request.auth.uid`.
7. **Read-Only Explore Catalog**: `/explore_and_country/{recipeId}` only allows authenticated reads where `resource.data.isPublished == true` and denies all client writes.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Profile Read**: Unauthenticated `get /users/alice`.
2. **Cross-User PII Read**: Authenticated `bob` attempts `get /users/alice`.
3. **Users Collection Scraping**: Authenticated `alice` attempts `list /users`.
4. **Shadow Field Injection on Profile Create**: `alice` creates `/users/alice` with extra ghost field `isAdmin: true`.
5. **Unverified Email Write**: Authenticated user with `email_verified: false` creates `/users/unverified`.
6. **Identity Spoofing on Saved Recipe**: `alice` creates `/users/alice/saved_recipes/r1` with `userId: "bob"`.
7. **Orphaned Saved Recipe (Missing Parent)**: `charlie` creates `/users/charlie/saved_recipes/r1` before `/users/charlie` exists.
8. **ID Poisoning**: `alice` creates `/users/alice/saved_recipes/invalid$id!@#` or a >128-char ID.
9. **Array / Payload Exhaustion**: `alice` creates a saved recipe with `ingredients` containing >50 elements or non-string first element (`[123]`).
10. **Immutable Field Tampering**: `alice` updates `/users/alice/saved_recipes/r1` trying to change `title` or `createdAt` (only `rating`, `ratingCount`, `updatedAt` allowed).
11. **Client Timestamp Forgery**: `alice` creates `/users/alice/ratings/r1` with a past `createdAt` instead of `request.time`.
12. **Unauthorized Catalog Write**: `alice` attempts to create/update/delete `/explore_and_country/exp-1`.
