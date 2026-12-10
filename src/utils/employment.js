// Work status is multi-select: a person can work AND study, be an OFW AND run a
// business, etc. Stored as formData.employmentStatuses (array). Older saved
// drafts only have the single formData.employmentStatus, so read through this.

export const WORKING = ['employed', 'self-employed', 'contractual', 'ofw'];
export const NOT_WORKING = ['unemployed', 'displaced'];

export const statusesOf = (formData) => {
  if (Array.isArray(formData?.employmentStatuses)) return formData.employmentStatuses;
  return formData?.employmentStatus ? [formData.employmentStatus] : [];
};

// Toggles one status. "Walang trabaho" / "Kakatanggal" can't be picked
// together with a job, so choosing one side clears the other.
export const toggleStatus = (current, value) => {
  if (current.includes(value)) return current.filter((s) => s !== value);
  let next = current;
  if (NOT_WORKING.includes(value)) next = next.filter((s) => !WORKING.includes(s));
  if (WORKING.includes(value)) next = next.filter((s) => !NOT_WORKING.includes(s));
  return [...next, value];
};

// Comma list for the occupation field ("Magsasaka, Driver").
export const toggleInList = (text, item) => {
  const parts = String(text || '').split(',').map((s) => s.trim()).filter(Boolean);
  const has = parts.some((p) => p.toLowerCase() === item.toLowerCase());
  const next = has ? parts.filter((p) => p.toLowerCase() !== item.toLowerCase()) : [...parts, item];
  return next.join(', ');
};

export const inList = (text, item) =>
  String(text || '').split(',').some((p) => p.trim().toLowerCase() === item.toLowerCase());
