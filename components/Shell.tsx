"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/", label: "Home", icon: "⌂" },
  { href: "/library", label: "Library", icon: "▤" },
  { href: "/write", label: "Write", icon: "✎" },
  { href: "/profile", label: "Profile", icon: "◉" },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const saved = localStorage.getItem("storyspark-theme");
    if (saved === "dark") setDark(true);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("storyspark-theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <div className="mx-auto min-h-dvh max-w-xl bg-paper text-ink dark:bg-[#171021] dark:text-[#f4ead9]">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-black/5 bg-paper/95 px-4 py-3 backdrop-blur dark:border-white/10 dark:bg-[#171021]/95">
        <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight">
          <span aria-hidden className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-lg text-marigold">✦</span>
          StorySpark
        </Link>
        <div className="flex items-center gap-1 text-lg">
          <Link href="/search" aria-label="Search" className="rounded-full p-2">⌕</Link>
          <Link href="/notifications" aria-label="Notifications" className="rounded-full p-2">🔔</Link>
          <button aria-label="Toggle dark mode" onClick={() => setDark(!dark)} className="rounded-full p-2">
            {dark ? "☀" : "☾"}
          </button>
        </div>
      </header>

      <main className="pb-28">{children}</main>

      <Link
        href="/write"
        aria-label="Post a story"
        className="fixed bottom-24 right-[max(1rem,calc(50%-17rem))] z-40 rounded-full bg-coral px-5 py-3 font-bold text-white"
      >
        ＋ Post
      </Link>

      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto grid max-w-xl grid-cols-4 border-t border-black/5 bg-paper dark:border-white/10 dark:bg-[#171021]">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={`flex flex-col items-center gap-0.5 py-2.5 text-xs font-semibold ${path === n.href ? "text-coral" : "opacity-60"}`}
          >
            <span className="text-lg leading-none">{n.icon}</span>
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
