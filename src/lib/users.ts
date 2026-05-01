'use client';

import {
  doc,
  setDoc,
  serverTimestamp,
  Firestore,
  deleteDoc,
} from 'firebase/firestore';
import { Auth, createUserWithEmailAndPassword } from 'firebase/auth';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import type { UserProfile } from './types';

type UserData = Omit<UserProfile, 'createdAt'>;

/**
 * Creates a new user in Firebase Authentication using the client-side SDK.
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

  try {
    await setDoc(newUserRef, dataToSave);
  } catch (e: any) {
    console.error(`[users.ts:addUser] Critical error saving document:`, e);
    const permissionError = new FirestorePermissionError({
      path: `userProfiles/${userData.uid}`,
      operation: 'create',
      requestResourceData: dataToSave,
    });
    errorEmitter.emit('permission-error', permissionError);
  }
}

/**
 * Deletes a user profile from Firestore.
 */
export async function deleteUserProfile(db: Firestore, uid: string): Promise<void> {
  const userRef = doc(db, 'userProfiles', uid);
  try {
    await deleteDoc(userRef);
  } catch (e: any) {
    console.error(`[users.ts:deleteUserProfile] Error:`, e);
    const permissionError = new FirestorePermissionError({
      path: `userProfiles/${uid}`,
      operation: 'delete',
    });
    errorEmitter.emit('permission-error', permissionError);
    throw e;
  }
}
