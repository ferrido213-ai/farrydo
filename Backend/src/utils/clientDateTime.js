/// The apps send wall-clock times without a timezone ("2026-12-27T10:10:00.000").
/// Node reads those in the server's own zone (UTC in production), which put
/// scheduled trips 5.5 hours late. A time with no offset is therefore India time.
const INDIA_OFFSET = '+05:30';
const ZONELESS_DATE_TIME = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;

/// Parses a date-time sent by an app or the website. Returns null when it is
/// empty or invalid. Values that already carry a zone are left as they are.
export const parseClientDateTime = (value) => {
  if (!value) {
    return null;
  }

  const text = typeof value === 'string' ? value.trim() : value;
  const parsed = new Date(
    typeof text === 'string' && ZONELESS_DATE_TIME.test(text)
      ? `${text.replace(' ', 'T')}${INDIA_OFFSET}`
      : text,
  );

  return Number.isNaN(parsed.getTime()) ? null : parsed;
};
