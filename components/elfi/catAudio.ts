/* =====================================================================
   Fakir Party Audio Engine™ — every sound is synthesized, no files.
   ===================================================================== */

type Ctx = AudioContext;

let ctx: Ctx | null = null;
let master: GainNode | null = null;

function audio(): { ctx: Ctx; out: GainNode } | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return { ctx, out: master! };
}

/** A cartoon meow: sawtooth through two vowel formants, pitch "mi-YAAV" glide. */
export function meow(pitch = 1) {
  const a = audio();
  if (!a) return;
  const { ctx, out } = a;
  const t = ctx.currentTime;
  const dur = 0.55 + Math.random() * 0.25;

  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  const f0 = (520 + Math.random() * 140) * pitch;
  osc.frequency.setValueAtTime(f0 * 0.8, t);
  osc.frequency.linearRampToValueAtTime(f0 * 1.45, t + dur * 0.35);
  osc.frequency.exponentialRampToValueAtTime(f0 * 0.7, t + dur);

  const vib = ctx.createOscillator();
  const vibGain = ctx.createGain();
  vib.frequency.value = 6.5;
  vibGain.gain.value = f0 * 0.025;
  vib.connect(vibGain).connect(osc.frequency);

  // "mi" -> "aa" -> "v": sweep the formants
  const f1 = ctx.createBiquadFilter();
  f1.type = "bandpass";
  f1.Q.value = 6;
  f1.frequency.setValueAtTime(600, t);
  f1.frequency.linearRampToValueAtTime(1100, t + dur * 0.4);
  f1.frequency.linearRampToValueAtTime(700, t + dur);
  const f2 = ctx.createBiquadFilter();
  f2.type = "bandpass";
  f2.Q.value = 8;
  f2.frequency.setValueAtTime(2300, t);
  f2.frequency.linearRampToValueAtTime(1500, t + dur);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(0.5, t + 0.06);
  env.gain.setValueAtTime(0.5, t + dur * 0.6);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  osc.connect(f1).connect(env);
  osc.connect(f2).connect(env);
  env.connect(out);
  osc.start(t);
  vib.start(t);
  osc.stop(t + dur + 0.05);
  vib.stop(t + dur + 0.05);
}

/** Tiny pop for spawns and wall hits. */
export function pop(intensity = 1) {
  const a = audio();
  if (!a) return;
  const { ctx, out } = a;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(380 + Math.random() * 260, t);
  osc.frequency.exponentialRampToValueAtTime(90, t + 0.12);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(0.18 * intensity, t + 0.01);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  osc.connect(env).connect(out);
  osc.start(t);
  osc.stop(t + 0.16);
}

/** Party horn for confetti moments. */
export function horn() {
  const a = audio();
  if (!a) return;
  const { ctx, out } = a;
  const t = ctx.currentTime;
  [0, 0.12].forEach((delay, i) => {
    const osc = ctx.createOscillator();
    osc.type = "square";
    osc.frequency.setValueAtTime(i ? 523 : 392, t + delay);
    osc.frequency.linearRampToValueAtTime(i ? 784 : 523, t + delay + 0.35);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t + delay);
    env.gain.exponentialRampToValueAtTime(0.12, t + delay + 0.03);
    env.gain.exponentialRampToValueAtTime(0.0001, t + delay + 0.45);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2400;
    osc.connect(lp).connect(env).connect(out);
    osc.start(t + delay);
    osc.stop(t + delay + 0.5);
  });
}

/**
 * Continuous purr: low rumble (filtered noise) amplitude-modulated at ~25 Hz.
 * Returns a controller to change its loudness (0..1) and stop it.
 */
export function startPurr() {
  const a = audio();
  if (!a) return null;
  const { ctx, out } = a;

  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buf;
  noise.loop = true;

  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 180;
  lp.Q.value = 3;

  const am = ctx.createGain();
  am.gain.value = 0;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 24;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 0.5;
  const lfoOffset = ctx.createConstantSource();
  lfoOffset.offset.value = 0.5;
  lfo.connect(lfoDepth).connect(am.gain);
  lfoOffset.connect(am.gain);

  const vol = ctx.createGain();
  vol.gain.value = 0;

  noise.connect(lp).connect(am).connect(vol).connect(out);
  noise.start();
  lfo.start();
  lfoOffset.start();

  return {
    set(level: number) {
      vol.gain.setTargetAtTime(Math.max(0, Math.min(1, level)) * 0.9, ctx.currentTime, 0.08);
    },
    stop() {
      vol.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      window.setTimeout(() => {
        try {
          noise.stop();
          lfo.stop();
          lfoOffset.stop();
        } catch {}
      }, 300);
    },
  };
}
