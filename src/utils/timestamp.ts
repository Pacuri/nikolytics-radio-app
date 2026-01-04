/**
 * Timestamp Utility Functions
 */

/**
 * Format seconds into HH:MM:SS
 */
export function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  
  return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

/**
 * Format seconds into MM:SS (for shorter durations)
 */
export function formatTimeShort(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/**
 * Parse time string to seconds
 */
export function parseTime(timeStr: string): number {
  const parts = timeStr.split(':').map(Number);
  
  if (parts.length === 3) {
    // HH:MM:SS
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    // MM:SS
    return parts[0] * 60 + parts[1];
  }
  
  return 0;
}

/**
 * Get current date formatted for episode
 */
export function getEpisodeDate(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Get short date for display
 */
export function getShortDate(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
}

export default {
  formatTime,
  formatTimeShort,
  parseTime,
  getEpisodeDate,
  getShortDate,
};

