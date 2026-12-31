import { useEffect, useRef } from "react";
import { drawFrame, symbols } from "../utils/ornaments";
function Sample({ frame, index }: { frame: boolean; index: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 144, 180);
    ctx.save();
    ctx.scale(144 / 1080, 144 / 1080);
    ctx.strokeStyle = ctx.fillStyle = "#28553e";
    drawFrame(ctx, index, 1350, true);
    ctx.restore();
  }, [index]);
  return (
    <span className="sample" aria-hidden>
      {!index ? (
        "∅"
      ) : frame ? (
        <canvas width={144} height={180} ref={ref} />
      ) : (
        symbols[index] || "✎"
      )}
    </span>
  );
}
export function DesignMenu({
  label,
  options,
  value,
  frame = false,
  onSelect,
}: {
  label: string;
  options: string[];
  value: number;
  frame?: boolean;
  onSelect: (value: number) => void;
}) {
  const panel = useRef<HTMLDetailsElement>(null);
  function close() {
    if (panel.current) {
      panel.current.open = false;
      panel.current.querySelector("summary")?.focus({ preventScroll: true });
    }
  }
  return (
    <div className="design">
      <strong>{label}</strong>
      <details
        ref={panel}
        name="design"
        onKeyDown={(e) => {
          if (e.key === "Escape") close();
        }}
      >
        <summary>
          <Sample frame={frame} index={value} />
          {options[value]}
        </summary>
        <div className="choices" role="group" aria-label={label}>
          {options.map((option, i) => (
            <button
              key={i}
              aria-pressed={value === i}
              onClick={() => {
                onSelect(i);
                close();
              }}
            >
              <Sample frame={frame} index={i} />
              {option}
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}
