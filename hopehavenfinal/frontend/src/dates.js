const day = value => new Date(`${String(value).slice(0, 10)}T00:00:00`);
const today = () => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), now.getDate()); };

export function displayDate(value) {
  if (!value) return '—';
  const date = day(value);
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
}

export const daysUntil = value => Math.round((day(value) - today()) / 86400000);

export function ageOf(dateOfBirth) {
  const born = day(dateOfBirth);
  const now = today();
  const before = now.getMonth() < born.getMonth() || (now.getMonth() === born.getMonth() && now.getDate() < born.getDate());
  return now.getFullYear() - born.getFullYear() - (before ? 1 : 0);
}

/** Someone born on 29 February has the birthday on 1 March in other years. */
export function nextBirthday(dateOfBirth) {
  const born = day(dateOfBirth);
  const now = today();
  let next = new Date(now.getFullYear(), born.getMonth(), born.getDate());
  if (next < now) next = new Date(now.getFullYear() + 1, born.getMonth(), born.getDate());
  return {
    age: next.getFullYear() - born.getFullYear(),
    days: Math.round((next - now) / 86400000),
    date: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long' }).format(next),
  };
}
