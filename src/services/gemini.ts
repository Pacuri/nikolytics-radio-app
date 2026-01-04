/**
 * Gemini API Service for Voice QC
 * Uses Google's Gemini to evaluate voice quality (optional feature)
 */

export interface QCResult {
  passed: boolean;
  feedback: string;
}

/**
 * Evaluate voice recording quality using Gemini
 * NOTE: This feature is OPTIONAL and disabled by default
 */
export async function evaluateVoice(
  audioPath: string,
  dropText: string
): Promise<QCResult> {
  // TODO: Implement Gemini API integration
  console.log('Evaluating voice at:', audioPath);
  
  throw new Error('Gemini API integration not yet implemented');
}

/**
 * Evaluate voice with fallback (auto-pass if QC disabled)
 */
export async function evaluateVoiceWithFallback(
  audioPath: string,
  dropText: string,
  enableQC = false
): Promise<QCResult> {
  if (!enableQC) {
    return { passed: true, feedback: 'QC disabled — auto-pass' };
  }
  return evaluateVoice(audioPath, dropText);
}

export default {
  evaluateVoice,
  evaluateVoiceWithFallback,
};

