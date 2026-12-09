// Links that come from data (benefit websites, sources) are only rendered if
// they are plain https:// URLs, so a bad or tampered entry can never become a
// javascript:, data: or other unsafe link.
export const safeHttpsUrl = (value) => {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
};
