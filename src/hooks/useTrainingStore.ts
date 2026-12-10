import { useCallback, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  addMonthsToIsoDate,
  cleanText,
  formatIsoDate,
  generateBookingRef,
  generateCertificateNumber,
  generateDocId,
  LIMITS,
  PATTERNS,
} from '../lib/validation';
import { getCourseById } from '../data/courses';
import {
  CertDeliveryMethod,
  CertificationRecord,
  CourseBooking,
  CourseId,
  DeliveryFormat,
  ModuleProgress,
  StaffCountBand,
  UkCentre,
  UkRegion,
  UserProfile,
} from '../types/training';

export interface CreateBookingInput {
  courseId: CourseId;
  deliveryFormat: DeliveryFormat;
  ukCentre: UkCentre;
  sessionDate: string;
  delegateName: string;
  delegateEmail: string;
  organisation: string;
  delegateCount: number;
  notes?: string;
}

export interface LogCertificateInput {
  courseId: CourseId;
  holderName: string;
  deliveryMethod: CertDeliveryMethod;
  issuedDate: string;
  expiryDate?: string;
  certificateNumber?: string;
}

export interface CreateEnquiryInput {
  contactName: string;
  organisationName: string;
  workEmail: string;
  staffCountBand: StaffCountBand;
  coursesInterested: string[];
  message: string;
}

