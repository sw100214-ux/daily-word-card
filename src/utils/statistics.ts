type Metric =
  | { event: "verse_view"; verse_week: number }
  | { event: "language_select"; ui_language: "mn" | "ko" }
  | { event: "card_save" };

let send: ((metric: Metric) => void) | undefined;
export function measure(metric: Metric) {
  send?.(metric);
}

export function clearAnalyticsCookies() {
  try {
    for (const pair of document.cookie.split(";")) {
      const name = pair.trim().split("=")[0];
      if (/^dwc27[_a-zA-Z0-9]*$/.test(name)) {
        document.cookie =
          name + "=; Max-Age=0; Path=" + import.meta.env.BASE_URL;
      }
    }
  } catch {
    // The browser may block cookie access.
  }
}

export function start() {
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.title = "Google Tag Manager";
  frame.referrerPolicy = "no-referrer";
  // A separate same-origin document lets us unload GTM without losing edits.
  const queue: Metric[] = [];
  const post = (payload: Metric) =>
    frame.contentWindow?.postMessage(
      { channel: "word-stats", payload },
      location.origin,
    );
  send = (metric) => {
    if (queue.length < 50) queue.push(metric);
  };
  frame.onload = () => {
    frame.contentWindow?.postMessage("start-word-stats", location.origin);
    send = post;
    queue.splice(0).forEach(post);
  };
  frame.src = import.meta.env.BASE_URL + "statistics.html";
  document.body.append(frame);
  return () => {
    send = undefined;
    frame.onload = null;
    frame.remove();
  };
}
