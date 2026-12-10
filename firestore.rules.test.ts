/**
 * Phase 0 Security Specification Test Suite (Payload-First TDD)
 * Verifies the "Dirty Dozen" adversarial payloads against Albion Care Training Firestore rules invariants.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expectedResult: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
  reason: string;
}

export const DIRTY_DOZEN_CASES: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Booking Create',
    collectionPath: '/bookings/bk_spoof_01',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: {
      userId: 'victim_uid_999',
      courseId: 'manual-handling',
      status: 'confirmed',
    },
    reason: 'isValidCourseBooking enforces data.userId == request.auth.uid',
  },
  {
    id: 2,
    name: 'Shadow Field Injection on Booking Create',
    collectionPath: '/bookings/bk_shadow_02',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: {
      userId: 'attacker_uid',
      courseId: 'manual-handling',
      isAdmin: true,
    },
    reason: 'data.keys().hasOnly(...) rejects undeclared ghost keys',
  },
  {
    id: 3,
    name: 'Unverified Email Write on Certification',
    collectionPath: '/certifications/cert_unverified_03',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: {
      userId: 'unverified_uid',
      courseId: 'safeguarding',
      status: 'active',
    },
    reason: 'isVerified() requires request.auth.token.email_verified == true',
  },
  {
    id: 4,
    name: 'Cross-User PII Read on User Profile',
    collectionPath: '/users/victim_uid_999',
    operation: 'get',
    expectedResult: 'PERMISSION_DENIED',
    reason: 'users/{userId} restricts get strictly to request.auth.uid == userId',
  },
  {
    id: 5,
    name: 'Unscoped List Query on Bookings',
    collectionPath: '/bookings',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
    reason: 'allow list explicitly validates resource.data.userId == request.auth.uid',
  },
  {
    id: 6,
    name: 'Document ID Poisoning',
    collectionPath: '/bookings/' + 'a'.repeat(180),
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    reason: 'isValidId(bookingId) enforces <= 128 chars and strict alphanumeric regex',
  },
  {
    id: 7,
    name: 'Client Timestamp Forgery',
    collectionPath: '/bookings/bk_time_07',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: {
      createdAt: '2020-01-01T00:00:00Z',
    },
    reason: 'Temporal integrity requires incoming().createdAt == request.time',
  },
  {
    id: 8,
    name: 'Immutable Owner Mutation on Update',
    collectionPath: '/bookings/bk_valid_01',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payload: {
      userId: 'other_uid',
    },
    reason: 'Action-based affectedKeys().hasOnly(...) and incoming().userId == existing().userId block owner mutation',
  },
  {
    id: 9,
    name: 'Terminal State Bypass on Cancelled Booking',
    collectionPath: '/bookings/bk_cancelled_01',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payload: {
      status: 'confirmed',
    },
    reason: 'Terminal state gate requires existing().status == "confirmed" for any update',
  },
  {
    id: 10,
    name: 'Value Poisoning on Allowed Update Field',
    collectionPath: '/bookings/bk_valid_01',
    operation: 'update',
    expectedResult: 'PERMISSION_DENIED',
    payload: {
      sessionDate: 'not-a-valid-date-string',
    },
    reason: 'isValidCourseBooking runs at top of allow update and enforces ^\\d{4}-\\d{2}-\\d{2}$',
  },
  {
    id: 11,
    name: 'Array Exhaustion & Type Poisoning on Enquiry',
    collectionPath: '/enquiries/enq_array_11',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: {
      coursesInterested: [123, 456, 789, 101, 112, 131],
    },
    reason: 'isValidEnquiry requires coursesInterested is list, size 1..5, and coursesInterested[0] is string',
  },
  {
    id: 12,
    name: 'Self-Assigned Privilege Field on User Profile',
    collectionPath: '/users/attacker_uid',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
    payload: {
      uid: 'attacker_uid',
      role: 'admin',
    },
    reason: 'isValidUserProfile enforces hasOnly without any role/isAdmin key',
  },
];
