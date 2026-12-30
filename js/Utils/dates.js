const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/* Goes through the calendar and not through milliseconds: some days have 23 or 25 hours. */
export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export const weekday = (date) => WEEKDAYS[date.getDay()];

export function longDate(date, today = new Date()) {
  const text = date.getDate() + ' ' + MONTHS[date.getMonth()];
  return date.getFullYear() === today.getFullYear() ? text : text + ' ' + date.getFullYear();
}

/* "2026-03-01", in the time zone of the user. */
export function isoDay(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}
