import { addDoc, collection, onSnapshot, query, serverTimestamp, where } from 'firebase/firestore';
import { db } from '../firebase';
import { getSoonestDepartureDetails } from '../utils/scheduleLive';

export const TICKETS_COLLECTION = 'tickets';
export const TICKET_PRICE_UAH = 35;

function toMillis(ts) {
  if (!ts) {
    return 0;
  }
  if (typeof ts.toMillis === 'function') {
    return ts.toMillis();
  }
  if (typeof ts.seconds === 'number') {
    return ts.seconds * 1000;
  }
  return 0;
}

export function subscribeMyTickets(userId, onData, onError) {
  const q = query(collection(db, TICKETS_COLLECTION), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({ firestoreId: d.id, ...d.data() }));
      list.sort((a, b) => toMillis(b.purchasedAt) - toMillis(a.purchasedAt));
      onData(list);
    },
    onError
  );
}

/**
 * Квиток на найближчий за часом рейс (прямий або зворотний).
 */
export async function purchaseTicket(userId, route, now = new Date()) {
  const details = getSoonestDepartureDetails(route, now);
  if (!details?.slot) {
    throw new Error('Немає доступного відправлення для цього маршруту зараз.');
  }
  const first = route.places?.[0] || 'Початок';
  const last = route.places?.length ? route.places[route.places.length - 1] : 'Кінець';
  const fromStop = details.kind === 'forward' ? first : last;
  const toStop = details.kind === 'forward' ? last : first;

  await addDoc(collection(db, TICKETS_COLLECTION), {
    userId,
    routeId: route.id,
    routeNumber: String(route.routeNumber),
    transportType: route.type,
    direction: details.kind,
    departureTime: details.slot.departureTime,
    arrivalTime: details.slot.arrivalTime,
    fromStop,
    toStop,
    priceUah: TICKET_PRICE_UAH,
    purchasedAt: serverTimestamp()
  });
}
