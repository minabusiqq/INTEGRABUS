'use client';

import {
  doc,
  setDoc,
  serverTimestamp,
  Firestore,
} from 'firebase/firestore';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { UserProfile } from '@/lib/types';

type UserData = Omit<UserProfile, 'createdAt'>;

/**
 * Creates a new user in Firebase Authentication.
 * This should be called from a secure environment or a temporary auth instance if needed.
 * @param email The user's email.
 * @param password The user's password.
 * @returns The new user's UID.
 */
export async function addUserToAuth(email: string, password: string): Promise<string> {
    // This uses the default Auth instance. Ensure it's correctly initialized.
    const auth = getAuth();
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        return userCredential.user.uid;
    } catch (error: any) {
        console.error("Error creating user in Auth:", error);
        // Re-throw the error to be handled by the calling form
        throw error;
    }
}


export async function addUser(
  db: Firestore,
  userData: UserData
): Promise<void> {
  const newUserRef = doc(db, 'userProfiles', userData.uid);
  
  const dataToSave = {
    ...userData,
    createdAt: serverTimestamp(),
  };

  setDoc(newUserRef, dataToSave).catch(e => {
    console.error(`[users.ts:addUser] Critical error saving document:`, e);
    const permissionError = new FirestorePermissionError({
      path: `userProfiles/${userData.uid}`,
      operation: 'create',
      requestResourceData: dataToSave,
    });
    errorEmitter.emit('permission-error', permissionError);
  });
}
