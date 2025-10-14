export const formatDate = (iso?: string | null): string => {
  if (!iso) return 'Unknown Date';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric'
    }).format(new Date(iso));
  } catch {
    return iso || 'Unknown Date';
  }
};
