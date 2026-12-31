import { measure } from "./utils/statistics";
import { Statistics } from "./components/Statistics";
import { DesignMenu } from "./components/DesignMenu";
import { limitSymbols } from "./utils/ornaments";
import { PhotoPicker } from "./components/PhotoPicker";
import { useRef, useEffect, useMemo, useState } from "react";
import mn from "./locales/mn.json";
import ko from "./locales/ko.json";
import plan from "./data/weekly-plan-2027.json";
import themes from "./data/themes.json";
import {
  publishedText,
  backgrounds,
  dateKey,
  initial,
  list,
  homeSchedule,
  url,
  type Card,
} from "./utils/model";
import { render, showReading } from "./utils/render";
import { Photo } from "./components/Photo";
import "./App.css";

const paths = [
  "M3 10L12 3L21 10V21H15V14H9V21H3Z",
  "M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20",
  "M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M8 15H10M14 15H16",
  "M12 21C-9 7 8 -2 12 7C16 -2 33 7 12 21Z",
  "M4 16L17 3L21 7L8 20L3 21ZM14 6L18 10",
  "M12 3V16M6 10L12 16L18 10M3 16V21H21V16",
  "M3 4H21V20H3ZM3 17L9 11L15 17L18 14L21 17M16 8h.5",
  "M3 7H9M13 7H21M3 17H14M18 17H21M9 5H13V9H9ZM14 15H18V19H14Z",
];
function Icon({ i }: { i: number }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      <path d={paths[i]} />
    </svg>
  );
}
function pref(key: string) {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}
function annualChoice() {
  const key = "annual-word-2027";
  const sessionKey = key + "-session";
  try {
    const current = sessionStorage.getItem(sessionKey);
    const index = list.findIndex((x) => x.id === current);
    if (index >= 0) return index;
  } catch {
    /* Keep working when session storage is disabled. */
  }
  const previous = pref(key);
  const candidates = list
    .map((_, i) => i)
    .filter((i) => list[i].id !== previous);
  const choice = candidates[Math.floor(Math.random() * candidates.length)];
  try {
    sessionStorage.setItem(sessionKey, list[choice].id);
  } catch {
    /* In-memory choice for this visit. */
  }
  try {
    localStorage.setItem(key, list[choice].id);
  } catch {
    /* Repeat prevention requires persistent storage. */
  }
  return choice;
}
// Draw once per document, outside React's StrictMode render cycle.
const annualIndex = homeSchedule(dateKey(), 0).annual ? annualChoice() : 0;
type Reading = { body: string; source: string; reference: string };
function App() {
  useEffect(() => {
    try {
      localStorage.removeItem("name");
    } catch {
      // The retired name preference is never displayed, even if storage is blocked.
    }
  }, []);
  const [readings, setReadings] = useState<Record<string, Reading>>({});
  useEffect(() => {
    if (import.meta.env.DEV) {
      fetch(import.meta.env.BASE_URL + "local-reading.json")
        .then((r) => {
          if (!r.ok) throw Error();
          return r.json();
        })
        .then(setReadings)
        .catch(() => setError(true));
    }
  }, []);

  const [lang, setLang] = useState(() => (pref("lang") === "ko" ? "ko" : "mn")),
    t = lang === "mn" ? mn : ko;
  const [day, setDay] = useState(() => dateKey()),
    now = homeSchedule(day, annualIndex);
  const [page, setPage] = useState(0);
  const [expanded, setExpanded] = useState<number[]>([Number(day.slice(5, 7))]);
  const [cardState, setCard] = useState(() => initial(now.index, now.bg));
  const homeCard = useMemo(
    () => initial(now.index, now.bg),
    [now.index, now.bg],
  );
  const displayed = page === 0 ? homeCard : cardState;
  const [error, setError] = useState(false);
  const [preview, setPreview] = useState<{
    card: Card;
    locale: typeof t;
    png: Blob;
  }>();
  const png =
    preview?.card === cardState && preview.locale === t
      ? preview.png
      : undefined;
  const v = list[displayed.index],
    theme = lang === "mn" ? v.themeMn : v.themeKo;
  const local = readings[v.id];
  const reading =
    local?.reference === v.referenceMn && !publishedText(v) ? local : null;
  const screen = useRef<HTMLCanvasElement>(null);
  const reviewBody =
    page === 0 || page === 1 || page === 4 ? reading?.body : undefined;
  useEffect(() => {
    const target = screen.current;
    if (!target || !reviewBody) return;
    let active = true;
    const timer = setTimeout(() => {
      showReading(displayed, t, reviewBody)
        .then((canvas) => {
          if (!active) return;
          target.width = canvas.width;
          target.height = canvas.height;
          target.getContext("2d")!.drawImage(canvas, 0, 0);
        })
        .catch(() => {
          if (active) setError(true);
        });
    }, 60);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [displayed, t, reviewBody]);
  function patch(p: Partial<Card>) {
    setCard((old) => ({ ...old, ...p }));
  }
  function go(i: number) {
    setPage(i);
    setError(false);
    window.scrollTo(0, 0);
  }
  function choose(index: number) {
    if (cardState.index !== index) setCard(initial(index, now.bg));
    measure({ event: "verse_view", verse_week: list[index].week });
    go(1);
  }
  useEffect(() => {
    const refreshDay = () => setDay(dateKey());
    const timer = setInterval(refreshDay, 30000);
    window.addEventListener("pageshow", refreshDay);
    document.addEventListener("visibilitychange", refreshDay);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pageshow", refreshDay);
      document.removeEventListener("visibilitychange", refreshDay);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.title;
    try {
      localStorage.setItem("lang", lang);
    } catch {
      setError(true);
    }
  }, [lang, t]);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(
      () =>
        render(displayed, t)
          .then((png) => {
            if (active) {
              setPreview({ card: displayed, locale: t, png });
              setError(false);
            }
          })
          .catch(() => {
            if (active) setError(true);
          }),
      80,
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [displayed, t]);
  const langSwitch = (
    <select
      aria-label={t.lang}
      value={lang}
      onChange={(e) => {
        const language = e.target.value === "ko" ? "ko" : "mn";
        setLang(language);
        measure({ event: "language_select", ui_language: language });
      }}
    >
      <option value="mn">Монгол</option>
      <option value="ko">한국어</option>
    </select>
  );
  const note = (
    <label>
      {t.note}
      <textarea
        rows={4}
        placeholder={t.prompt}
        maxLength={240}
        value={cardState.note}
        onChange={(e) =>
          patch({ note: e.target.value.replace(/\n{3,}/g, "\n\n") })
        }
      />
    </label>
  );
  function select(key: "tall" | "serif", label: string, options: string[]) {
    return (
      <label>
        {label}
        <select
          value={Number(cardState[key])}
          onChange={(e) =>
            patch({
              [key]: !!+e.target.value,
            })
          }
        >
          {options.map((s, i) => (
            <option key={i} value={i}>
              {s}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function weeklyCards(month?: number) {
    return (
      <div className="grid">
        {list.map((x, i) => {
          const date = plan[i].start;
          if (month && Number(date.slice(5, 7)) !== month) return null;
          return (
            <button
              key={x.id}
              className={i === cardState.index ? "active" : ""}
              onClick={() => choose(i)}
            >
              <small>
                {month && (
                  <time dateTime={date}>
                    {date.slice(5).replace("-", "/")}{" "}
                  </time>
                )}
                {i + 1} {t.week}
              </small>
              <strong>{lang === "mn" ? x.themeMn : x.themeKo}</strong>
              {x.referenceMn}
            </button>
          );
        })}
      </div>
    );
  }
  const editor = (
    <section className="panel">
      {note}
      {select("tall", t.ratio, ["1080 × 1350", "1080 × 1920"])}
      <strong>{t.bg}</strong>
      <div className="swatches">
        {backgrounds.map((b, i) => (
          <button
            key={b}
            className={!cardState.photo && cardState.bg === b ? "active" : ""}
            onClick={() => patch({ bg: b, photo: "", churchPhoto: false })}
          >
            <img src={url(b)} alt={t.colors[i]} />
          </button>
        ))}
      </div>
      <button
        onClick={() => patch({ bg: now.bg, photo: "", churchPhoto: false })}
      >
        {t.auto} · {t.colors[backgrounds.indexOf(now.bg)]}
      </button>
      <PhotoPicker
        t={t}
        onPick={(photo, churchPhoto) => patch({ photo, churchPhoto })}
      />
      {select("serif", t.font, ["Noto Sans", "Noto Serif"])}
      <label>
        {t.size}
        <input
          type="range"
          min="36"
          max="90"
          value={cardState.size}
          onChange={(e) => patch({ size: +e.target.value })}
        />
      </label>
      <label>
        {t.color}
        <input
          type="color"
          value={cardState.color}
          onChange={(e) => patch({ color: e.target.value })}
        />
      </label>
      <label>
        <span style={{ display: "flex", justifyContent: "space-between" }}>
          {t.transparency}
          <output htmlFor="transparency">{cardState.transparency}%</output>
        </span>
        <input
          type="range"
          id="transparency"
          aria-label={t.transparency}
          aria-valuetext={cardState.transparency + "%"}
          min="0"
          max="100"
          value={cardState.transparency}
          onChange={(e) => patch({ transparency: +e.target.value })}
        />
      </label>
      {cardState.churchPhoto && <small>{t.churchFade}</small>}
      <DesignMenu
        frame
        label={t.frame}
        options={t.frames}
        value={cardState.frame}
        onSelect={(frame) => patch({ frame })}
      />
      <DesignMenu
        label={t.decor}
        options={t.decs}
        value={cardState.decor}
        onSelect={(decor) => patch({ decor })}
      />
      {cardState.decor === 6 && (
        <label>
          {t.custom}
          <input
            type="text"
            autoComplete="off"
            placeholder="🕊️ 🌿 🙏"
            value={cardState.custom}
            onChange={(e) => patch({ custom: limitSymbols(e.target.value) })}
          />
        </label>
      )}
      <button onClick={() => setCard(initial(cardState.index, now.bg))}>
        {t.reset}
      </button>
      {png && !error ? (
        <Photo blob={png} alt="" download={t.save} />
      ) : (
        <button disabled className="primary">
          {t.save}
        </button>
      )}
      <small>{t.hint}</small>
    </section>
  );
  return (
    <>
      <header>
        <button className="brand" onClick={() => go(0)}>
          <Icon i={1} />
          {t.title}
        </button>
        {langSwitch}
      </header>
      <div className="shell">
        <nav>
          {[0, 1, 2, 3, 4].map((i) => (
            <button
              key={i}
              className={i === page ? "active" : ""}
              aria-label={t.nav[i]}
              onClick={() => (i === 1 ? choose(now.index) : go(i))}
            >
              <Icon i={i} />
              <span>{t.nav[i]}</span>
              <span className="short">{t.short[i]}</span>
            </button>
          ))}
        </nav>
        <main>
          {error && <p role="alert">{t.error}</p>}
          {page !== 0 && <h1>{t.nav[page]}</h1>}
          {[0, 1, 4].includes(page) && (
            <div className={"split p" + page}>
              <div className="preview">
                {reviewBody && (
                  <canvas
                    key={v.id}
                    ref={screen}
                    className="card"
                    role="img"
                    aria-label={v.referenceMn + " " + reviewBody}
                    width={1080}
                    height={displayed.tall ? 1920 : 1350}
                  />
                )}
                {reviewBody && page === 4 && <small>{t.localReading}</small>}
                {!reviewBody &&
                  preview &&
                  (preview.card === displayed ||
                    (page === 4 && preview.card.index === displayed.index)) &&
                  !error && (
                    <Photo
                      blob={preview.png}
                      alt={theme + " · " + v.referenceMn}
                    />
                  )}
              </div>
              {page === 0 && (
                <section className="welcome">
                  <div className="motto">
                    <span>{t.mottoLabel}</span> {t.motto}{" "}
                    <span>{t.mottoRef}</span>
                  </div>
                  {!now.annual && (
                    <small>
                      2027 / {v.week} {t.week}
                    </small>
                  )}
                  <h1>{t.title}</h1>
                  <strong>
                    {theme} · {v.referenceMn} · {v.version}
                  </strong>
                  {reading ? (
                    <article className="reading">
                      <p lang="mn">{reading.body}</p>
                      <small>{t.localReading}</small>
                    </article>
                  ) : (
                    <div>
                      <p lang="mn">{publishedText(v) || t.pending}</p>
                      {publishedText(v) && (
                        <small>
                          {t.source} · {v.source}
                        </small>
                      )}
                    </div>
                  )}
                  <button className="primary" onClick={() => choose(now.index)}>
                    {t.read} →
                  </button>
                  <button
                    onClick={() => {
                      if (
                        cardState.index !== now.index ||
                        cardState.bg !== now.bg
                      )
                        setCard(homeCard);
                      go(4);
                    }}
                  >
                    <Icon i={4} />
                    {t.nav[4]}
                  </button>
                  {now.outside && <small>{t.outside}</small>}
                </section>
              )}
              {page === 1 && (
                <section className="panel">
                  <small>
                    2027 · {v.week} {t.week}
                  </small>
                  <h2>{theme}</h2>
                  <strong>
                    {v.referenceMn} · {v.version}
                  </strong>
                  {reading ? (
                    <article className="reading">
                      <small>{t.localReading}</small>
                      <p lang="mn">{reading.body}</p>
                      <small>
                        {t.source} · {reading.source}
                      </small>
                    </article>
                  ) : (
                    <div>
                      <p lang="mn">{publishedText(v) || t.pending}</p>
                      {publishedText(v) && (
                        <small>
                          {t.source} · {v.source}
                        </small>
                      )}
                    </div>
                  )}
                  {note}
                  <button className="primary" onClick={() => go(4)}>
                    {t.nav[4]} →
                  </button>
                  {cardState.index !== now.index && (
                    <button onClick={() => choose(now.index)}>
                      {now.annual ? t.backAnnual : t.today}
                    </button>
                  )}
                </section>
              )}
              {page === 4 && editor}
            </div>
          )}
          {page === 3 && (
            <div className="months">
              {themes.map(({ month, ko, mn }) => {
                const open = expanded.includes(month);
                return (
                  <section className="month" key={month}>
                    <h2>
                      <button
                        aria-expanded={open}
                        aria-controls={"month-" + month}
                        onClick={() =>
                          setExpanded((old) =>
                            old.includes(month)
                              ? old.filter((m) => m !== month)
                              : [...old, month],
                          )
                        }
                      >
                        <span>
                          {month}
                          {t.monthSuffix}
                        </span>
                        <strong>{lang === "ko" ? ko : mn}</strong>
                        <span aria-hidden>{open ? "−" : "+"}</span>
                      </button>
                    </h2>
                    <div hidden={!open} id={"month-" + month}>
                      {open && weeklyCards(month)}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
          {page === 2 && weeklyCards()}
          {import.meta.env.PROD && <Statistics labels={t.stats} />}
        </main>
      </div>
    </>
  );
}
export default App;
