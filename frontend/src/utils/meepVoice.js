import { createMeepAudioAnalyzer } from "./meepAudioAnalyzer";

let currentAudio = null;
let currentAnalyzer = null;
let currentAudioUrl = null;
let currentRequest = null;
let activeOnEnd = null;
let playbackId = 0;

let MEEP_VOLUME = 0.45;

export function setMeepVolume(volume) {
  const value = Number(volume);

  if (!Number.isFinite(value)) return;

  MEEP_VOLUME = Math.max(0, Math.min(1, value));

  if (currentAudio) {
    currentAudio.volume = MEEP_VOLUME;
  }
}

export function getMeepVolume() {
  return MEEP_VOLUME;
}

// Stop any existing speech or audio
export function stopMeep() {
  playbackId++;

  if (currentAnalyzer) {
    currentAnalyzer.stop();
    currentAnalyzer = null;
  }

  if (currentRequest) {
    currentRequest.abort();
    currentRequest = null;
  }

  if (currentAudio) {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    currentAudio = null;
  }

  if (currentAudioUrl) {
    URL.revokeObjectURL(currentAudioUrl);
    currentAudioUrl = null;
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }

  const onEnd = activeOnEnd;
  activeOnEnd = null;
  onEnd?.();
}

// Browser voice backup
function speakBrowser(message, onStart, onEnd, id) {
  if (!("speechSynthesis" in window)) {
    onEnd?.();
    return;
  }

  const speech = new SpeechSynthesisUtterance(message);

  const voices = window.speechSynthesis.getVoices();

  const voice = voices.find(
    (voice) => voice.name === "Aaron"
  );

  if (voice) {
    speech.voice = voice;
  }

  speech.lang = "en-US";
  speech.pitch = 1.8;
  speech.rate = 1.15;
  speech.volume = MEEP_VOLUME;

  speech.onstart = () => {
    if (id === playbackId) onStart?.();
  };

  speech.onend = () => {
    if (id === playbackId) onEnd?.();
  };

  speech.onerror = speech.onend;

  window.speechSynthesis.speak(speech);
}

// Meep's custom ElevenLabs voice
export async function speakMeep(message, onStart, onEnd, onLevel) {
  if (!message?.trim()) return;

  stopMeep();

  const id = playbackId;
  activeOnEnd = onEnd;

  const finish = () => {
    if (id === playbackId) {
      stopMeep();
    }
  };

  const text = Array.from(
    message.replace(/[*#_`]/g, "").trim()
  ).slice(0, 2000).join("");

  if (!text) {
    finish();
    return;
  }

  const controller = new AbortController();
  currentRequest = controller;

  try {
    const response = await fetch(
      "http://127.0.0.1:8000/voice",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      throw new Error("Meep voice unavailable");
    }

    const audioBlob = await response.blob();

    if (id !== playbackId) return;

    currentRequest = null;
    currentAudioUrl = URL.createObjectURL(audioBlob);
    currentAudio = new Audio(currentAudioUrl);

    currentAudio.volume = MEEP_VOLUME;

    currentAudio.onplaying = () => {
      if (id === playbackId) onStart?.();
    };

    currentAudio.onended = finish;
    currentAudio.onerror = finish;

    const playingAudio = currentAudio;

    await playingAudio.play();

    if (id !== playbackId) return;

    try {
      const analyzer = await createMeepAudioAnalyzer(
        playingAudio,
        audioBlob,
        (level) => {
          if (id === playbackId) {
            onLevel?.(level);
          }
        }
      );

      if (id !== playbackId) {
        analyzer?.stop();
        return;
      }

      currentAnalyzer = analyzer;
      currentAnalyzer?.start();

    } catch (analysisError) {
      console.warn(
        "Meep audio analysis unavailable:",
        analysisError
      );
    }

  } catch (error) {
    if (id !== playbackId) return;

    console.warn("Using Meep's backup voice:", error);

    currentRequest = null;

    if (currentAudio) {
      currentAudio.pause();
      currentAudio = null;
    }

    if (currentAudioUrl) {
      URL.revokeObjectURL(currentAudioUrl);
      currentAudioUrl = null;
    }

    speakBrowser(message, onStart, finish, id);
  }
}