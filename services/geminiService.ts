import { GoogleGenAI, Modality } from "@google/genai";
import { decode, decodeAudioData } from '../utils/audioUtils';

// Global cache to prevent re-fetching audio for the same word
const audioCache: Map<string, AudioBuffer> = new Map();

// Helper to check if API key is available safely (avoids ReferenceError if process is undefined)
const isApiKeyAvailable = (): boolean => {
  try {
    return typeof process !== 'undefined' && !!process.env && !!process.env.API_KEY;
  } catch {
    return false;
  }
};

/**
 * Level 3 Fallback: URL-based Audio
 * Uses multiple unofficial Google TTS endpoints to bypass restrictions.
 * 'gtx' client is often more permissible than 'tw-ob'.
 */
const playUrlTTS = async (text: string): Promise<void> => {
  const encodedText = encodeURIComponent(text);
  
  // List of fallback URLs to try in order
  const urls = [
    `https://translate.google.com/translate_tts?ie=UTF-8&client=gtx&tl=th&q=${encodedText}`,
    `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=th&q=${encodedText}`,
  ];

  for (const url of urls) {
    try {
      await new Promise<void>((resolve, reject) => {
        const audio = new Audio(url);
        audio.onended = () => resolve();
        
        // Handle playback errors
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              // Started playing successfully
            })
            .catch((e) => {
              reject(e);
            });
        } else {
          // Verify loading if play promise isn't returned (older browsers)
          resolve(); 
        }
        
        audio.onerror = (e) => reject(e);
      });
      
      // If we reached here, one URL worked. Return immediately.
      return; 
    } catch (e) {
      console.warn(`TTS URL failed: ${url}`, e);
      // Continue to next URL in loop
    }
  }

  // If loop finishes, all URLs failed
  alert("음성을 재생할 수 없습니다. (브라우저 보안 설정이나 네트워크를 확인해주세요)");
};

/**
 * Level 2 Fallback: Native Browser SpeechSynthesis
 */
const playNativeTTS = (text: string): void => {
  if (!window.speechSynthesis) {
    playUrlTTS(text);
    return;
  }

  // Cancel previous utterances
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'th-TH';
  utterance.rate = 0.8;

  // Attempt to set voice (optional)
  const voices = window.speechSynthesis.getVoices();
  const thaiVoice = voices.find(v => v.lang.includes('th'));
  if (thaiVoice) utterance.voice = thaiVoice;

  // Fallback to URL if native fails (e.g., language not installed)
  utterance.onerror = () => {
    playUrlTTS(text);
  };

  try {
    window.speechSynthesis.speak(utterance);
  } catch (e) {
    playUrlTTS(text);
  }
};

export const playThaiPronunciation = async (text: string): Promise<void> => {
  // Level 1: Gemini API
  if (isApiKeyAvailable()) {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass({ sampleRate: 24000 });
      
      if (audioContext.state === 'suspended') {
        await audioContext.resume();
      }

      if (audioCache.has(text)) {
        playBuffer(audioCache.get(text)!, audioContext);
        return;
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Say the following Thai word clearly: ${text}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        throw new Error("No audio data received from Gemini.");
      }

      const audioBuffer = await decodeAudioData(
        decode(base64Audio),
        audioContext,
        24000,
        1
      );

      audioCache.set(text, audioBuffer);
      playBuffer(audioBuffer, audioContext);
      return; 

    } catch (error) {
      console.warn("Gemini TTS failed, attempting fallback:", error);
    }
  }

  // Level 2 & 3 Execution (Native -> URL)
  playNativeTTS(text);
};

const playBuffer = (buffer: AudioBuffer, context: AudioContext) => {
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.start();
};