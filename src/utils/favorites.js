import { STORAGE_FAVORITES_KEY } from '../constants/storageKeys';

function readAll() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_FAVORITES_KEY) || '{}');
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function writeAll(data) {
  localStorage.setItem(STORAGE_FAVORITES_KEY, JSON.stringify(data));
}

function readList(userId) {
  const key = userId || 'guest';
  const all = readAll();
  const list = all[key];
  return Array.isArray(list) ? list : [];
}

export function getFavorites(userId) {
  return readList(userId);
}

export function addFavorite(userId, route) {
  if (!route?.id) {
    return getFavorites(userId);
  }
  const key = userId || 'guest';
  const all = readAll();
  const list = readList(userId);
  const idStr = String(route.id);
  if (list.some((x) => String(x.id) === idStr)) {
    return list;
  }
  const next = [
    ...list,
    {
      id: route.id,
      routeNumber: route.routeNumber,
      type: route.type,
      schedule: route.schedule || ''
    }
  ];
  all[key] = next;
  writeAll(all);
  return next;
}

export function removeFavorite(userId, routeId) {
  const key = userId || 'guest';
  const all = readAll();
  const list = readList(userId);
  const next = list.filter((x) => String(x.id) !== String(routeId));
  all[key] = next;
  writeAll(all);
  return next;
}

export function isFavorite(userId, routeId) {
  return readList(userId).some((x) => String(x.id) === String(routeId));
}
