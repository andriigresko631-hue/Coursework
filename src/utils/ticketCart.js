import { STORAGE_TICKET_CART_KEY } from '../constants/storageKeys';

function readAll() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_TICKET_CART_KEY) || '{}');
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function writeAll(data) {
  localStorage.setItem(STORAGE_TICKET_CART_KEY, JSON.stringify(data));
}

function makeCartItemId() {
  return `cart_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/** Зберігаємо лише поля, потрібні для purchaseTicket */
export function snapshotRouteForCart(route) {
  return {
    id: route.id,
    type: route.type,
    routeNumber: route.routeNumber,
    schedule: route.schedule || '',
    places: Array.isArray(route.places) ? [...route.places] : [],
    departures: route.departures ? { ...route.departures } : {}
  };
}

export function getCart(userId) {
  if (!userId) {
    return [];
  }
  const all = readAll();
  const list = all[userId];
  return Array.isArray(list) ? list : [];
}

export function addToCart(userId, route) {
  const snap = snapshotRouteForCart(route);
  const all = readAll();
  const list = getCart(userId);
  const next = [
    ...list,
    {
      cartItemId: makeCartItemId(),
      route: snap,
      addedAt: Date.now()
    }
  ];
  all[userId] = next;
  writeAll(all);
  return next;
}

export function removeFromCart(userId, cartItemId) {
  const all = readAll();
  const list = getCart(userId).filter((x) => x.cartItemId !== cartItemId);
  all[userId] = list;
  writeAll(all);
  return list;
}

export function clearCart(userId) {
  const all = readAll();
  all[userId] = [];
  writeAll(all);
}
