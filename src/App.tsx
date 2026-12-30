import { useEffect, useState } from "react";
import mn from "./locales/mn.json";
import ko from "./locales/ko.json";
import moods from "./data/themes.json";
import {
  album,
  approved,
  backgrounds,
  dateKey,
  initial,
  list,
  presets,
  schedule,
  url,
  type Card,
  type Entry,
} from "./utils/model";
import { render } from "./utils/render";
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
function App() {
  const [lang, setLang] = useState(() => (pref("lang") === "ko" ? "ko" : "mn")),
    t = lang === "mn" ? mn : ko;
  const [name, setName] = useState(() => pref("name"));
  const [day, setDay] = useState(() => dateKey()),
    now = schedule(day);
  const [page, setPage] = useState(0),
    [mood, setMood] = useState(0);
  const [cardState, setCard] = useState(() => initial(now.index, now.bg));
  const [entries, setEntries] = useState<Entry[]>([]),
    [error, setError] = useState(false);
  const [preview, setPreview] = useState<{
    card: Card;
    locale: typeof t;
    png: Blob;
  }>();
  const png =
    preview?.card === cardState && preview.locale === t
      ? preview.png
      : undefined;
  const v = list[cardState.index],
    theme = lang === "mn" ? v.themeMn : v.themeKo;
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
    go(1);
  }
  useEffect(() => {
    const timer = setInterval(() => setDay(dateKey()), 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.title;
    try {
      localStorage.setItem("lang", lang);
      localStorage.setItem("name", name);
    } catch {
      setError(true);
    }
  }, [lang, name, t]);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(
      () =>
        render(cardState, t)
          .then((png) => {
            if (active) {
              setPreview({ card: cardState, locale: t, png });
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
  }, [cardState, t]);
  useEffect(() => {
    if (page === 6)
      album("all")
        .then(setEntries)
        .catch(() => setError(true));
  }, [page]);
  async function save() {
    if (!png) return;
    const card = { ...cardState, id: cardState.id || crypto.randomUUID() };
    try {
      setEntries(await album("put", { card, png }));
      setCard(card);
      go(6);
    } catch {
      setError(true);
    }
  }
  const langSwitch = (
    <select
      aria-label={t.lang}
      value={lang}
      onChange={(e) => setLang(e.target.value)}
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
  const actions = (
    <>
      {page !== 5 && (
        <button className="primary" onClick={() => go(5)}>
          <Icon i={5} />
          {t.nav[5]}
        </button>
      )}
      <button disabled={!png} onClick={save}>
        <Icon i={6} />
        {cardState.id ? t.update : t.save}
      </button>
      <small>{!approved(v) && t.draft}</small>
    </>
  );
  function select(
    key: "frame" | "decor" | "tall" | "serif",
    label: string,
    options: string[],
  ) {
    return (
      <label>
        {label}
        <select
          value={Number(cardState[key])}
          onChange={(e) =>
            patch({
              [key]:
                typeof cardState[key] === "boolean"
                  ? !!+e.target.value
                  : +e.target.value,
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
            onClick={() => patch({ bg: b, photo: "" })}
          >
            <img src={url(b)} alt={t.colors[i]} />
          </button>
        ))}
      </div>
      <button onClick={() => patch({ bg: now.bg, photo: "" })}>
        {t.auto} · {t.colors[backgrounds.indexOf(now.bg)]}
      </button>
      <label className="file">
        {t.photo} ＋
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => patch({ photo: String(reader.result) });
            reader.onerror = () => setError(true);
            reader.readAsDataURL(file);
            e.target.value = "";
          }}
        />
      </label>
      <details open>
        <summary>{t.style}</summary>
        <div className="styles">
          {presets.map((p, i) => (
            <button
              key={i}
              style={{
                color: p.color,
                fontFamily: p.serif ? "WordSerif" : "WordSans",
              }}
              onClick={() => patch(p)}
            >
              {t.styles[i]}
            </button>
          ))}
        </div>
      </details>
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
        {t.light}
        <input
          type="range"
          min="50"
          max="150"
          value={cardState.light}
          onChange={(e) => patch({ light: +e.target.value })}
        />
      </label>
      {select("frame", t.frame, t.frames)}
      {select("decor", t.decor, t.decs)}
      <button
        onClick={() =>
          setCard({ ...initial(cardState.index, now.bg), id: cardState.id })
        }
      >
        {t.reset}
      </button>
      {actions}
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
          {[0, 1, 2, 3, 4, 6, 7].map((i) => (
            <button
              key={i}
              className={i === (page === 5 ? 4 : page) ? "active" : ""}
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
          {[0, 1, 4, 5].includes(page) && (
            <div className={"split p" + page}>
              <div className="preview">
                {preview && !error && (
                  <Photo
                    blob={preview.png}
                    alt={theme + " · " + v.referenceMn}
                  />
                )}
              </div>
              {page === 0 && (
                <section className="welcome">
                  <small>
                    2027 / {v.week} {t.week}
                  </small>
                  <h1>
                    {name && name + ", "}
                    {t.title}
                  </h1>
                  <p>{t.intro}</p>
                  <button className="primary" onClick={() => choose(now.index)}>
                    {t.read} →
                  </button>
                  <button onClick={() => go(4)}>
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
                  <p>{approved(v) || t.pending}</p>
                  {note}
                  <button className="primary" onClick={() => go(4)}>
                    {t.nav[4]} →
                  </button>
                  {cardState.index !== now.index && (
                    <button onClick={() => choose(now.index)}>{t.today}</button>
                  )}
                </section>
              )}
              {page === 4 && editor}
              {page === 5 && (
                <section className="panel">
                  <strong>PNG · 1080 × {cardState.tall ? 1920 : 1350}</strong>
                  {png && <Photo alt="" blob={png} download={t.download} />}
                  <small>{t.hint}</small>
                  {actions}
                  <button onClick={() => go(4)}>{t.nav[4]}</button>
                </section>
              )}
            </div>
          )}
          {page === 3 && (
            <div className="chips">
              {t.moods.map((m, i) => (
                <button
                  key={m}
                  className={i === mood ? "active" : ""}
                  onClick={() => setMood(i)}
                >
                  {m}
                </button>
              ))}
            </div>
          )}
          {(page === 2 || page === 3) && (
            <div className="grid">
              {list.map((x, i) =>
                page === 3 && !x.categories.includes(moods[mood]) ? null : (
                  <button
                    key={x.id}
                    className={i === cardState.index ? "active" : ""}
                    onClick={() => choose(i)}
                  >
                    <small>
                      {i + 1} {t.week}
                    </small>
                    <strong>{lang === "mn" ? x.themeMn : x.themeKo}</strong>
                    {x.referenceMn}
                  </button>
                ),
              )}
            </div>
          )}
          {page === 6 && (
            <>
              <p>{t.privacy}</p>
              {!entries.length && <p>{t.empty}</p>}
              <div className="grid">
                {entries.map(({ card, png }) => (
                  <section key={card.id} className="panel">
                    <button
                      onClick={() => {
                        setCard(card);
                        go(4);
                      }}
                    >
                      <Photo blob={png} alt={t.nav[4]} />
                    </button>
                    <Photo blob={png} alt="" download={t.download} />
                    <button
                      onClick={async () => {
                        if (confirm(t.sure))
                          try {
                            setEntries(await album("delete", card.id));
                            if (card.id === cardState.id) patch({ id: "" });
                          } catch {
                            setError(true);
                          }
                      }}
                    >
                      {t.delete}
                    </button>
                  </section>
                ))}
              </div>
            </>
          )}
          {page === 7 && (
            <section className="panel">
              <label>
                {t.lang}
                {langSwitch}
              </label>
              <label>
                {t.name}
                <input
                  maxLength={30}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <p>{t.privacy}</p>
            </section>
          )}
        </main>
      </div>
    </>
  );
}
export default App;
