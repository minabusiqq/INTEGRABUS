'use client';

import {
  collection,
  getDocs,
  writeBatch,
  Firestore,
  collectionGroup,
} from 'firebase/firestore';

const COLLECTIONS_TO_DELETE = [
  'vehicles',
  'drivers',
  'schedules',
  'checklists',
  'novedades',
  'talks',
  'alcoholTests',
  'quotes',
  'absences',
  'userProfiles',
  'minidash',
  'settings',
  'kpiEntries',
];

const SUBCOLLECTIONS_TO_DELETE = [
    'fuelLogs',
    'tireMeasurements',
    'history', 
];

async function deleteCollection(db: Firestore, collectionPath: string, batch: any) {
  const q = collection(db, collectionPath);
  const querySnapshot = await getDocs(q);
  querySnapshot.forEach((doc) => {
    batch.delete(doc.ref);
  });
}

async function deleteCollectionGroup(db: Firestore, groupName: string, batch: any) {
    const q = collectionGroup(db, groupName);
    const querySnapshot = await getDocs(q);
    querySnapshot.forEach((doc) => {
      batch.delete(doc.ref);
    });
  }
  
export async function deleteAllData(db: Firestore): Promise<void> {
  let batch = writeBatch(db);
  let operationCount = 0;

  const commitBatch = async () => {
    await batch.commit();
    batch = writeBatch(db);
    operationCount = 0;
  };

  for (const collectionName of COLLECTIONS_TO_DELETE) {
    const querySnapshot = await getDocs(collection(db, collectionName));
    for (const doc of querySnapshot.docs) {
      batch.delete(doc.ref);
      operationCount++;
      if (operationCount >= 499) {
        await commitBatch();
      }
    }
  }

  for (const groupName of SUBCOLLECTIONS_TO_DELETE) {
    const querySnapshot = await getDocs(collectionGroup(db, groupName));
    for (const doc of querySnapshot.docs) {
        batch.delete(doc.ref);
        operationCount++;
        if(operationCount >= 499) {
            await commitBatch();
        }
    }
  }

  if (operationCount > 0) {
    await commitBatch();
  }
}
