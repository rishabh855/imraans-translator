// Web Audio API SFX (UI only) + real Indian roadways horn recordings
// All horn MP3s are loudness-normalised to -14 LUFS so perceived volume is consistent.

// Real recordings in public/sounds/ — played in rotation on every honk press.
// horn-1: YouTube fKaIeeDWcoI  (0–7 s)
// horn-2: YouTube fo5OQXYRnKg  (from t=4 s, 7 s clip)
// horn-3: YouTube weVTxAnhe9M  (0–7 s)
// horn-4a: YouTube Shorts CeEMu8D0O54 (0–14 s)
// horn-4b: YouTube Shorts CeEMu8D0O54 (14 s – end)
const HORN_URLS: string[] = [
  '/sounds/horn-1.mp3',
  '/sounds/horn-2.mp3',
  '/sounds/horn-3.mp3',
  '/sounds/horn-4a.mp3',
  '/sounds/horn-4b.mp3',
];

class SoundEffects {
  private ctx: AudioContext | null = null;
  private hornIndex = 0;
  private activeAudioElement: HTMLAudioElement | null = null;
  public isMuted: boolean = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  private stopActiveHorn() {
    if (this.activeAudioElement) {
      try {
        this.activeAudioElement.pause();
        this.activeAudioElement.currentTime = 0;
      } catch {
        // ignore
      }
      this.activeAudioElement = null;
    }
  }

  // Cycles through the 5 real Indian roadways horn recordings in order.
  public playBusHorn() {
    if (this.isMuted) return;
    try {
      this.stopActiveHorn();
      const url = HORN_URLS[this.hornIndex % HORN_URLS.length];
      this.hornIndex += 1;
      const audio = new Audio(url);
      audio.volume = 1.0;
      this.activeAudioElement = audio;
      audio.play().catch(() => {
        // Playback blocked (e.g. no user gesture yet) — silently ignore
      });
    } catch {
      // Audio playback gracefully suppressed if not allowed
    }
  }

  // Quick playful pop click sound for buttons
  public playPop() {
    if (this.isMuted) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.08);
    } catch {
      // ignore
    }
  }

  // Celebration chime when translation is decoded
  public playSuccessChime() {
    if (this.isMuted) return;
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);

        gain.gain.setValueAtTime(0.1, now + idx * 0.07);
        gain.gain.linearRampToValueAtTime(0.001, now + idx * 0.07 + 0.25);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.25);
      });
    } catch {
      // ignore
    }
  }
}

export const sounds = new SoundEffects();
