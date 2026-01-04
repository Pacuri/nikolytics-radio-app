/**
 * YouTube Metadata Generation Service
 * Creates titles, descriptions, and tags for YouTube uploads
 */

export interface YouTubeMetadata {
  title: string;
  description: string;
  tags: string[];
  pinnedComment: string;
}

export interface GenerateMetadataOptions {
  volumeNumber: number;
  timestamps: Array<{ time: string; artist: string }>;
  theme: string;
  episodeHighlights?: string[];
}

/**
 * Generate complete YouTube metadata for an episode
 */
export function generateMetadata(options: GenerateMetadataOptions): YouTubeMetadata {
  const { volumeNumber, timestamps, theme } = options;
  
  // Title
  const title = `3 AM Jazz Radio for People Who Should Be Asleep — Vol. ${volumeNumber}`;
  
  // Description
  const timestampList = timestamps
    .map(t => `${t.time} ${t.artist}`)
    .join('\n');
  
  const description = `You're listening to Nikolytics Radio. I'm Sonny Nix.

3+ hours of deep focus music for the ones still working. 1950s-style jazz designed for deep work, coding, writing, and surviving the startup life.

Perfect for:
→ Deep work at hours no one should be working
→ Focus music for coding and programming
→ Background music for late-night sessions
→ Anyone with too many tabs open

Tracklist - Vol. ${volumeNumber}:
0:00:00 Broadcast begins
${timestampList}

What is Nikolytics Radio?
A late-night jazz show for founders, developers, and anyone still working at 3 AM. Hosted by Sonny Nix — a tired former founder who now plays records for strangers. New episodes daily.

#focusmusic #deepwork #workmusic #jazzradio #relaxingjazz #concentrationmusic #productivitymusic #musicforcoding #deepfocus #startupmusic #jazzinstrumental #chilljazz #3ammusic #backgroundmusic #studyjazz #nikolyticsradio #sonnynix`;

  // Tags
  const tags = [
    'focus music',
    'deep work music',
    'study music',
    'jazz radio',
    'relaxing jazz',
    'concentration music',
    'productivity music',
    'music for coding',
    'deep focus',
    'startup music',
    'jazz instrumental',
    'chill jazz',
    '3am music',
    'background music',
    'study jazz',
    'nikolytics radio',
    'sonny nix'
  ];

  // Pinned comment
  const pinnedComment = `Sandra's at 52 tabs now. How many do you have open? — Sonny`;

  return {
    title,
    description,
    tags,
    pinnedComment,
  };
}

export default {
  generateMetadata,
};

