"use client";
import Link from "next/link";
import { useState } from "react";
import type { Story } from "@/lib/data";
import GiftSheet from "./GiftSheet";

export default function StoryCard({ story }: { story: Story }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [gifting, setGifting] = useState(false);
  const latest = story.chapters[story.chapters.length - 1];
  const shareText = encodeURIComponent(
    `${story.title} — ${story.hook}\nRead chapter ${latest.n} on StorySpark`
  );

  return (
    <article className="border-b border-black/5 px-4 py-4 dark:border-white/10">
      <div className="flex items-center gap-2 text-sm">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-leaf font-bold text-white">S</span>
        <span className="font-bold">{story.author}</span>
        <span aria-label="Creator level" title="Chapter Chief" className="text-coral">✦</span>
      </div>
      <p className="mt-1 text-[11px] opacity-60">
        <span className="font-bold text-coral">{story.genre}</span> · {story.status} ·{" "}
        {story.chapters.length} chapters · {story.reads} reads
      </p>
      <Link href={`/story/${story.slug}`}>
        <h2 className="mt-1 font-serif text-xl font-bold leading-snug">{story.title}</h2>
        <p className="mt-0.5 text-sm opacity-75">{story.hook}</p>
        <div className={`mt-3 grid h-40 place-items-end rounded-2xl bg-gradient-to-br ${story.hue} p-3`}>
          <span className="rounded-full bg-black/45 px-3 py-1 text-xs font-semibold text-white">
            Chapter {latest.n} · {latest.title} →
          </span>
        </div>
      </Link>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {story.tags.map((t) => (
          <Link key={t} href={`/search?q=${encodeURIComponent("#" + t)}`} className="rounded-full bg-black/5 px-2.5 py-1 text-xs dark:bg-white/10">
            #{t}
          </Link>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-sm">
        <button onClick={() => setLiked(!liked)} aria-label="Like" className={liked ? "text-coral" : ""}>
          {liked ? "♥" : "♡"} {story.likes + (liked ? 1 : 0)}
        </button>
        <Link href={`/read/${story.slug}/${latest.n}#comments`}>💬 {story.comments}</Link>
        <button onClick={() => setGifting(true)} aria-label="Tip creator with a gift">🎁 Gift</button>
        <a href={`https://wa.me/?text=${shareText}`} target="_blank" rel="noreferrer">Share</a>
        <button onClick={() => setSaved(!saved)} aria-label="Save" className={saved ? "text-marigold" : ""}>
          {saved ? "🔖" : "♡"} Save
        </button>
      </div>
      {gifting && <GiftSheet story={story} onClose={() => setGifting(false)} />}
    </article>
  );
}
