import { measure } from "../utils/statistics";
import { useEffect, useRef } from "react";
export function Photo({
  blob,
  alt,
  download,
}: {
  blob: Blob;
  alt: string;
  download?: string;
}) {
  const img = useRef<HTMLImageElement>(null),
    link = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const u = URL.createObjectURL(blob);
    if (link.current) link.current.href = u;
    if (img.current) img.current.src = u;
    return () => URL.revokeObjectURL(u);
  }, [blob]);
  return download ? (
    <a
      onClick={() => measure({ event: "card_save" })}
      ref={link}
      className="primary"
      download="word-2027.png"
    >
      {download} ↓
    </a>
  ) : (
    <img ref={img} className="card" alt={alt} />
  );
}
