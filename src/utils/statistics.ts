type Metric =
  | { event: "verse_view"; verse_week: number }
  | { event: "language_select"; ui_language: "mn" | "ko" }
  | { event: "card_save" };

let send: ((metric: Metric) => void) | undefined;
export function measure(metric: Metric) {
  send?.(metric);
}

export function start() {
  const template = document.querySelector<HTMLTemplateElement>("#statistics");
  if (!template) return;
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.title = "Google Tag Manager";
  frame.sandbox.add("allow-scripts");
  frame.referrerPolicy = "no-referrer";
  // An opaque origin prevents the tag from accessing the app's DOM and storage.
  const queue: Metric[] = [];
  const post = (payload: Metric) =>
    frame.contentWindow?.postMessage({ channel: "word-stats", payload }, "*");
  send = (metric) => {
    if (queue.length < 50) queue.push(metric);
  };
  frame.onload = () => {
    send = post;
    queue.splice(0).forEach(post);
  };
  frame.srcdoc =
    '<html><head><meta name="referrer" content="no-referrer">' +
    template.innerHTML +
    "</head><body></body></html>";
  document.body.append(frame);
  return () => {
    send = undefined;
    frame.onload = null;
    frame.remove();
  };
}

