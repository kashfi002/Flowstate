// Helpers for the Set reminder action's date picker.
const pad = (n) => String(n).padStart(2, '0');

// Date -> "YYYY-MM-DDTHH:mm" in LOCAL time, the format <input type="datetime-local"> uses.
export const toLocalInputValue = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

const at = (base, dayOffset, hour) => {
  const d = new Date(base);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, 0, 0, 0);
  return d;
};

// One-click picks. Every result is in the future relative to `now`.
export function reminderPresets(now = new Date()) {
  const tonight = at(now, 0, 21);
  const friday = at(now, 0, 21);
  let ahead = (5 - now.getDay() + 7) % 7; // 5 = Friday
  if (ahead === 0 && friday <= now) ahead = 7;
  friday.setDate(friday.getDate() + ahead);

  const presets = [];
  if (tonight > now) presets.push({ label: 'Tonight 9 PM', value: toLocalInputValue(tonight) });
  presets.push({ label: 'Tomorrow 9 AM', value: toLocalInputValue(at(now, 1, 9)) });
  presets.push({ label: 'Friday 9 PM', value: toLocalInputValue(friday) });
  presets.push({ label: 'Next week', value: toLocalInputValue(at(now, 7, 9)) });
  return presets;
}
