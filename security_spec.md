# Security Specification — Albion Care Training

## 1. Data Invariants

1. **Identity Isolation**: Every document in `bookings`, `moduleProgress`, `certifications`, and `enquiries` MUST carry `userId == request.auth.uid`. Every document in `users/{userId}` MUST satisfy `userId == request.auth.uid` and `data.uid == request.auth.uid`.
2. **Email Verification Gate**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
3. **Zero PII Leakage**: `users/{userId}` and `bookings/{bookingId}` (containing `delegateEmail`) are strictly readable only by the owning `request.auth.uid`. `allow list` on `users` is permanently `false`; `allow list` on all other collections explicitly checks `resource.data.userId == request.auth.uid`.
4. **Temporal Integrity**: `createdAt` MUST equal `request.time` on create and remain strictly immutable on update. `updatedAt` MUST equal `request.time` on both create and update.
5. **Terminal State Locking**:
   - `bookings`: once `status` is `'cancelled'` or `'completed'`, no further updates are permitted.
   - `certifications`: once `status` is `'revoked'`, no further updates are permitted.
   - `enquiries`: once `status` is `'reviewed'`, no further updates are permitted.
6. **Strict Schema & Boundary Limits**: Every document enforces `hasAll` + `hasOnly`, string `.size()` ceilings, regex patterns for IDs/dates/booking references/certificate numbers, and bounded array size on `coursesInterested` (`1..5`).
7. **Path Variable Hardening**: Every single-document operation (`get`, `create`, `update`, `delete`) validates `isValidId(...)` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars).

## 2. The "Dirty Dozen" Payloads (All MUST return PERMISSION_DENIED)

1. **Identity Spoofing on Booking Create**: Creating `/bookings/bk_1` with `userId: "victim_uid"` while authenticated as `attacker_uid`.
2. **Shadow Field Injection (Ghost Field)**: Creating `/bookings/bk_2` with all valid fields plus `"isAdmin": true` or `"discountOverride": 100`.
3. **Unverified Email Write**: Creating `/certifications/cert_1` when `request.auth.token.email_verified == false`.
4. **Cross-User PII Read**: Authenticated user B issuing `get` on `/users/user_A` or `/bookings/bk_owned_by_A`.
5. **Unscoped List Scraping**: Authenticated user issuing `list` on `/bookings` without `where('userId', '==', uid)`.
6. **Document ID Poisoning**: Creating `/bookings/` with a 200-character or slash/special-character document ID.
7. **Timestamp Forgery**: Creating `/bookings/bk_3` with a client-backdated `createdAt` instead of `serverTimestamp()`.
8. **Immutable Field Mutation**: Updating `/bookings/bk_1` to change `userId`, `courseId`, `bookingRef`, or `createdAt`.
9. **Terminal State Bypass**: Updating a booking whose `existing().status == 'cancelled'` back to `'confirmed'`.
10. **Value Poisoning on Allowed Update Key**: Updating a booking's `sessionDate` with `"not-a-date"` or a 5,000-character string.
11. **Array Exhaustion on Corporate Enquiry**: Submitting `/enquiries/enq_1` with `coursesInterested` containing 20 elements or a non-string element `[123]`.
12. **Self-Assigned Privilege Field on User Profile**: Creating `/users/user_A` with an injected `"role": "admin"` field.
