/**
 * Lightweight Web Audio API gentle chime for Pomodoro timer phase transitions.
 * Produces a soft two-tone bell when audio is enabled by the user.
 */
export function playPomodoroCompletionChime(
  phase: 'focus' | 'shortBreak' | 'longBreak'
): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes =
      phase === 'focus'
        ? [523.25, 659.25, 783.99] // C5 -> E5 -> G5 gentle completion triad
        : [587.33, 440.0]; // D5 -> A4 soft break-end cue

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.14;
      const duration = 0.55;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.11, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + duration + 0.02);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1500);
  } catch {
    // Ignore Web Audio restrictions when autoplay/audio hardware is unavailable
  }
}
