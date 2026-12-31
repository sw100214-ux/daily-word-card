import { useState } from "react";
import type mn from "../locales/mn.json";

const gallery = Object.values(
  import.meta.glob<string>(
    "../assets/church/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}",
    { eager: true, query: "?url", import: "default" },
  ),
);

// Rasterize locally so the saved card does not retain the original EXIF data.
async function localCopy(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const scale = Math.min(1, 2400 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const data = canvas.toDataURL("image/jpeg", 0.94);
  if (!data.startsWith("data:image/")) throw Error();
  return data;
}
export function PhotoPicker({
  t,
  onPick,
}: {
  t: typeof mn;
  onPick: (data: string, churchPhoto: boolean) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function pick(file: File | string, churchPhoto = true) {
    setBusy(true);
    setFailed(false);
    const src = typeof file === "string" ? file : URL.createObjectURL(file);
    try {
      if (
        typeof file !== "string" &&
        !/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)
      )
        throw Error();
      onPick(await localCopy(src), churchPhoto);
    } catch {
      setFailed(true);
    } finally {
      if (typeof file !== "string") URL.revokeObjectURL(src);
      setBusy(false);
    }
  }
  return (
    <fieldset className="picker" disabled={busy}>
      <legend>{t.church}</legend>
      {gallery.length > 0 && (
        <div className="swatches">
          {gallery.map((src, i) => (
            <button key={src} onClick={() => pick(src)}>
              <img src={src} alt={t.church + " " + (i + 1)} />
            </button>
          ))}
        </div>
      )}
      {[t.churchFile, t.photo].map((label, index) => (
        <label key={label} className="file">
          {label} ＋
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void pick(f, index === 0);
            }}
          />
        </label>
      ))}
      <small>{t.localPhoto}</small>
      {failed && <small role="alert">{t.error}</small>}
    </fieldset>
  );
}
