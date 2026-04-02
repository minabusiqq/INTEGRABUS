'use client';

import { serverTimestamp } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { safeSetDoc } from './firestoreSafe';

export async function addUserToAuth(auth: any, email: string, password: string): Promise<string> {
    const userCredential = await createUserWithEmailAndPassword(auth, String(email), String(password));
    return userCredential.user.uid;
}

export async function addUser(
  _db: any,
  userData: any
): Promise<void> {
  const dataToSave = {
    ...userData,
    createdAt: serverTimestamp(),
  };
  await safeSetDoc('userProfiles', String(userData.uid), dataToSave);
}
