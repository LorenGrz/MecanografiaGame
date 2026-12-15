let ctx: AudioContext | null = null;

/** A short synthesized key click; a low thud when the key was wrong. No audio files. */
export function playClick(wrong: boolean): void {
  if (typeof AudioContext === "undefined") return;
  ctx ??= new AudioContext();
  const t = ctx.currentTime;
  const gain = ctx.createGain();
  gain.connect(ctx.destination);

  if (wrong) {
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.09);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(gain);
    osc.start(t);
    osc.stop(t + 0.1);
    return;
  }

  const length = Math.floor(ctx.sampleRate * 0.025);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++)
    data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 2400 + Math.random() * 600;
  filter.Q.value = 1.2;
  gain.gain.setValueAtTime(0.35, t);
  noise.connect(filter).connect(gain);
  noise.start(t);
}
