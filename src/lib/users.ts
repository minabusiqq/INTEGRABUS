'use client';

import { doc, Firestore, serverTimestamp } from 'firebase/firestore';
import { Auth, createUserWithEmailAndPassword } from 'firebase/auth';
import { safeSetDoc } from './firestoreSafe';

export async function addUserToAuth(auth: Auth, email: string, password: string): Promise<string> {
    const userCredential = await createUserWithEmailAndPassword(auth, String(email), String(password));
    return userCredential.user.uid;
}

export async function addUser(
  db: Firestore,
  userData: any
): Promise<void> {
  const newUserRef = doc(db, 'userProfiles', String(userData.uid));
  const dataToSave = {
    ...userData,
    createdAt: serverTimestamp(),
  };
  await safeSetDoc(newUserRef, dataToSave);
}
