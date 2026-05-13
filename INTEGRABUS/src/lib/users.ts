'use client';

import {
  doc,
  setDoc,
  serverTimestamp,
  Firestore,
} from 'firebase/firestore';
import { Auth, createUserWithEmailAndPassword } from 'firebase/auth';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { UserProfile } from './types';

type UserData = Omit<UserProfile, 'createdAt'>;

/**
 * Creates a new user in Firebase Authentication using the client-side SDK.
 * This should be called from the client where a user is properly authenticated
 * with permissions to create other users, or appropriate security rules are in place.
 * @param auth The Firebase Auth instance.
 * @param email The user's email.
 * @param password The user's password.
 * @returns The new user's UID.
 */
export async function addUserToAuth(auth: Auth, email: string, password: string): Promise<string> {
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        return userCredential.user.uid;
    } catch (error: any) {
        console.error("Error creating user in Auth:", error);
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
