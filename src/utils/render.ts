import { publishedText, list, url, type Card } from "./model";
import rights from "../data/copyright.json";
import mn from "../locales/mn.json";
async function draw(c: Card, t: typeof mn, reviewBody = "") {
  const img = new Image();
  img.src = c.photo || url(c.bg);
  const face = c.serif ? "WordSerif" : "WordSans";
  await Promise.all([
    img.decode(),
    document.fonts.load("600 60px " + face),
    document.fonts.load("400 32px WordSans"),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  const h = (canvas.height = c.tall ? 1920 : 1350);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, 1080, h);
  const scale = Math.max(1080 / img.width, h / img.height);
  const w = img.width * scale,
    y = img.height * scale;
  const church = Boolean(c.photo && c.churchPhoto);
  if (church && c.tall && img.width / img.height === 0.8) {
    // Keep the full building at its original aspect ratio. Extend only the empty sky.
    const sky = Math.round(img.height * 0.32);
    const seam = h - Math.round(((img.height - sky) * 1080) / img.width);
    ctx.drawImage(img, 0, 0, img.width, sky, 0, 0, 1080, seam);
    ctx.drawImage(
      img,
      0,
      sky,
      img.width,
      img.height - sky,
      0,
      seam,
      1080,
      h - seam,
    );
  } else ctx.drawImage(img, (1080 - w) / 2, (h - y) / 2, w, y);
  ctx.fillStyle =
    c.light < 100
      ? "rgba(0,0,0," + (100 - c.light) / 100 + ")"
      : "rgba(255,255,255," + (c.light - 100) / 100 + ")";
  ctx.fillRect(0, 0, 1080, h);
  if (!church && (c.photo || c.light < 85)) {
    ctx.fillStyle = "#fffdf0db";
    ctx.beginPath();
    ctx.roundRect(64, h * 0.205, 952, h * 0.53, 32);
    ctx.fill();
  }
  ctx.strokeStyle = ctx.fillStyle = c.color;
  ctx.lineWidth = 4;
  for (let i = 0; i < c.frame; i++) {
    const d = 17 + i * 12;
    ctx.strokeRect(d, d, 1080 - d * 2, h - d * 2);
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const v = list[c.index],
    body = publishedText(v) || reviewBody;
  const blocks: [string, number, boolean][] = [
    [c.decor === 1 ? "✝" : c.decor === 2 ? "✦" : "", 64, true],
    [t === mn ? v.themeMn : v.themeKo, c.size * 1.25, true],
    [body, c.size, !!body],
    [v.referenceMn + "  ·  " + v.version, 39, true],
    [reviewBody ? t.reviewOnly : body ? rights.attribution : "", 26, false],
    [c.note.trim() ? "—  " + t.note + "  —" : "", 30, false],
    [c.note.trim(), c.size * 0.82, false],
  ];
  function layout(f: number) {
    const lines: { text: string; font: string; height: number }[] = [];
    for (const [s, size, bold] of blocks) {
      if (!s) continue;
      const px = size * f,
        font =
          (bold ? "600 " : "400 ") +
          px +
          "px " +
          (bold ? face : "WordSans") +
          ", sans-serif";
      ctx.font = font;
      const add = (text: string) =>
        lines.push({ text, font, height: px * 1.43 });
      for (const p of s.split(/\n/)) {
        let line = "";
        for (const word of p.split(/\s+/)) {
          if (line && ctx.measureText(line + " " + word).width > 840) {
            add(line);
            line = "";
          }
          if (line) line += " ";
          for (const char of word) {
            if (ctx.measureText(line + char).width > 840) {
              add(line);
              line = "";
            }
            line += char;
          }
        }
        add(line);
      }
      lines.push({ text: "", font, height: 22 * f });
    }
    return { lines, total: lines.reduce((a, l) => a + l.height, 0) };
  }
  let f = 1,
    l = layout(f);
  while (l.total > h * (church ? 0.4 : 0.48)) {
    f *= 0.94;
    l = layout(f);
  }
  const center = h * (church ? (c.tall ? 0.36 : 0.3) : 0.47);
  let top = center - l.total / 2;
  if (church) {
    ctx.save();
    ctx.fillStyle = "#fffdf0d9";
    ctx.beginPath();
    ctx.roundRect(64, top - 48, 952, l.total + 96, 36);
    ctx.fill();
    ctx.restore();
  }
  for (const line of l.lines) {
    ctx.font = line.font;
    ctx.fillText(line.text, 540, top + line.height / 2, 840);
    top += line.height;
  }
  return canvas;
}

// Local reading text is drawn only on the screen, never passed to the PNG encoder.
export async function showReading(c: Card, t: typeof mn, body: string) {
  return draw(c, t, body);
}
export async function render(c: Card, t: typeof mn) {
  const canvas = await draw(c, t);
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject()), "image/png"),
  );
}