export function useTrainingStore() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [bookings, setBookings] = useState<CourseBooking[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, ModuleProgress>>({});
  const [certifications, setCertifications] = useState<CertificationRecord[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(null);
        setBookings([]);
        setProgressMap({});
        setCertifications([]);
        setDataLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid) return;

    setDataLoading(true);
    let active = true;

    // 1. One-time read for user profile
    const fetchProfile = async () => {
      const path = `users/${uid}`;
      try {
        const snap = await getDoc(doc(db, 'users', uid));
        if (!active) return;
        if (snap.exists()) {
          const data = snap.data();
          setProfile({
            uid: data.uid,
            fullName: data.fullName,
            roleTitle: data.roleTitle,
            nmcPinOrStaffId: data.nmcPinOrStaffId,
            organisation: data.organisation,
            ukRegion: data.ukRegion,
          });
        } else {
          setProfile(null);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, path);
      }
    };
    void fetchProfile();

    // 2. Live listener for user's bookings
    const bookingsQuery = query(
      collection(db, 'bookings'),
      where('userId', '==', uid),
      limit(50),
    );
    const unsubBookings = onSnapshot(
      bookingsQuery,
      (snapshot) => {
        const list: CourseBooking[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: data.userId,
            courseId: data.courseId,
            courseTitle: data.courseTitle,
            deliveryFormat: data.deliveryFormat,
            ukCentre: data.ukCentre,
            sessionDate: data.sessionDate,
            delegateName: data.delegateName,
            delegateEmail: data.delegateEmail,
            organisation: data.organisation,
            delegateCount: data.delegateCount,
            totalFeeGbp: data.totalFeeGbp,
            bookingRef: data.bookingRef,
            status: data.status,
            notes: data.notes,
          };
        });
        list.sort((a, b) => b.sessionDate.localeCompare(a.sessionDate));
        setBookings(list);
        setDataLoading(false);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'bookings');
      },
    );

    // 3. Live listener for user's module progress
    const progressQuery = query(
      collection(db, 'moduleProgress'),
      where('userId', '==', uid),
      limit(50),
    );
    const unsubProgress = onSnapshot(
      progressQuery,
      (snapshot) => {
        const map: Record<string, ModuleProgress> = {};
        snapshot.docs.forEach((d) => {
          const data = d.data();
          map[data.moduleId] = {
            id: d.id,
            userId: data.userId,
            courseId: data.courseId,
            moduleId: data.moduleId,
            watchedSeconds: data.watchedSeconds,
            durationSeconds: data.durationSeconds,
            quizPassed: data.quizPassed,
            quizScore: data.quizScore,
            completed: data.completed,
          };
        });
        setProgressMap(map);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'moduleProgress');
      },
    );

    // 4. Live listener for user's certifications
    const certsQuery = query(
      collection(db, 'certifications'),
      where('userId', '==', uid),
      limit(50),
    );
    const unsubCerts = onSnapshot(
      certsQuery,
      (snapshot) => {
        const list: CertificationRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: data.userId,
            courseId: data.courseId,
            courseTitle: data.courseTitle,
            holderName: data.holderName,
            certificateNumber: data.certificateNumber,
            accreditationBody: data.accreditationBody,
            deliveryMethod: data.deliveryMethod,
            cpdHours: data.cpdHours,
            issuedDate: data.issuedDate,
            expiryDate: data.expiryDate,
            status: data.status,
          };
        });
        list.sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
        setCertifications(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'certifications');
      },
    );

    return () => {
      active = false;
      unsubBookings();
      unsubProgress();
      unsubCerts();
    };
  }, [authReady, uid]);

  const signIn = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete sign-in.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Sign-in could not be completed. Please allow popups and try again.');
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthLoading(true);
    try {
      await firebaseSignOut(auth);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const saveProfile = useCallback(
    async (input: {
      fullName: string;
      roleTitle: string;
      nmcPinOrStaffId?: string;
      organisation?: string;
      ukRegion: UkRegion;
    }) => {
      if (!uid) throw new Error('Please sign in first.');
      setActionError(null);
      const path = `users/${uid}`;
      const fullName = cleanText(input.fullName, LIMITS.FULL_NAME_MAX);
      const roleTitle = cleanText(input.roleTitle, LIMITS.ROLE_TITLE_MAX);
      const nmcPinOrStaffId = cleanText(input.nmcPinOrStaffId || '', LIMITS.NMC_PIN_MAX);
      const organisation = cleanText(input.organisation || '', LIMITS.ORGANISATION_MAX);

      try {
        const ref = doc(db, 'users', uid);
        const existingSnap = await getDoc(ref);
        if (existingSnap.exists()) {
          await updateDoc(ref, {
            fullName,
            roleTitle,
            nmcPinOrStaffId,
            organisation,
            ukRegion: input.ukRegion,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            uid,
            fullName,
            roleTitle,
            nmcPinOrStaffId,
            organisation,
            ukRegion: input.ukRegion,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setProfile({
          uid,
          fullName,
          roleTitle,
          nmcPinOrStaffId,
          organisation,
          ukRegion: input.ukRegion,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [uid],
  );

  const createBooking = useCallback(
    async (input: CreateBookingInput): Promise<CourseBooking> => {
      if (!uid) throw new Error('Please sign in to confirm your booking.');
      setActionError(null);
      const course = getCourseById(input.courseId);
      const count = Math.max(
        LIMITS.DELEGATES_MIN,
        Math.min(LIMITS.DELEGATES_MAX, Math.round(input.delegateCount)),
      );
      const unitFee =
        input.deliveryFormat === 'Online Live' ? course.onlineFeeGbp : course.feeGbp;
      const subtotal = unitFee * count;
      const totalFeeGbp = count >= 5 ? Math.round(subtotal * 0.9) : subtotal;

      const delegateName = cleanText(input.delegateName, LIMITS.FULL_NAME_MAX);
      const delegateEmail = cleanText(input.delegateEmail, LIMITS.EMAIL_MAX);
      const organisation = cleanText(input.organisation, LIMITS.ORGANISATION_MAX);
      const notes = cleanText(input.notes || '', LIMITS.NOTES_MAX);

      if (delegateName.length < 2) throw new Error('Please enter a valid delegate name.');
      if (!PATTERNS.EMAIL.test(delegateEmail)) {
        throw new Error('Please enter a valid work email address.');
      }
      if (!PATTERNS.ISO_DATE.test(input.sessionDate)) {
        throw new Error('Please choose a valid session date.');
      }

      const bookingId = generateDocId('bk');
      const bookingRef = generateBookingRef();
      const path = `bookings/${bookingId}`;

      const payload: Record<string, unknown> = {
        userId: uid,
        courseId: course.id,
        courseTitle: course.title,
        deliveryFormat: input.deliveryFormat,
        ukCentre:
          input.deliveryFormat === 'Online Live'
            ? 'Online Virtual Classroom'
            : input.ukCentre,
        sessionDate: input.sessionDate,
        delegateName,
        delegateEmail,
        organisation,
        delegateCount: count,
        totalFeeGbp,
        bookingRef,
        status: 'confirmed',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (notes.length > 0) {
        payload.notes = notes;
      }

      try {
        await setDoc(doc(db, 'bookings', bookingId), payload);
        return {
          id: bookingId,
          userId: uid,
          courseId: course.id,
          courseTitle: course.title,
          deliveryFormat: input.deliveryFormat,
          ukCentre: payload.ukCentre as UkCentre,
          sessionDate: input.sessionDate,
          delegateName,
          delegateEmail,
          organisation,
          delegateCount: count,
          totalFeeGbp,
          bookingRef,
          status: 'confirmed',
          notes: notes || undefined,
        };
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [uid],
  );

  const rescheduleBooking = useCallback(
    async (
      bookingId: string,
      updates: { sessionDate: string; ukCentre: UkCentre; deliveryFormat: DeliveryFormat },
    ) => {
      if (!uid) return;
      const path = `bookings/${bookingId}`;
      try {
        await updateDoc(doc(db, 'bookings', bookingId), {
          sessionDate: updates.sessionDate,
          ukCentre:
            updates.deliveryFormat === 'Online Live'
              ? 'Online Virtual Classroom'
              : updates.ukCentre,
          deliveryFormat: updates.deliveryFormat,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [uid],
  );

  const updateBookingStatus = useCallback(
    async (bookingId: string, status: 'completed' | 'cancelled') => {
      if (!uid) return;
      const path = `bookings/${bookingId}`;
      try {
        await updateDoc(doc(db, 'bookings', bookingId), {
          status,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [uid],
  );

  const saveModuleProgress = useCallback(
    async (input: {
      courseId: CourseId;
      moduleId: string;
      watchedSeconds: number;
      durationSeconds: number;
      quizPassed: boolean;
      quizScore: number;
      completed: boolean;
    }) => {
      if (!uid) return;
      const progressId = `${uid}_${input.courseId}_${input.moduleId}`.replace(
        /[^a-zA-Z0-9_-]/g,
        '',
      );
      const path = `moduleProgress/${progressId}`;
      const existing = progressMap[input.moduleId];
      const clampedWatched = Math.max(
        0,
        Math.min(Math.round(input.watchedSeconds), input.durationSeconds),
      );
      const clampedScore = Math.max(0, Math.min(100, Math.round(input.quizScore)));

      try {
        const ref = doc(db, 'moduleProgress', progressId);
        if (existing) {
          await updateDoc(ref, {
            watchedSeconds: Math.max(existing.watchedSeconds, clampedWatched),
            quizPassed: existing.quizPassed || input.quizPassed,
            quizScore: Math.max(existing.quizScore, clampedScore),
            completed: existing.completed || input.completed,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            userId: uid,
            courseId: input.courseId,
            moduleId: input.moduleId,
            watchedSeconds: clampedWatched,
            durationSeconds: input.durationSeconds,
            quizPassed: input.quizPassed,
            quizScore: clampedScore,
            completed: input.completed,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [uid, progressMap],
  );

  const issueCertificate = useCallback(
    async (input: LogCertificateInput): Promise<CertificationRecord> => {
      if (!uid) throw new Error('Please sign in to issue or log a certificate.');
      const course = getCourseById(input.courseId);
      const holderName = cleanText(
        input.holderName || profile?.fullName || user?.displayName || 'Healthcare Professional',
        LIMITS.FULL_NAME_MAX,
      );
      const issuedDate = PATTERNS.ISO_DATE.test(input.issuedDate)
        ? input.issuedDate
        : formatIsoDate(new Date());
      const expiryDate =
        input.expiryDate && PATTERNS.ISO_DATE.test(input.expiryDate)
          ? input.expiryDate
          : addMonthsToIsoDate(issuedDate, course.validityMonths);
      const certificateNumber =
        input.certificateNumber && PATTERNS.CERT_NUMBER.test(input.certificateNumber)
          ? input.certificateNumber
          : generateCertificateNumber(Number(issuedDate.slice(0, 4)) || 2026);

      const certId = generateDocId('cert');
      const path = `certifications/${certId}`;

      try {
        await setDoc(doc(db, 'certifications', certId), {
          userId: uid,
          courseId: course.id,
          courseTitle: course.title,
          holderName,
          certificateNumber,
          accreditationBody: course.accreditation,
          deliveryMethod: input.deliveryMethod,
          cpdHours: course.cpdHours,
          issuedDate,
          expiryDate,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return {
          id: certId,
          userId: uid,
          courseId: course.id,
          courseTitle: course.title,
          holderName,
          certificateNumber,
          accreditationBody: course.accreditation,
          deliveryMethod: input.deliveryMethod,
          cpdHours: course.cpdHours,
          issuedDate,
          expiryDate,
          status: 'active',
        };
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [uid, profile?.fullName, user?.displayName],
  );

  const renewCertificate = useCallback(
    async (cert: CertificationRecord) => {
      if (!uid) return;
      const course = getCourseById(cert.courseId);
      const todayIso = formatIsoDate(new Date());
      const nextExpiry = addMonthsToIsoDate(todayIso, course.validityMonths);
      const path = `certifications/${cert.id}`;
      try {
        await updateDoc(doc(db, 'certifications', cert.id), {
          issuedDate: todayIso,
          expiryDate: nextExpiry,
          status: 'renewed',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [uid],
  );

  const archiveCertificate = useCallback(
    async (certId: string) => {
      if (!uid) return;
      const path = `certifications/${certId}`;
      try {
        await updateDoc(doc(db, 'certifications', certId), {
          status: 'revoked',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [uid],
  );

  const seedSamplePortfolio = useCallback(async () => {
    if (!uid) return;
    const holder = cleanText(
      profile?.fullName || user?.displayName || 'Dr. Sarah Jenkins',
      LIMITS.FULL_NAME_MAX,
    );
    const today = new Date();

    const makeOffsetDate = (daysOffset: number) => {
      const dt = new Date(today);
      dt.setDate(dt.getDate() + daysOffset);
      return formatIsoDate(dt);
    };

    const samples: Array<{
      courseId: CourseId;
      deliveryMethod: CertDeliveryMethod;
      issuedDate: string;
      expiryDate: string;
    }> = [
      {
        courseId: 'manual-handling',
        deliveryMethod: 'Practical Centre',
        issuedDate: makeOffsetDate(-120),
        expiryDate: makeOffsetDate(245),
      },
      {
        courseId: 'first-aid-bls',
        deliveryMethod: 'Practical & Online',
        issuedDate: makeOffsetDate(-325),
        expiryDate: makeOffsetDate(40), // Expiring soon!
      },
      {
        courseId: 'infection-control',
        deliveryMethod: 'Online Assessed',
        issuedDate: makeOffsetDate(-60),
        expiryDate: makeOffsetDate(305),
      },
      {
        courseId: 'safeguarding',
        deliveryMethod: 'Online Assessed',
        issuedDate: makeOffsetDate(-390),
        expiryDate: makeOffsetDate(-25), // Expired!
      },
    ];

    for (const s of samples) {
      await issueCertificate({
        courseId: s.courseId,
        holderName: holder,
        deliveryMethod: s.deliveryMethod,
        issuedDate: s.issuedDate,
        expiryDate: s.expiryDate,
      });
    }
  }, [uid, profile?.fullName, user?.displayName, issueCertificate]);

  const submitCorporateEnquiry = useCallback(
    async (input: CreateEnquiryInput): Promise<string> => {
      if (!uid) throw new Error('Please sign in to submit an enquiry.');
      const enquiryId = generateDocId('enq');
      const path = `enquiries/${enquiryId}`;

      const contactName = cleanText(input.contactName, LIMITS.FULL_NAME_MAX);
      const organisationName = cleanText(input.organisationName, LIMITS.ORGANISATION_MAX);
      const workEmail = cleanText(input.workEmail, LIMITS.EMAIL_MAX);
      const message = cleanText(input.message, LIMITS.MESSAGE_MAX);
      const coursesInterested = input.coursesInterested.slice(0, 5);

      if (coursesInterested.length === 0) {
        throw new Error('Select at least one training course.');
      }

      try {
        await setDoc(doc(db, 'enquiries', enquiryId), {
          userId: uid,
          contactName,
          organisationName,
          workEmail,
          staffCountBand: input.staffCountBand,
          coursesInterested,
          message,
          status: 'submitted',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return enquiryId;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [uid],
  );

  return {
    user,
    authReady,
    authLoading,
    authError,
    profile,
    bookings,
    progressMap,
    certifications,
    dataLoading,
    actionError,
    setActionError,
    signIn,
    signOut,
    saveProfile,
    createBooking,
    rescheduleBooking,
    updateBookingStatus,
    saveModuleProgress,
    issueCertificate,
    renewCertificate,
    archiveCertificate,
    seedSamplePortfolio,
    submitCorporateEnquiry,
  };
}
