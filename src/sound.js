// Optional rain sound, made in the browser. Off until the visitor presses the button.
export function rainSound(button) {
  let ctx, gain, on = false;
  function build() {
    ctx = new AudioContext();
    const seconds = 4, buffer = ctx.createBuffer(2, ctx.sampleRate * seconds, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buffer.getChannelData(c); let low = 0;
      for (let i = 0; i < d.length; i++) {
        const white = Math.random() * 2 - 1; low = low * 0.985 + white * 0.015;
        d[i] = white * 0.09 + low * 1.6;
        if (Math.random() < 0.0009) for (let k = 0; k < 160 && i + k < d.length; k++) d[i + k] += Math.sin(k * (0.24 + (i % 7) * 0.03)) * Math.exp(-k / 34) * 0.16;
      }
      for (let i = 0; i < 4000; i++) { const f = i / 4000; d[d.length - 4000 + i] = d[d.length - 4000 + i] * (1 - f) + d[i] * f; }
    }
    const source = ctx.createBufferSource(); source.buffer = buffer; source.loop = true;
    const soft = ctx.createBiquadFilter(); soft.type = "lowpass"; soft.frequency.value = 2600;
    gain = ctx.createGain(); gain.gain.value = 0;
    source.connect(soft).connect(gain).connect(ctx.destination); source.start();
  }
  button.addEventListener("click", () => {
    if (!ctx) build();
    on = !on; ctx.resume();
    gain.gain.setTargetAtTime(on ? 0.32 : 0, ctx.currentTime, 0.35);
    button.setAttribute("aria-pressed", String(on));
  });
  return { pause(hidden) { if (ctx && on) hidden ? ctx.suspend() : ctx.resume(); } };
}
