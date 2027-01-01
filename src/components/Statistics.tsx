import { useEffect, useState } from "react";
import { clearAnalyticsCookies, start } from "../utils/statistics";

export function Statistics({ labels }: { labels: string[] }) {
  const [state, setState] = useState<"ask" | "off" | "on">("ask");
  useEffect(() => {
    if (state === "on") return start();
    if (state === "off") clearAnalyticsCookies();
  }, [state]);
  return (
    <aside className="statistics">
      {state === "ask" ? (
        <>
          <strong>{labels[0]}</strong>
          <p>{labels[1]}</p>
          <button onClick={() => setState("off")}>{labels[2]}</button>
          <button onClick={() => setState("on")}>{labels[3]}</button>
        </>
      ) : (
        <button onClick={() => setState(state === "on" ? "off" : "ask")}>
          {labels[state === "on" ? 4 : 0]}
        </button>
      )}
    </aside>
  );
}
