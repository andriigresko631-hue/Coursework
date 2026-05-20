// Додайте свій email через .env.local:
// REACT_APP_ADMIN_EMAILS=you@example.com,other@example.com
const raw = process.env.REACT_APP_ADMIN_EMAILS || '';

export const ADMIN_EMAILS = raw
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

export function isAdminUser(user) {
  const email = user?.email?.toLowerCase();
  if (!email || ADMIN_EMAILS.length === 0) {
    return false;
  }
  return ADMIN_EMAILS.includes(email);
}
