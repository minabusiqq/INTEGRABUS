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

export async function addUserToAuth(auth: Auth, email: string, password: string): Promise<string> {
    if (!auth) {
        throw new Error("Firebase Auth instance was not provided.");
    }
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        return userCredential.user.uid;
    } catch (error: any) {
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
    const permissionError = new FirestorePermissionError({
      path: `userProfiles/${userData.uid}`,
      operation: 'create',
      requestResourceData: dataToSave,
    });
    errorEmitter.emit('permission-error', permissionError);
  });
}
