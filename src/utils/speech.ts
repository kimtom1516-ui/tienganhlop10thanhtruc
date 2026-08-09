// Speech Synthesis (Text-to-Speech) Helper
export function speakText(text: string, lang = 'en-US') {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      console.warn('Speech synthesis is not supported in this browser.');
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    // Clean markdown syntax or symbols if needed
    const cleanedText = text
      .replace(/[*_#~`]/g, '')
      .replace(/↳/g, '')
      .trim();

    if (!cleanedText) return;

    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.lang = lang;
    utterance.rate = 0.9; // Slightly slower for clear English learning

    // Try to find a high quality English voice
    const voices = window.speechSynthesis.getVoices() || [];
    const preferredVoice = voices.find(
      (v) => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Karen'))
    ) || voices.find((v) => v.lang.startsWith('en'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('Speech synthesis unavailable or restricted:', err);
  }
}

// Extract English text chunks from markdown for pronunciation play
export function extractEnglishChunks(markdownText: string): string[] {
  const englishPhrases: string[] = [];
  const lines = markdownText.split('\n');

  for (const line of lines) {
    // Matches **word**, examples, or phrases
    const boldMatches = line.match(/\*\*([A-Za-z\s-]+)\*\*/g);
    if (boldMatches) {
      boldMatches.forEach(m => {
        const clean = m.replace(/\*/g, '').trim();
        if (clean.length > 1 && /^[A-Za-z\s-]+$/.test(clean)) {
          englishPhrases.push(clean);
        }
      });
    }

    if (line.includes('Ví dụ') || line.includes('Example') || line.startsWith('- **Ví dụ')) {
      const match = line.match(/:\s*([A-Za-z0-9\s.,'?!-]+)/);
      if (match && match[1]) {
        englishPhrases.push(match[1].trim());
      }
    }
  }

  return Array.from(new Set(englishPhrases)).filter(p => p.length > 1);
}
