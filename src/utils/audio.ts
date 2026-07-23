// Web Audio API Retro Sound Synthesizer

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Play a short retro 8-bit keypad blip
export function playBlip(isMuted: boolean): void {
  if (isMuted) return;
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square'; // Authentic 8-bit sound
    osc.frequency.setValueAtTime(880, ctx.currentTime); // Pitch of the blip
    
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  } catch (e) {
    console.warn('Audio Context not allowed yet or failed to initialize:', e);
  }
}

// Play a success sound (e.g. eating apple in Snake)
export function playSuccessSound(isMuted: boolean): void {
  if (isMuted) return;
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08); // E5
    
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  } catch (e) {
    // Fail silently if browser blocks audio
  }
}

// Play a failure sound (game over)
export function playCrashSound(isMuted: boolean): void {
  if (isMuted) return;
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(40, ctx.currentTime + 0.3);
    
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch (e) {}
}

// Play the classic Nokia Tune
// E5-D5-F#4-G#4-C#5-B4-D4-E4-B4-A4-C#4-E4-A4
export function playNokiaTune(isMuted: boolean, onComplete?: () => void): () => void {
  if (isMuted) {
    if (onComplete) onComplete();
    return () => {};
  }

  let activeOscillators: OscillatorNode[] = [];
  let isCancelled = false;

  try {
    const ctx = getAudioContext();
    
    const notes = [
      { freq: 659.25, dur: 0.12 }, // E5
      { freq: 587.33, dur: 0.12 }, // D5
      { freq: 369.99, dur: 0.24 }, // F#4
      { freq: 415.30, dur: 0.24 }, // G#4
      
      { freq: 554.37, dur: 0.12 }, // C#5
      { freq: 493.88, dur: 0.12 }, // B4
      { freq: 293.66, dur: 0.24 }, // D4
      { freq: 329.63, dur: 0.24 }, // E4
      
      { freq: 493.88, dur: 0.12 }, // B4
      { freq: 440.00, dur: 0.12 }, // A4
      { freq: 277.18, dur: 0.24 }, // C#4
      { freq: 329.63, dur: 0.24 }, // E4
      
      { freq: 440.00, dur: 0.50 }  // A4
    ];

    let time = ctx.currentTime + 0.05;

    notes.forEach((note, index) => {
      if (isCancelled) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square'; // Square wave for that authentic old-school tone
      osc.frequency.setValueAtTime(note.freq, time);

      // Volume envelope for individual notes to prevent clicking
      gain.gain.setValueAtTime(0.0, time);
      gain.gain.linearRampToValueAtTime(0.04, time + 0.01);
      gain.gain.setValueAtTime(0.04, time + note.dur - 0.02);
      gain.gain.linearRampToValueAtTime(0.0, time + note.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(time);
      osc.stop(time + note.dur);

      activeOscillators.push(osc);

      time += note.dur + 0.02; // Small gap between notes
    });

    const totalDuration = notes.reduce((sum, note) => sum + note.dur + 0.02, 0) + 0.1;
    const timeoutId = setTimeout(() => {
      if (!isCancelled && onComplete) {
        onComplete();
      }
    }, totalDuration * 1000);

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
      activeOscillators.forEach(osc => {
        try {
          osc.stop();
        } catch (err) {}
      });
    };

  } catch (e) {
    console.error('Failed to play tune', e);
    if (onComplete) onComplete();
    return () => {};
  }
}
