export const symbols = ["", "✝", "✦", "🙏", "❤️", "☀️"];
export function limitSymbols(value: string) {
  const text = value.replace(/\s/g, "");
  if (!Intl.Segmenter) return Array.from(text).slice(0, 3).join("");
  return Array.from(
    new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text),
    (s) => s.segment,
  )
    .slice(0, 3)
    .join("");
}

// The dropdown and the full card use the same paths in a 1080-unit coordinate space.
export function drawFrame(
  ctx: CanvasRenderingContext2D,
  style: number,
  h: number,
  mini = false,
) {
  if (!style) return;
  ctx.save();
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.lineWidth = mini ? 22 : 5;
  const margin = mini ? 52 : 24;
  if (style <= 2) {
    for (let i = 0; i < style; i++) {
      const d = margin + i * (mini ? 72 : 17);
      ctx.strokeRect(d, d, 1080 - 2 * d, h - 2 * d);
    }
  } else if (style === 3) {
    for (const x of [0, 1080])
      for (const y of [0, h]) {
        ctx.save();
        ctx.translate(x, y);
        const scale = mini ? 1.9 : 1;
        ctx.scale(x ? -scale : scale, y ? -scale : scale);
        ctx.lineWidth = mini ? 9 : 4;
        for (let side = 0; side < 2; side++) {
          ctx.stroke(new Path2D("M44 44 Q108 93 239 44"));
          for (let i = 0; i < 5; i++) {
            const a = 64 + 33 * i,
              b = 68 - 0.0025 * (a - 126) ** 2;
            for (const sign of [-1, 1]) {
              ctx.save();
              ctx.translate(a, b);
              ctx.rotate(sign * 0.75 - (i - 2) * 0.12);
              ctx.fill(new Path2D("M0 0 Q17 -17 43 0 Q20 16 0 0"));
              ctx.restore();
            }
          }
          ctx.fill(new Path2D("M219 51 Q232 30 266 37 Q248 53 219 51"));
          ctx.transform(0, 1, 1, 0, 0, 0);
        }
        ctx.restore();
      }
  } else {
    // Continuous angular meander inspired by Mongolian alkhan khee.
    const band = mini ? 110 : 40;
    ctx.lineWidth = mini ? 25 : 7;
    for (const length of [1080, h, 1080, h]) {
      const span = length - 2 * (margin + band);
      const repeats = Math.round(span / (band * 1.65));
      const step = span / repeats;
      ctx.beginPath();
      ctx.moveTo(margin, margin + band);
      ctx.lineTo(margin, margin);
      ctx.lineTo(margin + band, margin);
      for (let i = 0; i < repeats; i++) {
        const x = margin + band + i * step;
        for (const [a, b] of [
          [0, 1],
          [0.74, 1],
          [0.74, 0.35],
          [0.26, 0.35],
          [0.26, 0.66],
          [0.49, 0.66],
        ]) {
          ctx.lineTo(x + a * step, margin + b * band);
        }
        ctx.moveTo(x + 0.74 * step, margin);
        ctx.lineTo(x + step, margin);
      }
      ctx.lineTo(length - margin - band, margin + band);
      ctx.lineTo(length - margin, margin + band);
      ctx.stroke();
      ctx.translate(length, 0);
      ctx.rotate(Math.PI / 2);
    }
  }
  ctx.restore();
}
