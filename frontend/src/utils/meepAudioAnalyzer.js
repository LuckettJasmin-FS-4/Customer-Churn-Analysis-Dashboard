export async function createMeepAudioAnalyzer(
  audio,
  audioBlob,
  onLevel
) {
  const OfflineContext =
    window.OfflineAudioContext ||
    window.webkitOfflineAudioContext;

  if (!OfflineContext) return null;

  const context = new OfflineContext(1, 1, 44100);

  const buffer = await context.decodeAudioData(
    await audioBlob.arrayBuffer()
  );

  const samples = buffer.getChannelData(0);
  const sampleRate = buffer.sampleRate;

  let frameId = null;
  let smoothedLevel = 0;
  let stopped = false;

  function analyze() {
    if (stopped) return;

    let level = 0;

    if (!audio.paused && !audio.ended) {
      const start = Math.floor(
        audio.currentTime * sampleRate
      );

      const end = Math.min(
        samples.length,
        start + Math.floor(sampleRate * 0.025)
      );

      let sum = 0;

      for (let i = start; i < end; i++) {
        sum += samples[i] * samples[i];
      }

      const rms = Math.sqrt(
        sum / Math.max(1, end - start)
      );

      level = Math.min(
        1,
        Math.max(0, (rms - 0.012) * 8)
      );
    }

    smoothedLevel =
      smoothedLevel * 0.45 + level * 0.55;

    onLevel(smoothedLevel);

    frameId = requestAnimationFrame(analyze);
  }

  return {
    start() {
      if (stopped || frameId !== null) return;

      analyze();
    },

    stop() {
      stopped = true;

      if (frameId !== null) {
        cancelAnimationFrame(frameId);
        frameId = null;
      }

      smoothedLevel = 0;
      onLevel(0);
    }
  };
}