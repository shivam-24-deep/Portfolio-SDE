// Smooth curve through timed values. Monotone cubic: no overshoot, and no sudden change of speed at a key.
export function track(keys) {
  const n = keys.length, dims = keys[0][1].length;
  const t = keys.map((k) => k[0]), v = keys.map((k) => k[1]);
  const m = v.map(() => new Float64Array(dims));
  for (let d = 0; d < dims; d++) {
    const slope = [];
    for (let i = 0; i < n - 1; i++) slope.push((v[i + 1][d] - v[i][d]) / (t[i + 1] - t[i]));
    for (let i = 1; i < n - 1; i++) {
      const a = slope[i - 1], b = slope[i];
      if (a * b <= 0) continue;
      const h0 = t[i] - t[i - 1], h1 = t[i + 1] - t[i], w0 = 2 * h1 + h0, w1 = h1 + 2 * h0;
      m[i][d] = (w0 + w1) / (w0 / a + w1 / b);
    }
  }
  return (x, out = []) => {
    let i = 0;
    while (i < n - 2 && x > t[i + 1]) i++;
    const h = t[i + 1] - t[i], u = Math.min(1, Math.max(0, (x - t[i]) / h)), u2 = u * u, u3 = u2 * u;
    for (let d = 0; d < dims; d++) out[d] = (2 * u3 - 3 * u2 + 1) * v[i][d] + (u3 - 2 * u2 + u) * h * m[i][d] + (3 * u2 - 2 * u3) * v[i + 1][d] + (u3 - u2) * h * m[i + 1][d];
    return out;
  };
}
