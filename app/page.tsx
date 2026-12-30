"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { STORIES, CREATORS, GIFTS, AVATARS, chapterText, chapterTitle, authorQuestion, type Story } from "@/lib/catalogue";

/* StorySpark web — single-page reader/creator app mirroring the Muse version.
   All user state persists in localStorage (LS key below). Catalogue data
   (stories, chapter text, covers) lives in lib/catalogue.ts. */

type View = "home" | "library" | "write" | "profile" | "settings" | "search" | "story" | "read"
  | "creator" | "rankings" | "levels" | "subscription" | "notifications";
type Comment = { n: string; t: string; l: number };
type MyStory = { title: string; genre: string; body: string; author: string };
type Scheduled = { t: string; when: string };
type GiftSent = { gift: string; to: string; coins: number };
type Draft = { title: string; genre: string; body: string; when: string };

const LS = "storyspark-v2";
const DEFAULT_NOTIF = [
  "New chapter today: The Girl Who Never Reached Lesson Ch. 3",
  "Your reading streak is alive — one chapter keeps it going",
  "Free Trial active — every story unlocked",
];
const DEFAULT_SCHEDULED: Scheduled[] = [
  { t: "The Girl Who Never Reached Lesson — Chapter 4", when: "Today 7:00pm WAT" },
  { t: "The Last Guest of Room 9 — Chapter 4", when: "Today 7:00pm WAT" },
];

/** Cover path if the catalogue provides one (e.g. /covers/<slug>.svg). */
const coverOf = (s: Story): string | undefined => (s as Story & { cover?: string }).cover;
const isLive = (s: Story, n: number) => !s.crime || n <= 3; // crime serials: ch.1–3 live, then daily 7pm WAT

function Cover({ s, h = 150 }: { s: Story; h?: number }) {
  const src = coverOf(s);
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return (
    <div className="cover" style={{ height: h, background: `linear-gradient(140deg,${s.hue[0]},${s.hue[1]} 55%,${s.hue[2]})` }}>
      {src && !failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={`${s.title} cover`} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.35 }} aria-hidden>
          <circle cx="82%" cy="18%" r="42" fill="#fff" />
          <path d="M0 78 Q 30 55 55 72 T 110 68 V100 H0Z" fill="#000" transform="scale(4,1.6)" />
        </svg>
      )}
      <div className="shade" aria-hidden />
    </div>
  );
}


/* Inline SVG icons (no emoji/glyph icons, matching Muse StorySpark) */
const ICON_PATHS: Record<string,string> = {
  search:"M11 4a7 7 0 1 0 4.9 12.3L20 20.4M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14Z",
  bell:"M6 16v-5a6 6 0 1 1 12 0v5l1.5 3h-15L6 16ZM10 21a2.2 2.2 0 0 0 4 0",
  flame:"M12 3c1 3-2 4.5-2 7a2.5 2.5 0 0 0 5 0c0-1-.5-2-1-3 2.5 1.5 4 4 4 7a6 6 0 1 1-12 0c0-4 3-6 6-11Z",
  heart:"M12 20.5S4 15.5 4 9.8A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7Z",
  comment:"M4 5h16v11H9l-5 4V5Z",
  bookmark:"M7 4h10v16l-5-3.5L7 20V4Z",
  share:"M12 3v13M7 8l5-5 5 5M5 15v6h14v-6",
  gift:"M4 11h16v9H4zM12 11v9M4 7h16v4H4zM12 7a3 3 0 1 1 3-3c0 2-3 3-3 3Zm0 0a3 3 0 1 0-3-3c0 2 3 3 3 3Z",
  home:"M4 11 12 4l8 7M6 10v10h12V10",
  library:"M6 3v18M10.5 3v18M15 3v18M19.5 5.5 16 20",
  pen:"M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1Z",
  user:"M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM4.5 20.5a7.5 7.5 0 0 1 15 0",
  headphones:"M4 15v-2a8 8 0 0 1 16 0v2M4 15h3v5H4zM17 15h3v5h-3z",
  settings:"M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  spark:"M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z",
  back:"M15 5l-7 7 7 7",
  dots:"M5 12h.01M12 12h.01M19 12h.01",
  clock:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.5 2",
  eye:"M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  x:"M6 6l12 12M18 6L6 18",
  play:"M8 5.5v13l11-6.5-11-6.5Z",
  pause:"M8 5v14M16 5v14",
  chevR:"M9 5l7 7-7 7",
  chevD:"M5 9l7 7 7-7",
  book:"M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15ZM4 18V5.5M20 18H6.5",
  gem:"M7 3h10l4 6-9 12L3 9l4-6ZM3 9h18M12 21L8.5 9 12 3l3.5 6L12 21",
  wallet:"M3 7a2 2 0 0 1 2-2h13v3M3 7v11a2 2 0 0 0 2 2h16v-9H5a2 2 0 0 1-2-2ZM16.5 15.5h.01",
  zap:"M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2Z",
};
function Icon({n,size=18,fill=false}:{n:string;size?:number;fill?:boolean}){
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={fill?"currentColor":"none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{flexShrink:0,verticalAlign:"-3px"}}><path d={ICON_PATHS[n]||ICON_PATHS.spark}/></svg>;
}


/* Dark-plum logo tile: open book + flame, as in the Muse version. */
function Logo({ size = 46 }: { size?: number }) {
  return (
    <span aria-hidden style={{ width: size, height: size, borderRadius: size * 0.26, background: "#2a1030", display: "inline-grid", placeItems: "center", flexShrink: 0 }}>
      <svg width={size * 0.72} height={size * 0.72} viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M12 3c.8 2.2-1.6 3.2-1.6 5a1.9 1.9 0 0 0 3.8 0c0-.7-.4-1.4-.8-2.1 1.8 1.1 2.9 2.7 2.9 4.8a4.3 4.3 0 1 1-8.6 0c0-3 2.2-4.4 4.3-7.7Z" fill="#f2a007" />
        <path d="M12 3c.8 2.2-1.6 3.2-1.6 5a1.9 1.9 0 0 0 3.8 0c0-.7-.4-1.4-.8-2.1 1.8 1.1 2.9 2.7 2.9 4.8a4.3 4.3 0 1 1-8.6 0c0-3 2.2-4.4 4.3-7.7Z" fill="#e8492f" opacity=".55" transform="translate(0 1.6) scale(.82) translate(2.6 0)" />
        <path d="M12 20.5c-1.8-1.5-4.2-2-7-1.7V11c2.8-.3 5.2.2 7 1.7 1.8-1.5 4.2-2 7-1.7v7.8c-2.8-.3-5.2.2-7 1.7Z" fill="#fff7e8" />
        <path d="M12 12.7v7.8" stroke="#0b6e4f" strokeWidth="1.4" />
        <path d="M6.8 13.4c1.4-.1 2.7.2 3.8.9M13.4 14.3c1.1-.7 2.4-1 3.8-.9" stroke="#0b6e4f" strokeWidth="1.1" strokeLinecap="round" />
      </svg>
    </span>
  );
}
const GENRE_COLOR: Record<string, string> = {
  Crime: "#8f1d22", Romance: "#e8492f", Campus: "#0e7c86", Drama: "#6d28a8",
  Revenge: "#b4232a", Gist: "#c77400", Family: "#0b6e4f", Thriller: "#3b2d8f", Comedy: "#c77400",
};
const genreColor = (g: string) => GENRE_COLOR[g] || "#e8492f";
const liveCount = (s: Story) => Array.from({ length: s.chapters }, (_, i) => i + 1).filter((n) => isLive(s, n)).length;
const latestLive = (s: Story) => Math.max(1, liveCount(s));
const followersOf = (s: Story) => CREATORS.find((c) => c[1] === s.handle)?.[3];

/* 10 preset avatars, each with its own mark + gradient (index = AVATARS order). */
const PRESET_ART: [string, string][] = [
  ["✎", "linear-gradient(135deg,#e8492f,#f2a007)"], ["▣", "linear-gradient(135deg,#f2a007,#0b6e4f)"],
  ["✦", "linear-gradient(135deg,#0b6e4f,#123c33)"], ["♛", "linear-gradient(135deg,#c2185b,#f2a007)"],
  ["⌕", "linear-gradient(135deg,#1d3557,#457b9d)"], ["❦", "linear-gradient(135deg,#7c3aed,#e8492f)"],
  ["♪", "linear-gradient(135deg,#111827,#e8492f)"], ["☾", "linear-gradient(135deg,#5b2333,#f2a007)"],
  ["✦", "linear-gradient(135deg,#0b6e4f,#f5c04e)"], ["✦", "linear-gradient(135deg,#e8492f,#7a1f2b)"],
];
function Avatar({ name, size = 40, preset }: { name: string; size?: number; preset?: number }) {
  const art = preset != null ? PRESET_ART[preset % PRESET_ART.length] : undefined;
  const cols = ["#e8492f", "#0b6e4f", "#f2a007", "#7c3aed", "#c2185b", "#1d3557"];
  const bg = name.includes("StorySpark") ? "#0b6e4f" : art ? art[1] : cols[name.length % cols.length];
  return (
    <span aria-hidden style={{ width: size, height: size, borderRadius: "50%", background: bg, color: "#fff", display: "inline-grid", placeItems: "center", fontWeight: 800, fontSize: size * 0.38, flexShrink: 0 }}>
      {art ? art[0] : name.trim()[0]?.toUpperCase() || "S"}
    </span>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="card" style={{ padding: 16, marginTop: 14 }}><h3 className="serif" style={{ marginTop: 0 }}>{title}</h3>{children}</section>;
}
function Row({ label, action }: { label: string; action: React.ReactNode }) {
  return <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "9px 0" }}><span>{label}</span>{action}</div>;
}
const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className="muted" style={{ textAlign: "center", padding: "22px 10px", margin: 0 }}>{children}</p>
);

