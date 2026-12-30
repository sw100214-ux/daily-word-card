import { approved, list, url, type Card } from "./model";
import rights from "../data/copyright.json";
import mn from "../locales/mn.json";
export async function render(c: Card, t: typeof mn) {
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
  ctx.drawImage(img, (1080 - w) / 2, (h - y) / 2, w, y);
  ctx.fillStyle =
    c.light < 100
      ? "rgba(0,0,0," + (100 - c.light) / 100 + ")"
      : "rgba(255,255,255," + (c.light - 100) / 100 + ")";
  ctx.fillRect(0, 0, 1080, h);
  if (c.photo || c.light < 85) {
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
    body = approved(v);
  const blocks: [string, number, boolean][] = [
    [c.decor === 1 ? "✝" : c.decor === 2 ? "✦" : "", 64, true],
    [t === mn ? v.themeMn : v.themeKo, c.size * 1.25, true],
    [body || t.pending, body ? c.size : 33, !!body],
    [v.referenceMn + "  ·  " + v.version, 39, true],
    [body ? rights.attribution : "", 26, false],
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
  while (l.total > h * 0.48) {
    f *= 0.94;
    l = layout(f);
  }
  let top = h * 0.47 - l.total / 2;
  for (const line of l.lines) {
    ctx.font = line.font;
    ctx.fillText(line.text, 540, top + line.height / 2, 840);
    top += line.height;
  }
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject()), "image/png"),
  );
}
