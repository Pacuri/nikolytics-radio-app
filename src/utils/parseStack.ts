/**
 * Stack Parsing Utilities
 * Parses Claude's output into structured drop data
 */

import { Drop } from '../services/claude';

export interface ParsedDrop extends Drop {
  hasArtistCallout: boolean;
  wordCount: number;
}

/**
 * Parse a raw stack text into structured drops
 */
export function parseStack(rawText: string): ParsedDrop[] {
  const drops: ParsedDrop[] = [];
  const dropRegex = /DROP (\d+) — (\w+)\n([\s\S]*?)(?=DROP \d+|$)/g;
  
  let match;
  while ((match = dropRegex.exec(rawText)) !== null) {
    const [, number, type, content] = match;
    const text = content.trim();
    const artistMatch = text.match(/(\w+) —[^—]*$/);
    
    // Types that don't have artist callouts
    const noCalloutTypes = ['STATIONID', 'BUMPER'];
    const hasArtistCallout = artistMatch !== null && !noCalloutTypes.includes(type);
    
    drops.push({
      number: parseInt(number),
      type: type,
      text: text,
      artist: artistMatch ? artistMatch[1].toLowerCase() : null,
      filename: `${number.padStart(2, '0')}_${type}${artistMatch ? '_' + artistMatch[1].toLowerCase() : ''}`,
      hasArtistCallout,
      wordCount: text.split(/\s+/).length,
    });
  }
  
  return drops;
}

/**
 * Validate a parsed stack
 */
export function validateStack(drops: ParsedDrop[]): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  if (drops.length !== 30) {
    errors.push(`Expected 30 drops, got ${drops.length}`);
  }
  
  // Check for required types
  const requiredTypes = ['INTRO', 'OUTRO'];
  for (const type of requiredTypes) {
    if (!drops.some(d => d.type === type)) {
      errors.push(`Missing required drop type: ${type}`);
    }
  }
  
  // Check INTRO is first and OUTRO is last
  if (drops.length > 0 && drops[0].type !== 'INTRO') {
    errors.push('First drop should be INTRO');
  }
  if (drops.length > 0 && drops[drops.length - 1].type !== 'OUTRO') {
    errors.push('Last drop should be OUTRO');
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}

export default {
  parseStack,
  validateStack,
};