export default function App() {
  const [view, setView] = useState<View>("home");
  const [tab, setTab] = useState("For you");
  const [genre, setGenre] = useState("All");
  const [cur, setCur] = useState<Story>(STORIES[0]);
  const [chap, setChap] = useState(1);
  const [dark, setDark] = useState(false);
  const [likes, setLikes] = useState<string[]>([]);
  const [saves, setSaves] = useState<string[]>([]);
  const [follows, setFollows] = useState<string[]>([]);
  const [coins, setCoins] = useState(1000);
  const [giftFor, setGiftFor] = useState<Story | null>(null);
  const [giftsSent, setGiftsSent] = useState<GiftSent[]>([]);
  const [toast, setToast] = useState("");
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [readChapters, setReadChapters] = useState<string[]>([]); // "slug:n"
  const [reactions, setReactions] = useState<Record<string, string>>({});
  const [readDays, setReadDays] = useState<string[]>([]); // yyyy-mm-dd, for streak
  const [banner, setBanner] = useState(0);
  const [bannerPaused, setBannerPaused] = useState(false);
  const [query, setQuery] = useState("");
  const [font, setFont] = useState(19);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceRate, setVoiceRate] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [pen, setPen] = useState("Temitope");
  const [preset, setPreset] = useState(9);
  const [profileTab, setProfileTab] = useState("Stories");
  const [menu, setMenu] = useState(false);
  const [cardMenu, setCardMenu] = useState<string | null>(null);
  const [google, setGoogle] = useState(false);
  const [moodOpen, setMoodOpen] = useState(true);
  const [storyMenu, setStoryMenu] = useState(false);
  const [myStories, setMyStories] = useState<MyStory[]>([]);
  const [scheduled, setScheduled] = useState<Scheduled[]>(DEFAULT_SCHEDULED);
  const [notif, setNotif] = useState<string[]>(DEFAULT_NOTIF);
  const [draft, setDraft] = useState<Draft>({ title: "", genre: "Romance", body: "", when: "" });
  const loaded = useRef(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---- load persisted state once (+ honour ?story=slug&chapter=n deep links) ---- */
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(LS) || "{}");
      if (Array.isArray(d.likes)) setLikes(d.likes);
      if (Array.isArray(d.saves)) setSaves(d.saves);
      if (Array.isArray(d.follows)) setFollows(d.follows);
      if (typeof d.coins === "number") setCoins(d.coins);
      if (typeof d.dark === "boolean") setDark(d.dark);
      if (d.pen) setPen(d.pen);
      if (typeof d.preset === "number") setPreset(d.preset);
      if (d.progress) setProgress(d.progress);
      if (d.comments) setComments(d.comments);
      if (Array.isArray(d.myStories)) setMyStories(d.myStories);
      if (Array.isArray(d.scheduled)) setScheduled(d.scheduled);
      if (Array.isArray(d.notif)) setNotif(d.notif);
      if (typeof d.font === "number") setFont(d.font);
      if (d.tab) setTab(d.tab);
      if (d.genre) setGenre(d.genre);
      if (d.profileTab) setProfileTab(d.profileTab);
      if (d.reactions) setReactions(d.reactions);
      if (Array.isArray(d.readChapters)) setReadChapters(d.readChapters);
      if (Array.isArray(d.readDays)) setReadDays(d.readDays);
      if (Array.isArray(d.giftsSent)) setGiftsSent(d.giftsSent);
      if (typeof d.voiceRate === "number") setVoiceRate(d.voiceRate);
      if (d.draft) setDraft(d.draft);
      const params = new URLSearchParams(location.search);
      const story = STORIES.find((s) => s.slug === params.get("story"));
      if (story) {
        setCur(story);
        const n = Number(params.get("chapter"));
        if (n >= 1 && n <= story.chapters && isLive(story, n)) { setChap(n); setView("read"); }
        else setView("story");
      }
    } catch { /* corrupted storage: start fresh */ }
    loaded.current = true;
  }, []);

  /* ---- persist ALL user state ---- */
  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(LS, JSON.stringify({
        likes, saves, follows, coins, dark, pen, preset, progress, comments, myStories,
        scheduled, notif, font, tab, genre, profileTab, reactions, readChapters, readDays,
        giftsSent, voiceRate, draft,
      }));
    } catch { /* storage full/blocked: app still works in-memory */ }
    document.documentElement.classList.toggle("dark", dark);
  }, [likes, saves, follows, coins, dark, pen, preset, progress, comments, myStories,
    scheduled, notif, font, tab, genre, profileTab, reactions, readChapters, readDays,
    giftsSent, voiceRate, draft]);

  useEffect(() => {
    if (bannerPaused) return;
    const i = setInterval(() => setBanner((b) => (b + 1) % 3), 4000);
    return () => clearInterval(i);
  }, [bannerPaused]);

  /* Esc closes sheets/menus; stop TTS when leaving the reader */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setGiftFor(null); setGoogle(false); setMenu(false); setCardMenu(null); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => { if (view !== "read" && "speechSynthesis" in window) { speechSynthesis.cancel(); setSpeaking(false); } }, [view]);

  const say = useCallback((m: string) => {
    setToast(m);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3200);
  }, []);

  /* Genre chips: only genres that actually have stories. */
  const genres = useMemo(() => ["All", ...Array.from(new Set(STORIES.map((s) => s.genre)))], []);
  const hashtags = useMemo(() => {
    const counts = new Map<string, number>();
    STORIES.forEach((s) => s.tags.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, []);
  const feed = STORIES.filter((s) =>
    (genre === "All" || s.genre === genre) && (tab === "For you" || follows.includes(s.handle)));
  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^#/, "");
    if (!q) return [...STORIES].sort((a, b) => b.reads - a.reads).slice(0, 8);
    return STORIES.filter((s) =>
      (s.title + " " + s.genre + " " + s.tags.join(" ") + " " + s.author + " " + s.handle)
        .toLowerCase().includes(q));
  }, [query]);

  /* Streak: consecutive read-days ending today (or yesterday, still alive). */
  const streak = useMemo(() => {
    const days = new Set(readDays);
    const day = (offset: number) => {
      const d = new Date(); d.setDate(d.getDate() - offset);
      return d.toISOString().slice(0, 10);
    };
    let n = 0, offset = days.has(day(0)) ? 0 : 1;
    while (days.has(day(offset))) { n++; offset++; }
    return n;
  }, [readDays]);

  const myCommentCount = Object.values(comments).flat().filter((c) => c.n === pen).length;
  const xp = readChapters.length * 20 + likes.length * 5 + saves.length * 5 + myCommentCount * 10 + giftsSent.length * 15 + streak * 10;
  const level = Math.min(10, 1 + Math.floor(xp / 120));
  const levelName = ["New Reader", "Chapter Chaser", "Story Chaser", "Serial Addict", "Gist Master", "Crime Solver", "Owambe Royalty", "Golden Pen", "StorySpark Legend", "Spark Flame"][level - 1];

  const go = (v: View) => { setView(v); setMenu(false); setCardMenu(null); window.scrollTo(0, 0); };
  const open = (s: Story) => { setCur(s); go("story"); };
  const read = (s: Story, n: number) => {
    setCur(s); setChap(n);
    setProgress((p) => ({ ...p, [s.slug]: Math.max(p[s.slug] || 0, n) }));
    setReadChapters((r) => (r.includes(`${s.slug}:${n}`) ? r : [...r, `${s.slug}:${n}`]));
    const today = new Date().toISOString().slice(0, 10);
    setReadDays((d) => (d.includes(today) ? d : [...d, today]));
    go("read");
  };
  const toggle = (arr: string[], set: (v: string[]) => void, v: string) =>
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const share = (s: Story) => {
    const url = `${location.origin}/?story=${s.slug}`;
    window.open("https://wa.me/?text=" + encodeURIComponent(`${s.title} — ${s.hook}\nRead on StorySpark: ${url}`), "_blank", "noopener");
  };

  /* WhatsApp Status card: true 1080×1920 PNG, cover art if available. */
  const statusCard = async (s: Story) => {
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
    const x = c.getContext("2d"); if (!x) return;
    const g = x.createLinearGradient(0, 0, 1080, 1920);
    g.addColorStop(0, s.hue[0]); g.addColorStop(0.55, s.hue[1]); g.addColorStop(1, s.hue[2]);
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
    const src = coverOf(s);
    if (src) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => { // cover-crop to fill
          const scale = Math.max(1080 / img.width, 1920 / img.height);
          x.drawImage(img, (1080 - img.width * scale) / 2, (1920 - img.height * scale) / 2, img.width * scale, img.height * scale);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = src;
      });
      const shade = x.createLinearGradient(0, 700, 0, 1920);
      shade.addColorStop(0, "rgba(10,6,16,0)"); shade.addColorStop(1, "rgba(10,6,16,.82)");
      x.fillStyle = shade; x.fillRect(0, 0, 1080, 1920);
    }
    x.fillStyle = "#fff"; x.textBaseline = "alphabetic";
    x.font = "800 54px 'Source Serif 4',Georgia"; x.fillText("✦ StorySpark", 70, 130);
    const wrap = (text: string, font: string, y: number, lineH: number) => {
      x.font = font; let line = "";
      for (const w of text.split(" ")) {
        if (x.measureText(line ? line + " " + w : w).width > 940 && line) { x.fillText(line, 70, y); y += lineH; line = w; }
        else line = line ? line + " " + w : w;
      }
      if (line) { x.fillText(line, 70, y); y += lineH; }
      return y;
    };
    let y = wrap(s.title, "800 96px 'Source Serif 4',Georgia", 1180, 112);
    x.font = "44px sans-serif"; x.fillText(`${s.genre} · ${s.author}`, 70, y + 30); y += 120;
    wrap(s.hook, "40px sans-serif", y, 56);
    x.font = "800 48px sans-serif"; x.fillText("Read on StorySpark", 70, 1790);
    const a = document.createElement("a");
    a.download = `${s.slug}-status.png`; a.href = c.toDataURL("image/png"); a.click();
    say("WhatsApp Status card downloaded (1080×1920)");
  };

  const speak = () => {
    if (!("speechSynthesis" in window)) { say("Voice reader is not supported on this device"); return; }
    if (speaking) { speechSynthesis.pause(); setSpeaking(false); return; }
    if (speechSynthesis.paused) { speechSynthesis.resume(); setSpeaking(true); return; }
    const u = new SpeechSynthesisUtterance(chapterText(cur, chap).join(" "));
    u.rate = voiceRate;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    speechSynthesis.cancel(); speechSynthesis.speak(u); setSpeaking(true);
    say("Voice reader playing — device voice");
  };

  /* Feed card matching the Muse version. */
  const Card = ({ s }: { s: Story }) => (
    <article className="card" style={{ padding: "16px 18px 14px", margin: "0 0 14px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7, color: "#0b6e4f", fontWeight: 600, fontSize: 14.5 }}>
        <Icon n="clock" size={18} /><span className="muted">Fresh on StorySpark</span>
        <span style={{ flex: 1 }} />
        <div style={{ position: "relative" }}>
          <button aria-label={`More actions for ${s.title}`} aria-expanded={cardMenu === s.slug}
            onClick={(e) => { e.stopPropagation(); setCardMenu(cardMenu === s.slug ? null : s.slug); }}
            style={{ background: "none", border: 0, padding: 4, color: "var(--muted)" }}><Icon n="dots" size={20} /></button>
          {cardMenu === s.slug && (
            <div className="card menu" role="menu" onClick={(e) => e.stopPropagation()}>
              <button onClick={() => { toggle(follows, setFollows, s.handle); setCardMenu(null); }}>{follows.includes(s.handle) ? "Unfollow writer" : "Follow writer"}</button>
              <button onClick={() => { toggle(saves, setSaves, s.slug); setCardMenu(null); }}>{saves.includes(s.slug) ? "Remove from Saved" : "Save for offline"}</button>
              <button onClick={() => { share(s); setCardMenu(null); }}>Share on WhatsApp</button>
              <button onClick={() => { statusCard(s); setCardMenu(null); }}>WhatsApp Status card</button>
              <button onClick={() => { setGiftFor(s); setCardMenu(null); }}>Gift writer</button>
              <button onClick={() => { setCardMenu(null); say("Thanks — our moderators will take a look"); }}>Report story</button>
            </div>
          )}
        </div>
      </div>
      <div style={{ display: "flex", gap: 11, alignItems: "center", marginTop: 10 }}>
        <Avatar name={s.author} size={46} />
        <b style={{ fontSize: 17.5, letterSpacing: "-.01em" }}>{s.author}</b>
        <span title="Creator level" style={{ width: 26, height: 26, borderRadius: "50%", background: "#fdeee9", color: "#e8492f", display: "inline-grid", placeItems: "center" }}><Icon n="spark" size={14} /></span>
        <span title="Writer" style={{ width: 26, height: 26, borderRadius: "50%", background: "#fdeee9", color: "#e8492f", display: "inline-grid", placeItems: "center" }}><Icon n="pen" size={13} /></span>
      </div>
      <p className="muted" style={{ margin: "10px 0 0", fontSize: 14.5, lineHeight: 1.5 }}>
        <b style={{ color: genreColor(s.genre) }}>{s.genre}</b> &nbsp;·&nbsp; Ongoing &nbsp;·&nbsp; just now &nbsp;·&nbsp; {liveCount(s)} chapters &nbsp;·&nbsp; <Icon n="eye" size={16} /> {s.reads.toLocaleString()} reads
      </p>
      {s.crime && (
        <p style={{ margin: "3px 0 0", color: "#0b6e4f", fontWeight: 700, fontSize: 15 }}>
          <Icon n="spark" size={15} /> New chapter today
        </p>
      )}
      {s.warning && (
        <p style={{ margin: "8px 0 0", color: "#e8930c", fontWeight: 600, fontSize: 15, lineHeight: 1.5 }}>
          Content note: {s.warning}
        </p>
      )}
      <div onClick={() => open(s)} style={{ cursor: "pointer" }} role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter") open(s); }} aria-label={`Open ${s.title}`}>
        <h3 className="serif" style={{ margin: "12px 0 6px", fontSize: 28, lineHeight: 1.16, fontWeight: 700 }}>{s.title}</h3>
        <p className="muted" style={{ margin: "0 0 14px", fontSize: 16.5, lineHeight: 1.45, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{s.hook}</p>
        <div style={{ position: "relative" }}>
          <Cover s={s} h={205} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "26px 14px 11px", borderRadius: "0 0 16px 16px", background: "linear-gradient(180deg,transparent,rgba(18,6,22,.78))", color: "#fff", display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 600 }}>
            <span style={{ flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              Chapter {latestLive(s)} · {chapterTitle(s, latestLive(s))}
            </span>
            <span style={{ background: "#e8492f", borderRadius: 999, padding: "4px 11px", fontSize: 12.5, fontWeight: 700 }}>Read</span>
          </div>
        </div>
      </div>
      <div className="no-scrollbar" style={{ display: "flex", gap: 7, marginTop: 13, overflowX: "auto" }}>
        {s.tags.map((t) => (
          <button key={t} className="tagpill" onClick={() => { setQuery("#" + t); go("search"); }}>#{t}</button>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 10, color: "var(--muted)", fontSize: 14, fontWeight: 600 }}>
        <button aria-pressed={likes.includes(s.slug)} aria-label="Like" onClick={() => toggle(likes, setLikes, s.slug)}
          style={{ background: "none", border: 0, padding: "6px 8px 6px 0", color: likes.includes(s.slug) ? "#e8492f" : "inherit", display: "inline-flex", gap: 5, alignItems: "center" }}>
          <Icon n="heart" size={19} fill={likes.includes(s.slug)} /> {s.likes + (likes.includes(s.slug) ? 1 : 0)}</button>
        <button aria-label="Comments" onClick={() => open(s)}
          style={{ background: "none", border: 0, padding: "6px 8px", color: "inherit", display: "inline-flex", gap: 5, alignItems: "center" }}>
          <Icon n="comment" size={18} /> {(comments[s.slug] || []).length}</button>
        <button aria-pressed={saves.includes(s.slug)} aria-label="Save" onClick={() => toggle(saves, setSaves, s.slug)}
          style={{ background: "none", border: 0, padding: "6px 8px", color: saves.includes(s.slug) ? "#f2a007" : "inherit", display: "inline-flex", gap: 5, alignItems: "center" }}>
          <Icon n="bookmark" size={18} fill={saves.includes(s.slug)} /> {saves.includes(s.slug) ? "Saved" : "Save"}</button>
        <button aria-label="Share on WhatsApp" onClick={() => share(s)}
          style={{ background: "none", border: 0, padding: "6px 8px", color: "inherit", display: "inline-flex", gap: 5, alignItems: "center" }}>
          <Icon n="share" size={18} /> Share</button>
        <span style={{ flex: 1 }} />
        <button aria-label="Gift writer" onClick={() => setGiftFor(s)}
          style={{ background: "#fdf3e0", border: "1px solid #f6dfae", color: "#9a6200", borderRadius: 999, padding: "6px 13px", fontWeight: 700, display: "inline-flex", gap: 5, alignItems: "center" }}>
          <Icon n="gift" size={16} /> Gift</button>
      </div>
    </article>
  );

  const tabsRow = (items: string[], value: string, set: (v: string) => void, large = false) => (
    <div className="no-scrollbar" style={{ display: "flex", gap: large ? 0 : 18, overflowX: "auto", borderBottom: large ? "none" : "1px solid var(--line)" }}>
      {items.map((t) => (
        <button key={t} onClick={() => set(t)} aria-pressed={value === t}
          style={{ flex: large ? 1 : undefined, background: "none", border: 0, padding: large ? "12px 2px 14px" : "10px 2px", fontSize: large ? 19 : 15, fontWeight: 700, color: value === t ? "var(--ink)" : "var(--muted)", whiteSpace: "nowrap", position: "relative" }}>
          {t}
          {large && value === t && <span aria-hidden style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", bottom: 4, width: 54, height: 4, borderRadius: 99, background: "#e8492f" }} />}
          {!large && value === t && <span aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: -1, height: 3, borderRadius: 99, background: "#e8492f" }} />}
        </button>
      ))}
    </div>
  );

  const MOODS: [string, string, string, string, string][] = [
    ["Love & butterflies", "heart", "#e8492f", "#fdf0ec", "Romance"],
    ["Campus gist", "book", "#0e7c86", "#e9f5f5", "Campus"],
    ["Suspense abeg", "zap", "#5b3df0", "#efeafd", "Crime"],
    ["Family drama", "home", "#0b6e4f", "#e8f4ee", "Family"],
    ["Sweet revenge", "flame", "#b4232a", "#fbecec", "Revenge"],
    ["Gist & laughter", "spark", "#c77400", "#fdf3e0", "Comedy"],
    ["Owambe wahala", "gem", "#a15c00", "#fdf3e0", "Gist"],
  ];
  const pickMood = (g: string) => {
    setGenre(g);
    const first = STORIES.find((x) => x.genre === g);
    if (first) read(first, 1);
  };
  const showChrome = view !== "story" && view !== "read" && view !== "profile";

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "0 16px 110px" }} onClick={() => { if (cardMenu) setCardMenu(null); }}>
      {showChrome && (<>
        <div className="ankara" aria-hidden style={{ margin: "0 -16px" }} />
        <header style={{ display: "flex", alignItems: "center", gap: 11, padding: "16px 0 8px", position: "sticky", top: 0, zIndex: 40, background: dark ? "rgba(23,16,33,.94)" : "rgba(250,247,252,.94)", backdropFilter: "blur(8px)" }}>
          <button onClick={() => go("home")} aria-label="StorySpark home" style={{ background: "none", border: 0, display: "flex", alignItems: "center", gap: 11, padding: 0 }}>
            <Logo size={48} />
            <b style={{ fontSize: 27, letterSpacing: "-.02em" }}>StorySpark</b>
          </button>
          <span style={{ flex: 1 }} />
          <button className="iconbtn" aria-label="Search" onClick={() => go("search")}><Icon n="search" size={21} /></button>
          <button className="iconbtn" aria-label={`Notifications${notif.length ? `, ${notif.length} unread` : ""}`} onClick={() => go("notifications")}>
            <Icon n="bell" size={21} />
            {notif.length > 0 && <span style={{ position: "absolute", top: -3, right: -3, background: "#e8492f", color: "#fff", borderRadius: 99, fontSize: 10, fontWeight: 700, padding: "1px 5px" }}>{notif.length}</span>}
          </button>
          <button className="iconbtn" aria-label="Profile" onClick={() => go("profile")}><Icon n="user" size={21} /></button>
        </header>
      </>)}

      {view === "home" && (<>
        {tabsRow(["For you", "Following"], tab, setTab, true)}
        {moodOpen && (
          <section className="card" style={{ padding: "16px 0 16px 18px", margin: "10px 0 16px", overflow: "hidden" }} aria-label="Pick a mood">
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start", paddingRight: 14 }}>
              <Logo size={42} />
              <p style={{ flex: 1, margin: "2px 0 0", fontSize: 17, lineHeight: 1.35 }}>
                <b className="serif" style={{ fontSize: 19 }}>Wetin you dey feel today?</b>{" "}
                <span className="muted">Pick a mood — straight inside Chapter 1.</span>
              </p>
              <button className="iconbtn" aria-label="Dismiss mood picker" onClick={() => setMoodOpen(false)}><Icon n="x" size={18} /></button>
            </div>
            <div className="no-scrollbar" style={{ display: "flex", gap: 10, overflowX: "auto", marginTop: 15, paddingRight: 14 }}>
              {MOODS.map(([label, icon, color, bg, g]) => (
                <button key={label} onClick={() => pickMood(g)}
                  style={{ display: "inline-flex", alignItems: "center", gap: 8, whiteSpace: "nowrap", border: `1.5px solid ${color}`, background: bg, color, borderRadius: 999, padding: "11px 18px", fontWeight: 700, fontSize: 16 }}>
                  <Icon n={icon} size={19} /> {label}
                </button>
              ))}
            </div>
          </section>
        )}
        {tab === "Following" && feed.length === 0 && (
          <div className="card" style={{ padding: 18, marginBottom: 14 }}>
            <b className="serif" style={{ fontSize: 19 }}>Your Following feed is quiet</b>
            <p className="muted">Follow a writer and their new chapters land here. Start with these:</p>
            {CREATORS.slice(0, 3).map((c) => (
              <div key={c[1]} style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
                <Avatar name={c[0]} />
                <div style={{ flex: 1 }}><b style={{ fontSize: 14.5 }}>{c[0]}</b><div className="muted" style={{ fontSize: 12.5 }}>{c[2]}</div></div>
                <button className="btn2" onClick={() => toggle(follows, setFollows, c[1])}>{follows.includes(c[1]) ? "Following" : "Follow"}</button>
              </div>
            ))}
          </div>
        )}
        {feed.map((s, idx) => (
          <div key={s.slug}>
            <Card s={s} />
            {idx === 0 && (<>
              {/* Slim streak banner: auto-slides, pauses on hover/touch */}
              <div className="card banner" onMouseEnter={() => setBannerPaused(true)} onMouseLeave={() => setBannerPaused(false)}
                style={{ margin: "2px 0 14px", padding: "10px 16px", display: "flex", gap: 11, alignItems: "center", borderRadius: 999 }}>
                <span className="flame" style={{ color: "#e8492f", lineHeight: 0 }} aria-hidden><Icon n="flame" size={21} fill /></span>
                <div style={{ flex: 1, fontSize: 13.5, lineHeight: 1.35 }}>
                  {banner === 0 && <><b>{streak > 0 ? `${streak}-day streak` : "Start your streak"}</b> · read one chapter today to {streak > 0 ? "keep it alive" : "light the flame"}</>}
                  {banner === 1 && <><b>New chapter today 7pm</b> · both crime serials drop daily</>}
                  {banner === 2 && <><b>Free Trial active</b> · every story unlocked, no card needed</>}
                </div>
                <span>{[0, 1, 2].map((i) => (
                  <button key={i} aria-label={`Banner ${i + 1}`} onClick={() => setBanner(i)}
                    style={{ display: "inline-block", width: 7, height: 7, borderRadius: 99, marginLeft: 4, padding: 0, border: 0, background: banner === i ? "#e8492f" : "#ddd0ea" }} />
                ))}</span>
              </div>
              {/* Featured stories status row */}
              <div className="no-scrollbar" style={{ display: "flex", gap: 14, overflowX: "auto", padding: "2px 2px 14px" }} aria-label="Featured stories">
                {[...STORIES].sort((a, b) => b.reads - a.reads).slice(0, 8).map((fs) => (
                  <button key={fs.slug} onClick={() => open(fs)} style={{ background: "none", border: 0, width: 68, flexShrink: 0, textAlign: "center", padding: 0 }}>
                    <span style={{ display: "grid", placeItems: "center", width: 62, height: 62, margin: "0 auto", borderRadius: "50%", padding: 3, background: "conic-gradient(#e8492f,#f2a007,#0b6e4f,#e8492f)" }}>
                      {coverOf(fs)
                        // eslint-disable-next-line @next/next/no-img-element
                        ? <img src={coverOf(fs)} alt="" loading="lazy" style={{ width: 56, height: 56, borderRadius: "50%", objectFit: "cover", display: "block", border: "2px solid #fff" }}
                            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                        : <span style={{ width: "100%", height: "100%", borderRadius: "50%", background: `linear-gradient(140deg,${fs.hue[0]},${fs.hue[1]})`, color: "#fff", display: "grid", placeItems: "center", fontFamily: "'Source Serif 4','Source Serif 4',Georgia", fontWeight: 800, fontSize: 22 }}>{fs.title[0]}</span>}
                    </span>
                    <span style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", fontSize: 10.5, fontWeight: 700, marginTop: 5, lineHeight: 1.15, minHeight: 24 }}>{fs.title}</span>
                    <span style={{ fontSize: 9.5, color: "#0b6e4f", fontWeight: 800 }}>{fs.crime ? "New ch. 7pm" : fs.genre}</span>
                  </button>
                ))}
              </div>
            </>)}
          </div>
        ))}
        {feed.length === 0 && tab === "For you" && <Empty>No {genre} stories yet — try another mood.</Empty>}
        {genre !== "All" && feed.length > 0 && (
          <p style={{ textAlign: "center" }}><button className="btn2" onClick={() => setGenre("All")}>Show all genres</button></p>
        )}
      </>)}

      {view === "search" && (
        <div className="anim">
          <button className="btn2" onClick={() => go("home")}>← Back</button>
          <h2 className="serif">Search StorySpark</h2>
          <div style={{ display: "flex", gap: 8 }}>
            <input className="field" placeholder="Stories, writers, #crime, #campus…" value={query}
              onChange={(e) => setQuery(e.target.value)} autoFocus aria-label="Search stories and writers" />
            {query && <button className="btn2" onClick={() => setQuery("")}>Clear</button>}
          </div>
          <h4>Top creators</h4>
          <div className="no-scrollbar" style={{ display: "flex", gap: 14, overflowX: "auto", paddingBottom: 4 }}>
            {CREATORS.map((c) => (
              <div key={c[1]} style={{ textAlign: "center", width: 84, flexShrink: 0 }}>
                <button onClick={() => setQuery(c[1])} style={{ background: "none", border: 0, padding: 0 }} aria-label={`Stories by ${c[0]}`}>
                  <Avatar name={c[0]} size={60} />
                </button>
                <div style={{ fontSize: 11, fontWeight: 700, marginTop: 4 }}>{c[0]}</div>
                <div className="muted" style={{ fontSize: 11 }}>{c[3].toLocaleString()} followers</div>
                <button className="chip" style={{ marginTop: 5, fontSize: 11, padding: "3px 10px" }}
                  onClick={() => toggle(follows, setFollows, c[1])}>{follows.includes(c[1]) ? "Following" : "Follow"}</button>
              </div>
            ))}
          </div>
          <h4>Trending hashtags</h4>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {hashtags.map(([t, n]) => (
              <button key={t} className={"chip" + (query.replace(/^#/, "") === t ? " on" : "")} onClick={() => setQuery("#" + t)}>#{t} · {n}</button>
            ))}
          </div>
          <h4>{query ? `Results (${searchResults.length})` : "Popular stories"}</h4>
          {searchResults.map((s) => <Card key={s.slug} s={s} />)}
          {searchResults.length === 0 && <Empty>Nothing matches “{query}” yet. Try a genre, a writer, or #crime.</Empty>}
        </div>
      )}

      {view === "story" && (
        <div className="anim" style={{ margin: "0 -16px" }}>
          <div style={{ position: "relative", minHeight: 360, display: "flex", flexDirection: "column", justifyContent: "flex-end", overflow: "hidden", background: `linear-gradient(150deg,${cur.hue[0]},${cur.hue[1]} 55%,${cur.hue[2]})` }}>
            {coverOf(cur) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={coverOf(cur)} alt={`${cur.title} cover`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 30%" }}
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            )}
            <div aria-hidden style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(18,6,22,.38),transparent 34%,rgba(18,6,22,.82) 88%)" }} />
            <div style={{ position: "absolute", top: 14, left: 16, right: 16, display: "flex", justifyContent: "space-between", zIndex: 2 }}>
              <button aria-label="Back" onClick={() => go("home")}
                style={{ width: 44, height: 44, borderRadius: "50%", border: 0, background: "rgba(20,10,26,.55)", color: "#fff", display: "grid", placeItems: "center", backdropFilter: "blur(4px)" }}>
                <Icon n="back" size={20} /></button>
              <div style={{ position: "relative" }}>
                <button aria-label="More actions" aria-expanded={storyMenu} onClick={() => setStoryMenu(!storyMenu)}
                  style={{ width: 44, height: 44, borderRadius: "50%", border: 0, background: "rgba(20,10,26,.55)", color: "#fff", display: "grid", placeItems: "center", backdropFilter: "blur(4px)" }}>
                  <Icon n="dots" size={20} /></button>
                {storyMenu && (
                  <div className="card menu" role="menu">
                    <button onClick={() => { share(cur); setStoryMenu(false); }}>Share on WhatsApp</button>
                    <button onClick={() => { statusCard(cur); setStoryMenu(false); }}>WhatsApp Status card</button>
                    <button onClick={() => { toggle(likes, setLikes, cur.slug); setStoryMenu(false); }}>{likes.includes(cur.slug) ? "Unlike" : "Like story"}</button>
                    <button onClick={() => { setStoryMenu(false); say("Thanks — our moderators will take a look"); }}>Report story</button>
                  </div>
                )}
              </div>
            </div>
            <div style={{ position: "relative", zIndex: 1, padding: "90px 18px 20px", color: "#fff" }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
                <span style={{ background: genreColor(cur.genre), color: "#fff", borderRadius: 999, padding: "5px 13px", fontSize: 13.5, fontWeight: 700 }}>{cur.genre}</span>
                <span style={{ background: "#fff", color: "#21152b", borderRadius: 999, padding: "5px 13px", fontSize: 13.5, fontWeight: 600 }}>Ongoing</span>
                {cur.author.includes("StorySpark") && (
                  <span style={{ border: "1px solid rgba(255,255,255,.75)", color: "#fff", borderRadius: 999, padding: "5px 13px", fontSize: 13.5, fontWeight: 600, display: "inline-flex", gap: 5, alignItems: "center" }}>
                    <Icon n="spark" size={13} /> StorySpark Original</span>
                )}
              </div>
              <h1 className="serif" style={{ margin: "0 0 8px", fontSize: 36, lineHeight: 1.12, fontWeight: 700 }}>{cur.title}</h1>
              <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5, color: "rgba(255,255,255,.92)" }}>{cur.hook}</p>
            </div>
          </div>

          <div style={{ padding: "18px 18px 0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <Avatar name={cur.author} size={46} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <b style={{ fontSize: 16.5 }}>{cur.author}</b>
                <div className="muted" style={{ fontSize: 13.5 }}>{followersOf(cur) ? `${followersOf(cur)!.toLocaleString()} followers` : cur.handle}</div>
              </div>
              <button aria-pressed={follows.includes(cur.handle)} onClick={() => toggle(follows, setFollows, cur.handle)}
                style={{ background: follows.includes(cur.handle) ? "#e8f4ee" : "#0b6e4f", color: follows.includes(cur.handle) ? "#0b6e4f" : "#fff", border: 0, borderRadius: 999, padding: "10px 18px", fontWeight: 700, fontSize: 15 }}>
                {follows.includes(cur.handle) ? "Following" : "+ Follow"}</button>
            </div>
            <p className="muted" style={{ fontSize: 15.5, lineHeight: 1.55, margin: "14px 0 0" }}>
              {cur.author.includes("StorySpark")
                ? "Short Nigerian serials from the StorySpark desk — romance, campus gist, family drama and revenge, served in three-minute chapters."
                : cur.desc}
            </p>
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 14 }}>
              {cur.tags.map((t) => (
                <button key={t} className="tagpill" onClick={() => { setQuery("#" + t); go("search"); }}>#{t}</button>
              ))}
            </div>
            {cur.warning && (
              <div style={{ border: "1.5px solid #f2a007", background: "#fffdf6", borderRadius: 16, padding: "14px 16px", marginTop: 16, fontSize: 15, lineHeight: 1.55 }}>
                <b>Content warning:</b> {cur.warning}
              </div>
            )}
            <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
              <button className="btn2" aria-pressed={saves.includes(cur.slug)} onClick={() => toggle(saves, setSaves, cur.slug)}
                style={{ padding: "11px 20px", fontSize: 15, fontWeight: 700 }}>
                <Icon n="bookmark" size={17} fill={saves.includes(cur.slug)} /> {saves.includes(cur.slug) ? "Saved" : "Save"}</button>
              <button onClick={() => setGiftFor(cur)}
                style={{ background: "#f2a007", color: "#21152b", border: 0, borderRadius: 999, padding: "11px 22px", fontSize: 15, fontWeight: 800, display: "inline-flex", gap: 7, alignItems: "center" }}>
                <Icon n="gift" size={17} /> Gift</button>
              <button onClick={() => read(cur, progress[cur.slug] || 1)}
                style={{ background: "#21152b", color: "#fff", border: 0, borderRadius: 999, padding: "11px 22px", fontSize: 15, fontWeight: 700, flex: 1, minWidth: 150 }}>
                {progress[cur.slug] ? `Continue Chapter ${progress[cur.slug]}` : "Start Chapter 1"}</button>
            </div>

            <h3 className="serif" style={{ fontSize: 21, margin: "24px 0 10px" }}>Chapters</h3>
            {Array.from({ length: cur.chapters }, (_, i) => i + 1).map((n) => {
              const live = isLive(cur, n);
              const done = readChapters.includes(`${cur.slug}:${n}`);
              return (
                <button key={n} disabled={!live} onClick={() => read(cur, n)} className="card"
                  style={{ display: "flex", width: "100%", textAlign: "left", padding: "13px 16px", marginBottom: 8, opacity: live ? 1 : 0.55, alignItems: "center", gap: 12, borderRadius: 16 }}>
                  <span style={{ width: 34, height: 34, borderRadius: "50%", background: done ? "#0b6e4f" : "#f4eef9", color: done ? "#fff" : "#5f5470", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 13.5, flexShrink: 0 }}>{done ? "✓" : n}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <b style={{ display: "block", fontSize: 15, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>Chapter {n}: {chapterTitle(cur, n)}</b>
                    <span className="muted" style={{ fontSize: 12.5 }}>{live ? `${cur.crime ? "Free Trial · " : ""}3 min read` : "Drops daily 7pm WAT"}{n === cur.chapters && cur.premiumFinale ? " · Premium finale (trial-open)" : ""}</span>
                  </span>
                  <span className="muted"><Icon n="chevR" size={17} /></span>
                </button>
              );
            })}
            <h3 className="serif" style={{ fontSize: 21, margin: "22px 0 12px" }}>More like this</h3>
            {STORIES.filter((x) => x.slug !== cur.slug && (x.genre === cur.genre || x.tags.some((t) => cur.tags.includes(t))))
              .slice(0, 3).map((x) => <Card key={x.slug} s={x} />)}
          </div>
        </div>
      )}

      {view === "read" && (() => {
        const paras = chapterText(cur, chap).slice(1);
        const words = paras.join(" ").split(/\s+/).filter(Boolean).length;
        const mins = Math.max(1, Math.round(words / 200));
        return (
        <div className="anim" style={{ margin: "0 -16px" }}>
          <div style={{ position: "sticky", top: 0, zIndex: 40, background: dark ? "rgba(23,16,33,.96)" : "rgba(250,247,252,.96)", backdropFilter: "blur(8px)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px 10px" }}>
              <button className="iconbtn" aria-label="Back to chapters" onClick={() => go("story")}><Icon n="back" size={19} /></button>
              <div style={{ flex: 1, minWidth: 0 }}>
                <b style={{ display: "block", fontSize: 16.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{cur.title}</b>
                <span className="muted" style={{ fontSize: 13.5 }}>Chapter {chap} of {cur.chapters} · {mins} min read</span>
              </div>
              <button className="iconbtn" aria-label="Share and more" onClick={() => share(cur)}><Icon n="dots" size={20} /></button>
              <span style={{ display: "inline-flex", border: "1px solid var(--line)", background: "var(--card)", borderRadius: 999, overflow: "hidden", flexShrink: 0 }}>
                <button aria-label="Smaller text" onClick={() => setFont(Math.max(15, font - 1))}
                  style={{ background: "none", border: 0, padding: "10px 13px", fontWeight: 700, fontSize: 14 }}>A−</button>
                <button aria-label="Larger text" onClick={() => setFont(Math.min(24, font + 1))}
                  style={{ background: "none", border: 0, borderLeft: "1px solid var(--line)", padding: "10px 13px", fontWeight: 700, fontSize: 15 }}>A+</button>
              </span>
            </div>
            <div aria-hidden style={{ height: 3, background: "#f0e4f2" }}>
              <div style={{ height: "100%", width: (chap / cur.chapters * 100) + "%", background: "#e8492f", transition: "width .3s ease" }} />
            </div>
          </div>

          <div style={{ padding: "18px 18px 0" }}>
            <div style={{ display: "flex", gap: 8 }}>
              <span style={{ background: genreColor(cur.genre), color: "#fff", borderRadius: 999, padding: "5px 14px", fontSize: 13.5, fontWeight: 700 }}>{cur.genre}</span>
              <span className="tagpill" style={{ padding: "5px 14px", fontSize: 13.5 }}>Ongoing</span>
            </div>
            <h1 className="serif" style={{ margin: "14px 0 16px", fontSize: 31, lineHeight: 1.18, fontWeight: 700 }}>
              Chapter {chap}: {chapterTitle(cur, chap)}
            </h1>
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <Avatar name={cur.author} size={44} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <b style={{ fontSize: 16 }}>{cur.author}</b>{" "}
                <span style={{ background: "#fdeee9", border: "1px solid #f6c9bb", color: "#c93a22", borderRadius: 999, padding: "3px 10px", fontSize: 12.5, fontWeight: 700, display: "inline-flex", gap: 4, alignItems: "center", verticalAlign: "middle" }}>
                  <Icon n="pen" size={11} /> {cur.author.includes("StorySpark") ? "Gist Griot" : levelName}</span>
                <div className="muted" style={{ fontSize: 13.5, marginTop: 2 }}>{cur.reads.toLocaleString()} reads · {words.toLocaleString()} words</div>
              </div>
              <button aria-pressed={follows.includes(cur.handle)} onClick={() => toggle(follows, setFollows, cur.handle)}
                style={{ background: follows.includes(cur.handle) ? "#e8f4ee" : "#0b6e4f", color: follows.includes(cur.handle) ? "#0b6e4f" : "#fff", border: 0, borderRadius: 999, padding: "10px 18px", fontWeight: 700, fontSize: 15 }}>
                {follows.includes(cur.handle) ? "Following" : "+ Follow"}</button>
            </div>
            <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginTop: 15 }}>
              {cur.tags.map((t) => (
                <button key={t} className="tagpill" onClick={() => { setQuery("#" + t); go("search"); }}>#{t}</button>
              ))}
            </div>

            {/* Listen card */}
            <div className="card" style={{ padding: "12px 16px", margin: "16px 0 6px", borderRadius: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
                <button aria-label={speaking ? "Pause voice reader" : "Play voice reader"} onClick={speak}
                  style={{ width: 48, height: 48, borderRadius: "50%", border: 0, background: "#e8492f", color: "#fff", display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <Icon n={speaking ? "pause" : "play"} size={20} fill={!speaking} /></button>
                <div style={{ flex: 1 }}>
                  <b style={{ fontSize: 16 }}><span style={{ color: "#e8492f" }}><Icon n="headphones" size={16} /></span> Listen</b>
                  <span className="muted" style={{ fontSize: 15 }}> · {paras.length} paragraphs</span>
                  <div className="muted" style={{ fontSize: 13.5 }}>Device voice · {voiceRate}×</div>
                </div>
                <button aria-label="Voice options" aria-expanded={voiceOpen} onClick={() => setVoiceOpen(!voiceOpen)}
                  style={{ background: "none", border: 0, padding: 6, color: "var(--muted)" }}><Icon n="chevD" size={20} /></button>
              </div>
              {voiceOpen && (
                <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  <button className="btn2" onClick={() => { speechSynthesis.cancel(); setSpeaking(false); }}>Stop</button>
                  {[0.85, 1, 1.25].map((r) => (
                    <button key={r} className={"chip" + (voiceRate === r ? " on" : "")} aria-pressed={voiceRate === r}
                      onClick={() => setVoiceRate(r)}>{r}×</button>
                  ))}
                  <span className="muted" style={{ fontSize: 13 }}>Change voice in Settings → Preferences</span>
                </div>
              )}
            </div>

            <div className="serif" style={{ fontSize: font, lineHeight: 1.78, fontStyle: "italic", fontWeight: 500, marginTop: 14 }}>
              {paras.map((para, i) => <p key={i} style={{ margin: "0 0 1.1em" }}>{para}</p>)}
            </div>

            <div className="card" style={{ padding: 16 }}>
              <b>Author question:</b> {authorQuestion(cur, chap)}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                {["Shocked", "Hooked", "I felt that", "Next chapter abeg"].map((r) => {
                  const key = `${cur.slug}:${chap}`;
                  return (
                    <button key={r} className={"chip" + (reactions[key] === r ? " on" : "")} aria-pressed={reactions[key] === r}
                      onClick={() => { setReactions({ ...reactions, [key]: r }); say("Reaction sent: " + r); }}>{r}</button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "flex", gap: 8, margin: "16px 0", flexWrap: "wrap", alignItems: "center" }}>
              <button className="chip" aria-pressed={saves.includes(cur.slug)} onClick={() => toggle(saves, setSaves, cur.slug)}>
                <Icon n="bookmark" size={14} fill={saves.includes(cur.slug)} /> {saves.includes(cur.slug) ? "Saved" : "Save"}</button>
              <button className="chip" onClick={() => statusCard(cur)}>Status card</button>
              {chap > 1 && <button className="btn2" onClick={() => read(cur, chap - 1)}>← Prev</button>}
              {chap >= cur.chapters
                ? <span className="muted" style={{ fontSize: 13.5 }}>You’re all caught up ✦</span>
                : !isLive(cur, chap + 1) && <span className="muted" style={{ fontSize: 13.5 }}>Next chapter drops tomorrow 7pm WAT</span>}
            </div>

            <h3 className="serif" style={{ fontSize: 20 }}>Comments ({(comments[cur.slug] || []).length})</h3>
            {(comments[cur.slug] || []).map((c, i) => (
              <div key={i} className="card" style={{ padding: 12, marginBottom: 8, borderRadius: 16 }}>
                <b style={{ fontSize: 14 }}>{c.n}</b>
                <p style={{ margin: "4px 0" }}>{c.t}</p>
                <span style={{ display: "flex", gap: 6 }}>
                  <button className="chip" aria-label="Like comment" onClick={() => {
                    const a = [...(comments[cur.slug] || [])]; a[i] = { ...a[i], l: a[i].l + 1 };
                    setComments({ ...comments, [cur.slug]: a });
                  }}><Icon n="heart" size={13} /> {c.l}</button>
                  {c.n === pen && (
                    <button className="chip" onClick={() => {
                      setComments({ ...comments, [cur.slug]: (comments[cur.slug] || []).filter((_, j) => j !== i) });
                      say("Comment deleted");
                    }}>Delete</button>
                  )}
                </span>
              </div>
            ))}
            {(comments[cur.slug] || []).length === 0 && <Empty>First to comment — no spoilers, abeg.</Empty>}
            <CommentBox onAdd={(t) => setComments({ ...comments, [cur.slug]: [...(comments[cur.slug] || []), { n: pen, t, l: 0 }] })} />
          </div>

          {/* Reader bottom action bar */}
          <div style={{ position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: 76, zIndex: 55, width: "min(94vw,648px)", display: "flex", gap: 9, alignItems: "center", padding: "0 2px" }}>
            <button aria-pressed={likes.includes(cur.slug)} aria-label="Like chapter" onClick={() => toggle(likes, setLikes, cur.slug)}
              style={{ background: "var(--card)", border: "1px solid var(--line)", borderRadius: 999, padding: "11px 16px", fontWeight: 700, display: "inline-flex", gap: 6, alignItems: "center", color: likes.includes(cur.slug) ? "#e8492f" : "inherit" }}>
              <Icon n="heart" size={18} fill={likes.includes(cur.slug)} /> {likes.includes(cur.slug) ? 1 : 0}</button>
            <button onClick={() => share(cur)}
              style={{ background: "#0b6e4f", color: "#fff", border: 0, borderRadius: 999, padding: "12px 18px", fontWeight: 700, display: "inline-flex", gap: 7, alignItems: "center", flex: 1, justifyContent: "center" }}>
              <Icon n="comment" size={17} /> WhatsApp</button>
            <button onClick={() => setGiftFor(cur)}
              style={{ background: "#f2a007", color: "#21152b", border: 0, borderRadius: 999, padding: "12px 18px", fontWeight: 800, display: "inline-flex", gap: 7, alignItems: "center" }}>
              <Icon n="gift" size={17} /> Gift</button>
            {chap < cur.chapters && isLive(cur, chap + 1) && (
              <button onClick={() => read(cur, chap + 1)}
                style={{ background: "#21152b", color: "#fff", border: 0, borderRadius: 999, padding: "12px 20px", fontWeight: 700, display: "inline-flex", gap: 5, alignItems: "center" }}>
                Next <Icon n="chevR" size={16} /></button>
            )}
          </div>
        </div>
        );
      })()}

      {view === "library" && (
        <div className="anim">
          <h2 className="serif">Library</h2>
          <h4>Continue reading</h4>
          {Object.keys(progress).length === 0 && <Empty>Nothing yet — open a story and it will wait for you here.</Empty>}
          {STORIES.filter((s) => progress[s.slug]).map((s) => (
            <div key={s.slug} className="card" style={{ padding: 14, marginBottom: 10, display: "flex", gap: 12, alignItems: "center" }}>
              <div style={{ flex: 1 }}>
                <b>{s.title}</b>
                <div className="muted" style={{ fontSize: 13 }}>Chapter {progress[s.slug]} of {s.chapters}</div>
                <div className="progress-track" style={{ marginTop: 8 }}>
                  <div className="progress-fill" style={{ width: (progress[s.slug] / s.chapters * 100) + "%" }} />
                </div>
              </div>
              <button className="btn" onClick={() => read(s, progress[s.slug])}>Continue</button>
            </div>
          ))}
          <h4>Saved · available offline on this device</h4>
          {STORIES.filter((s) => saves.includes(s.slug)).map((s) => <Card key={s.slug} s={s} />)}
          {saves.length === 0 && <Empty>No saved stories yet — tap Save on any story.</Empty>}
          <h4>Liked</h4>
          {STORIES.filter((s) => likes.includes(s.slug)).map((s) => <Card key={s.slug} s={s} />)}
          {likes.length === 0 && <Empty>Stories you like will gather here.</Empty>}
        </div>
      )}

      {view === "write" && (
        <Write pen={pen} draft={draft} setDraft={setDraft} scheduled={scheduled} setScheduled={setScheduled}
          myStories={myStories} setMyStories={setMyStories} say={say} />
      )}

      {view === "notifications" && (
        <div className="anim">
          <button className="btn2" onClick={() => go("home")}>← Back</button>
          <h2 className="serif">Notifications</h2>
          {notif.map((n, i) => <div key={i} className="card" style={{ padding: 14, marginBottom: 8 }}>{n}</div>)}
          {notif.length === 0 && <Empty>All caught up. New chapters drop daily at 7pm WAT.</Empty>}
          {notif.length > 0 && <button className="btn2" onClick={() => setNotif([])}>Mark all read</button>}
        </div>
      )}

      {view === "profile" && (
        <div className="anim" style={{ paddingTop: 18 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <h1 className="serif" style={{ margin: 0, fontSize: 31, fontWeight: 700 }}>Your profile</h1>
              <p className="muted" style={{ margin: "6px 0 0", fontSize: 15.5, lineHeight: 1.5, maxWidth: 330 }}>
                You are reading as a guest. The free trial unlocks everything — no card, no password.
              </p>
            </div>
            <div style={{ position: "relative" }}>
              <button className="iconbtn" aria-label="Profile menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon n="dots" size={20} /></button>
              {menu && (
                <div className="card menu" role="menu">
                  {([["Levels & badges", "levels"], ["Rankings", "rankings"], ["Creator Centre", "creator"],
                    ["Subscription", "subscription"], ["Settings", "settings"]] as [string, View][]).map(([l, v]) => (
                    <button key={v} onClick={() => go(v)}>{l}</button>
                  ))}
                </div>
              )}
            </div>
            <button className="iconbtn" aria-label="Settings" onClick={() => go("settings")}><Icon n="settings" size={20} /></button>
          </div>

          <section className="card" style={{ padding: "26px 22px 22px", marginTop: 18, textAlign: "center" }}>
            <span style={{ width: 62, height: 62, borderRadius: "50%", background: "#f4eef9", color: "#e8492f", display: "inline-grid", placeItems: "center" }}>
              <Icon n="user" size={30} /></span>
            <h2 className="serif" style={{ margin: "14px 0 8px", fontSize: 21 }}>Sign in for your profile</h2>
            <p className="muted" style={{ margin: "0 auto", fontSize: 15, lineHeight: 1.55, maxWidth: 460 }}>
              Your pen name, levels, badges, bookmarks and creator tools live here once you are signed in —
              continue with Google when it switches on at public launch. Reading, plans and how it works are open to everyone below.
            </p>
            <button onClick={() => setGoogle(true)}
              style={{ marginTop: 18, width: "100%", maxWidth: 460, background: "var(--card)", border: "1px solid var(--line)", borderRadius: 999, padding: "14px 20px", fontWeight: 700, fontSize: 16, display: "inline-flex", gap: 10, alignItems: "center", justifyContent: "center" }}>
              <span aria-hidden style={{ fontWeight: 800, fontSize: 19, background: "linear-gradient(90deg,#4285f4 25%,#ea4335 25% 50%,#fbbc05 50% 75%,#34a853 75%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>G</span>
              Continue with Google
            </button>
          </section>

          <section className="card" style={{ padding: "18px 20px 8px", marginTop: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
              <span style={{ color: "#f2a007", lineHeight: 0 }}><Icon n="gem" size={21} /></span>
              <b style={{ fontSize: 17.5, flex: 1 }}>Free Trial — everything unlocked</b>
              <span style={{ background: "#e8f4ee", border: "1px solid #bfe3d2", color: "#0b6e4f", borderRadius: 999, padding: "4px 12px", fontSize: 13, fontWeight: 700, display: "inline-flex", gap: 5, alignItems: "center" }}>
                <Icon n="spark" size={12} /> Free Trial</span>
            </div>
            <p className="muted" style={{ fontSize: 15, lineHeight: 1.55, margin: "10px 0 4px" }}>
              Every story and premium chapter is open right now. Plans and payouts switch on at public launch — reading stays free to start.
            </p>
            <button onClick={() => go("subscription")}
              style={{ display: "flex", width: "100%", alignItems: "center", gap: 13, background: "none", border: 0, borderTop: "1px solid var(--line)", padding: "14px 0", textAlign: "left" }}>
              <span style={{ width: 42, height: 42, borderRadius: "50%", background: "#fdeee9", color: "#e8492f", display: "grid", placeItems: "center", flexShrink: 0 }}><Icon n="wallet" size={19} /></span>
              <span style={{ flex: 1 }}>
                <b style={{ display: "block", fontSize: 15.5 }}>Subscription &amp; plans</b>
                <span className="muted" style={{ fontSize: 13.5 }}>Free Trial active · Premium ₦1,500/mo at launch</span>
              </span>
              <span className="muted"><Icon n="chevR" size={18} /></span>
            </button>
            <button onClick={() => go("creator")}
              style={{ display: "flex", width: "100%", alignItems: "center", gap: 13, background: "none", border: 0, borderTop: "1px solid var(--line)", padding: "14px 0", textAlign: "left" }}>
              <span style={{ width: 42, height: 42, borderRadius: "50%", background: "#fdeee9", color: "#e8492f", display: "grid", placeItems: "center", flexShrink: 0 }}><Icon n="pen" size={18} /></span>
              <span style={{ flex: 1 }}>
                <b style={{ display: "block", fontSize: 15.5 }}>Become a creator</b>
                <span className="muted" style={{ fontSize: 13.5 }}>Publish stories and earn from reader gifts</span>
              </span>
              <span className="muted"><Icon n="chevR" size={18} /></span>
            </button>
          </section>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 20, flexWrap: "nowrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 11, minWidth: 0 }}>
              <Avatar name={pen} size={48} preset={preset} />
              <div style={{ minWidth: 0 }}>
                <h2 className="serif" style={{ margin: 0, fontSize: 20, display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" }}>{pen}<span style={{ color: "#f2a007", fontSize: 12.5, fontFamily: "Outfit,sans-serif", fontWeight: 800 }}><Icon n="spark" size={12} fill /> Lv.{level}</span></h2>
                <span className="muted" style={{ fontSize: 13.5 }}>@{pen.toLowerCase().replace(/\s/g, "")} · {levelName}</span>
              </div>
            </div>
            <button onClick={() => go("subscription")} aria-label={`${coins} Spark Coins — view subscription`}
              style={{ background: "#fdf3e0", color: "#9a6200", border: "1px solid #f6dfae", borderRadius: 999, padding: "7px 12px", fontWeight: 800, fontSize: 12.5, whiteSpace: "nowrap", flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 5 }}>
              <Icon n="spark" size={13} fill /> {coins.toLocaleString()} coins</button>
          </div>
          <p className="muted" style={{ fontSize: 14 }}>
            {follows.length} following · {likes.length} liked · {saves.length} saved · {readChapters.length} chapters read
            {streak > 0 ? ` · ${streak}-day streak` : ""} · Free Trial active
          </p>
          {tabsRow(["Stories", "Liked", "Saved", "Reading", "About"], profileTab, setProfileTab)}
          <div style={{ marginTop: 14 }}>
            {profileTab === "Stories" && (myStories.length
              ? myStories.map((s, i) => (
                <div key={i} className="card" style={{ padding: 14, marginBottom: 8 }}>
                  <b>{s.title}</b><div className="muted">{s.genre} · published on this device</div>
                  {s.body && <p className="muted" style={{ fontSize: 14 }}>{s.body.slice(0, 160)}{s.body.length > 160 ? "…" : ""}</p>}
                </div>))
              : <Empty>No stories yet. Tap Write — your first chapter takes minutes.</Empty>)}
            {profileTab === "Liked" && (likes.length
              ? STORIES.filter((s) => likes.includes(s.slug)).map((s) => <Card key={s.slug} s={s} />)
              : <Empty>Nothing liked yet.</Empty>)}
            {profileTab === "Saved" && (saves.length
              ? STORIES.filter((s) => saves.includes(s.slug)).map((s) => <Card key={s.slug} s={s} />)
              : <Empty>Nothing saved yet.</Empty>)}
            {profileTab === "Reading" && (Object.keys(progress).length
              ? STORIES.filter((s) => progress[s.slug]).map((s) => <Card key={s.slug} s={s} />)
              : <Empty>Start a story and it will show here.</Empty>)}
            {profileTab === "About" && (
              <div className="card" style={{ padding: 16 }}>
                <p>Short Nigerian/African serial stories — romance, campus, drama, revenge, family, gist and crime. Chapters under 1,000 words, made for one-thumb reading and WhatsApp sharing.</p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="btn2" onClick={() => go("levels")}>Levels & badges</button>
                  <button className="btn2" onClick={() => go("rankings")}>Rankings</button>
                  <button className="btn2" onClick={() => go("creator")}>Creator Centre</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {view === "settings" && (
        <div className="anim">
          <button className="btn2" onClick={() => go("profile")}>← Profile</button>
          <h2 className="serif">Settings</h2>
          <Section title="Account">
            <label>Pen name<input className="field" value={pen} onChange={(e) => setPen(e.target.value)} style={{ marginTop: 6 }} /></label>
            <p className="muted" style={{ fontSize: 14 }}>Public web account</p>
            <button className="btn2" onClick={() => setGoogle(true)} style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <b style={{ color: "#4285f4" }}>G</b> Continue with Google</button>
            <h4>Preset avatars</h4>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5,minmax(0,1fr))", gap: 10 }}>
              {AVATARS.map((a, i) => (
                <button key={a} onClick={() => setPreset(i)} aria-pressed={preset === i} aria-label={`Avatar: ${a}`}
                  style={{ background: "none", border: preset === i ? "2px solid #e8492f" : "2px solid transparent", borderRadius: 16, padding: 6 }}>
                  <Avatar name={a} size={42} preset={i} />
                  <div style={{ fontSize: 10, marginTop: 4 }}>{a}</div>
                </button>
              ))}
            </div>
          </Section>
          <Section title="Preferences">
            <Row label="Dark mode" action={<button className="chip" aria-pressed={dark} onClick={() => setDark(!dark)}>{dark ? "On" : "Off"}</button>} />
            <Row label={`Reading text size (${font}px)`} action={<span>
              <button className="chip" aria-label="Smaller text" onClick={() => setFont(Math.max(15, font - 1))}>A−</button>{" "}
              <button className="chip" aria-label="Larger text" onClick={() => setFont(Math.min(24, font + 1))}>A+</button></span>} />
            <Row label="Voice Reader speed" action={<span style={{ display: "flex", gap: 6 }}>
              {[0.85, 1, 1.25].map((r) => (
                <button key={r} className={"chip" + (voiceRate === r ? " on" : "")} aria-pressed={voiceRate === r}
                  onClick={() => setVoiceRate(r)}>{r}×</button>
              ))}</span>} />
            <Row label="System notifications" action={<button className="chip" onClick={async () => {
              if ("Notification" in window) {
                const p = await Notification.requestPermission();
                say(p === "granted" ? "Notifications enabled" : "Notifications not enabled");
              } else say("Not supported on this device");
            }}>Enable</button>} />
          </Section>
          <Section title="Subscription & billing">
            <Row label="Free Trial — stories unlocked" action={<button className="chip" onClick={() => go("subscription")}>View plans</button>} />
            <Row label="Spark Coins" action={<b>✦ {coins.toLocaleString()}</b>} />
          </Section>
          <Section title="Creator">
            <Row label="Creator Centre" action={<button className="chip" onClick={() => go("creator")}>Open</button>} />
            <Row label="Levels & badges" action={<button className="chip" onClick={() => go("levels")}>Open</button>} />
            <Row label="Rankings" action={<button className="chip" onClick={() => go("rankings")}>Open</button>} />
          </Section>
          <Section title="Help & legal">
            <p className="muted" style={{ fontSize: 14 }}>How it works · Terms · Creator Terms · Privacy · About StorySpark. Crime serials are fictionalised with content warnings.</p>
          </Section>
        </div>
      )}

      {view === "subscription" && (
        <div className="anim">
          <button className="btn2" onClick={() => go("profile")}>← Back</button>
          <h2 className="serif">Subscription</h2>
          <div className="card" style={{ padding: 18, background: "linear-gradient(120deg,rgba(11,110,79,.15),rgba(242,160,7,.18))" }}>
            <b>Free Trial active</b>
            <p className="muted">Every story and premium finale is unlocked during trial. No card, no fake checkout. Balance: <Icon n="spark" size={13} fill /> {coins.toLocaleString()} coins.</p>
          </div>
          {([["Reader Premium", "₦1,500/mo", "Locked finales, offline chapters, early drops"],
            ["Creator Pro", "₦3,000/mo", "Analytics, scheduled drops, gift earnings"]] as const).map((p) => (
            <div key={p[0]} className="card" style={{ padding: 16, marginTop: 12 }}>
              <b>{p[0]}</b> · {p[1]}<p className="muted">{p[2]}</p>
              <button className="btn2" onClick={() => say("Payments switch on at public launch")}>Launching soon</button>
            </div>
          ))}
        </div>
      )}

      {view === "creator" && (
        <div className="anim">
          <button className="btn2" onClick={() => go("profile")}>← Back</button>
          <h2 className="serif">Creator Centre</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
            {([["My stories", String(myStories.length)],
              ["Scheduled", String(scheduled.length)],
              ["Gifts sent", "✦ " + giftsSent.reduce((a, g) => a + g.coins, 0).toLocaleString()]] as const).map((x) => (
              <div key={x[0]} className="card" style={{ padding: 14, textAlign: "center" }}>
                <b style={{ fontSize: 19 }}>{x[1]}</b><div className="muted" style={{ fontSize: 12 }}>{x[0]}</div>
              </div>
            ))}
          </div>
          <Section title="Earnings model">
            <p className="muted">Creators keep 70% of gift/subscription revenue at launch. Gift coins redeem as airtime at ₦1 per coin, ₦1,000/day cap, once switched on with secure provider keys. No real money moves yet — figures above are your activity on this device.</p>
            <button className="btn" onClick={() => go("write")}>Write a chapter</button>
          </Section>
          {giftsSent.length > 0 && (
            <Section title="Gifts you’ve sent">
              {giftsSent.slice(0, 8).map((g, i) => (
                <Row key={i} label={`${g.gift} → ${g.to}`} action={<b>✦ {g.coins}</b>} />
              ))}
            </Section>
          )}
        </div>
      )}

      {view === "levels" && (
        <div className="anim">
          <button className="btn2" onClick={() => go("profile")}>← Back</button>
          <h2 className="serif">Levels & badges</h2>
          <div className="card" style={{ padding: 16 }}>
            <b>Reader Level {level} · {levelName}</b>
            <div className="progress-track" style={{ height: 8, margin: "10px 0" }}>
              <div className="progress-fill" style={{ width: Math.min(100, (xp % 120) / 120 * 100) + "%" }} />
            </div>
            <span className="muted">{xp} XP · {streak > 0 ? `${streak}-day streak · ` : ""}{readChapters.length} chapters read · {myCommentCount} comments</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginTop: 12 }}>
            {([["First Chapter", "✦", readChapters.length >= 1], ["Night Owl", "☾", readChapters.length >= 5],
              ["Crime Solver", "⌕", readChapters.some((r) => r.includes("room-9") || r.includes("lesson"))],
              ["Gift Giver", "✦", giftsSent.length >= 1], ["Streak Star", "✦", streak >= 3],
              ["Comment Queen", "✦", myCommentCount >= 3], ["Campus Insider", "✦", likes.length >= 3],
              ["Owambe Royalty", "♛", saves.length >= 3], ["Golden Pen", "✎", myStories.length >= 1]] as const).map(([b, icon, unlocked]) => (
              <div key={b} className="card" style={{ padding: 14, textAlign: "center", opacity: unlocked ? 1 : 0.45 }}>
                <div style={{ fontSize: 24 }} aria-hidden>{icon}</div>
                <b style={{ fontSize: 12 }}>{b}</b>
                <div className="muted" style={{ fontSize: 11 }}>{unlocked ? "Unlocked" : "Locked"}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === "rankings" && (
        <div className="anim">
          <button className="btn2" onClick={() => go("profile")}>← Back</button>
          <h2 className="serif">Rankings</h2>
          <h4>Top creators</h4>
          {CREATORS.map((c, i) => (
            <div key={c[1]} className="card" style={{ padding: 12, marginBottom: 8, display: "flex", gap: 10, alignItems: "center" }}>
              <b>{i + 1}</b><Avatar name={c[0]} />
              <div style={{ flex: 1 }}><b>{c[0]}</b><div className="muted" style={{ fontSize: 12 }}>{c[2]}</div></div>
              <span className="muted" style={{ fontSize: 13 }}>{c[3].toLocaleString()}</span>
              <button className="chip" onClick={() => toggle(follows, setFollows, c[1])}>{follows.includes(c[1]) ? "Following" : "Follow"}</button>
            </div>
          ))}
          <h4>Top readers</h4>
          {([...([["Blessing A.", 1240], ["Emeka R.", 980], ["Zainab K.", 875]] as [string, number][]), [pen + " (you)", xp] as [string, number]]
            .sort((a, b) => b[1] - a[1])).map((r, i) => (
            <div key={r[0]} className="card" style={{ padding: 12, marginBottom: 8, display: "flex", gap: 10, alignItems: "center" }}>
              <b>{i + 1}</b><Avatar name={r[0]} preset={r[0].includes("(you)") ? preset : undefined} />
              <b style={{ flex: 1 }}>{r[0]}</b><span className="muted">{r[1]} XP</span>
            </div>
          ))}
        </div>
      )}

      {/* Bottom nav: Home / Library / Write / Profile — no FAB, Write is the single entry */}
      <nav aria-label="Main" style={{ position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: 0, zIndex: 60, background: dark ? "#211a30" : "#fff", borderTop: "1px solid var(--line)", display: "flex", width: "min(100vw,680px)", justifyContent: "space-around", paddingBottom: "env(safe-area-inset-bottom)" }}>
        {([["home", "home", "Home"], ["library", "library", "Library"], ["write", "pen", "Write"], ["profile", "user", "Profile"]] as const).map(([v, ic, l]) => (
          <button key={v} onClick={() => go(v)} aria-current={view === v ? "page" : undefined}
            style={{ background: "none", border: 0, padding: "9px 10px 8px", color: view === v ? "#e8492f" : "var(--muted)", fontWeight: view === v ? 700 : 600, fontSize: 12.5, flex: 1 }}>
            <div aria-hidden style={{ lineHeight: 0, marginBottom: 3 }}><Icon n={ic} size={23} /></div>{l}
          </button>
        ))}
      </nav>

      {/* Gift bottom sheet (mobile) / centred modal (desktop) */}
      {giftFor && (
        <div className="sheet" onClick={() => setGiftFor(null)} role="dialog" aria-modal="true" aria-label={`Gift ${giftFor.author}`}>
          <div onClick={(e) => e.stopPropagation()}>
            <h3 className="serif" style={{ marginTop: 0 }}>Gift {giftFor.author}</h3>
            <p className="muted">Balance <Icon n="spark" size={13} fill /> {coins.toLocaleString()} coins · free-trial coins, top-up launching later</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
              {GIFTS.map((g) => (
                <button key={g[0]} className="card" disabled={coins < g[1]} style={{ padding: 12, opacity: coins < g[1] ? 0.45 : 1 }}
                  onClick={() => {
                    setCoins(coins - g[1]);
                    setGiftsSent([{ gift: g[0], to: giftFor.author, coins: g[1] }, ...giftsSent]);
                    say(`${g[0]} sent to ${giftFor.author}`);
                    setGiftFor(null);
                  }}>
                  <div style={{ fontSize: 24 }} aria-hidden>{g[2]}</div>
                  <b style={{ fontSize: 12 }}>{g[0]}</b>
                  <div className="muted" style={{ fontSize: 12 }}>✦ {g[1]}</div>
                </button>
              ))}
            </div>
            <button className="btn2" style={{ marginTop: 14 }} onClick={() => setGiftFor(null)}>Close</button>
          </div>
        </div>
      )}

      {/* Honest Google placeholder — no fake login */}
      {google && (
        <div className="sheet" onClick={() => setGoogle(false)} role="dialog" aria-modal="true" aria-label="Continue with Google">
          <div onClick={(e) => e.stopPropagation()}>
            <h3 className="serif" style={{ marginTop: 0 }}>Continue with Google</h3>
            <p className="muted">Google sign-in switches on with the public backend. Your pen name, library, coins and stories on this device stay saved locally meanwhile. StorySpark never collects your Google password.</p>
            <button className="btn" onClick={() => setGoogle(false)}>Got it</button>
          </div>
        </div>
      )}

      {toast && (
        <div role="status" aria-live="polite" style={{ position: "fixed", bottom: 92, left: "50%", transform: "translateX(-50%)", background: "#21152b", color: "#fff", padding: "11px 18px", borderRadius: 999, zIndex: 90, fontSize: 14, maxWidth: "92vw", textAlign: "center" }}>{toast}</div>
      )}
    </div>
  );
}

function CommentBox({ onAdd }: { onAdd: (t: string) => void }) {
  const [t, setT] = useState("");
  const post = () => { if (t.trim()) { onAdd(t.trim()); setT(""); } };
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <input className="field" placeholder="Add a comment…" value={t} aria-label="Add a comment"
        onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") post(); }} />
      <button className="btn" onClick={post}>Post</button>
    </div>
  );
}

function Write({ pen, draft, setDraft, scheduled, setScheduled, myStories, setMyStories, say }: {
  pen: string; draft: Draft; setDraft: (d: Draft) => void;
  scheduled: Scheduled[]; setScheduled: (s: Scheduled[]) => void;
  myStories: MyStory[]; setMyStories: (s: MyStory[]) => void; say: (m: string) => void;
}) {
  const [rowMenu, setRowMenu] = useState<number | null>(null);
  const words = draft.body.trim() ? draft.body.trim().split(/\s+/).length : 0;
  const set = (patch: Partial<Draft>) => setDraft({ ...draft, ...patch });
  const publish = () => {
    if (!draft.title.trim()) { say("Give your story a title first"); return; }
    if (words > 1000) { say("Chapters stay under 1,000 words — trim a little"); return; }
    if (draft.when) {
      setScheduled([{ t: draft.title.trim() + " — Chapter 1", when: new Date(draft.when).toLocaleString() }, ...scheduled]);
      say("Chapter scheduled");
    } else {
      setMyStories([{ title: draft.title.trim(), genre: draft.genre, body: draft.body, author: pen }, ...myStories]);
      say("Published on this device — public publishing at backend launch");
    }
    setDraft({ title: "", genre: draft.genre, body: "", when: "" });
  };
  return (
    <div className="anim">
      <h2 className="serif">Write</h2>
      <div className="card" style={{ padding: 16 }}>
        <b>Post in 3 steps</b>
        <p className="muted">1. Title & genre · 2. Chapter (under 1,000 words) · 3. Publish now or schedule</p>
        <input className="field" placeholder="Story title" value={draft.title} aria-label="Story title"
          onChange={(e) => set({ title: e.target.value })} />
        <div style={{ height: 10 }} />
        <select className="field" value={draft.genre} aria-label="Genre" onChange={(e) => set({ genre: e.target.value })}>
          {["Romance", "Campus", "Drama", "Revenge", "Family", "Gist", "Thriller", "Crime", "Comedy", "Mystery"].map((g) => <option key={g}>{g}</option>)}
        </select>
        <div style={{ height: 10 }} />
        <textarea className="field" rows={8} placeholder="Chapter 1…" value={draft.body} aria-label="Chapter text"
          onChange={(e) => set({ body: e.target.value })} />
        <p className="muted" style={{ fontSize: 13, color: words > 1000 ? "#e8492f" : undefined }}>
          {words} / 1,000 words · draft autosaved on this device
        </p>
        <label style={{ fontSize: 14 }}>Schedule (optional)
          <input className="field" type="datetime-local" value={draft.when} style={{ marginTop: 6 }}
            onChange={(e) => set({ when: e.target.value })} />
        </label>
        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          <button className="btn" onClick={publish}>{draft.when ? "Schedule chapter" : "Publish chapter"}</button>
          {(draft.title || draft.body) && (
            <button className="btn2" onClick={() => { setDraft({ title: "", genre: draft.genre, body: "", when: "" }); say("Draft cleared"); }}>Clear draft</button>
          )}
        </div>
      </div>

      <h3 className="serif">Scheduled ({scheduled.length})</h3>
      {scheduled.length === 0 && <Empty>Nothing scheduled. Pick a time above and your chapter drops itself.</Empty>}
      {scheduled.map((s, i) => (
        <div key={i} className="card" style={{ padding: "11px 14px", marginBottom: 8, display: "flex", gap: 10, alignItems: "center" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ fontSize: 14 }}>{s.t}</b>
            <div className="muted" style={{ fontSize: 12 }}>{s.when}</div>
          </div>
          <div style={{ position: "relative" }}>
            <button className="chip" aria-label={`Actions for ${s.t}`} aria-expanded={rowMenu === i}
              onClick={(e) => { e.stopPropagation(); setRowMenu(rowMenu === i ? null : i); }}>⋯</button>
            {rowMenu === i && (
              <div className="card menu" role="menu" onClick={(e) => e.stopPropagation()}>
                <button onClick={() => { setScheduled(scheduled.filter((_, j) => j !== i)); setRowMenu(null); say("Published now (on this device)"); }}>Publish now</button>
                <button onClick={() => {
                  setDraft({ title: s.t.replace(/ — Chapter 1$/, ""), genre: draft.genre, body: draft.body, when: "" });
                  setScheduled(scheduled.filter((_, j) => j !== i)); setRowMenu(null);
                  say("Moved back to your draft to edit");
                }}>Edit</button>
                <button onClick={() => { setScheduled(scheduled.filter((_, j) => j !== i)); setRowMenu(null); say("Schedule cancelled"); }}>Cancel schedule</button>
              </div>
            )}
          </div>
        </div>
      ))}

      {myStories.length > 0 && (<>
        <h3 className="serif">Published on this device ({myStories.length})</h3>
        {myStories.map((s, i) => (
          <div key={i} className="card" style={{ padding: "11px 14px", marginBottom: 8, display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ flex: 1 }}><b style={{ fontSize: 14 }}>{s.title}</b>
              <div className="muted" style={{ fontSize: 12 }}>{s.genre} · by {s.author}</div></div>
            <button className="chip" onClick={() => { setMyStories(myStories.filter((_, j) => j !== i)); say("Story removed from this device"); }}>Delete</button>
          </div>
        ))}
      </>)}
    </div>
  );
}
