import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  writeBatch
} from 'firebase/firestore';
import { db } from '../firebase';

export const ROUTES_COLLECTION = 'routes';

export function subscribeRoutes(onData, onError) {
  const ref = collection(db, ROUTES_COLLECTION);
  return onSnapshot(
    ref,
    (snapshot) => {
      const list = snapshot.docs.map((d) => {
        const data = d.data();
        const id = typeof data.id === 'number' ? data.id : Number(d.id);
        return { ...data, id: Number.isNaN(id) ? d.id : id };
      });
      list.sort((a, b) => {
        const typeCmp = String(a.type).localeCompare(String(b.type), 'uk');
        if (typeCmp !== 0) return typeCmp;
        return String(a.routeNumber).localeCompare(String(b.routeNumber), 'uk', { numeric: true });
      });
      onData(list);
    },
    onError
  );
}

export async function seedRoutesIfEmpty(defaultList) {
  const ref = collection(db, ROUTES_COLLECTION);
  const snap = await getDocs(ref);
  if (!snap.empty) {
    return false;
  }
  const batch = writeBatch(db);
  defaultList.forEach((item) => {
    const docRef = doc(db, ROUTES_COLLECTION, String(item.id));
    batch.set(docRef, { ...item });
  });
  await batch.commit();
  return true;
}

export async function saveRoute(route) {
  const id = route.id;
  const docRef = doc(db, ROUTES_COLLECTION, String(id));
  await setDoc(docRef, { ...route, id });
}

export async function deleteRoute(routeId) {
  await deleteDoc(doc(db, ROUTES_COLLECTION, String(routeId)));
}

export function nextRouteId(existingRoutes) {
  const numericIds = existingRoutes
    .map((r) => (typeof r.id === 'number' ? r.id : Number(r.id)))
    .filter((n) => !Number.isNaN(n));
  const max = numericIds.length ? Math.max(...numericIds) : 0;
  return max + 1;
}
