/**
 * Audio Utility Functions
 * Handles audio duration reading and timestamp formatting
 */

/**
 * Get duration of audio file in seconds
 * Uses music-metadata package (to be implemented with IPC)
 */
export async function getAudioDuration(filePath: string): Promise<number> {
  // TODO: Implement via IPC to main process using music-metadata
  console.log('Getting duration for:', filePath);
  return 0;
}

/**
 * Get durations for multiple files
 * Returns object: { filename: duration }
 */
export async function getAudioDurations(
  filePaths: string[]
): Promise<Record<string, number>> {
  const durations: Record<string, number> = {};
  for (const filePath of filePaths) {
    const filename = filePath.split('/').pop() || filePath;
    durations[filename] = await getAudioDuration(filePath);
  }
  return durations;
}

/**
 * Format seconds as HH:MM:SS for timestamps
 */
export function formatTimestamp(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Parse timestamp string to seconds
 */
export function parseTimestamp(timestamp: string): number {
  const parts = timestamp.split(':').map(Number);
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  } else if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return parts[0] || 0;
}

export default {
  getAudioDuration,
  getAudioDurations,
  formatTimestamp,
  parseTimestamp,
};

