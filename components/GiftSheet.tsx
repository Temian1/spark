"use client";
import { useState } from "react";
import type { Story } from "@/lib/data";

const GIFTS = [
  { name: "Small Chops", coins: 10, icon: "🍢" },
  { name: "Jollof Plate", coins: 25, icon: "🍛" },
  { name: "Danfo Ride", coins: 50, icon: "🚐" },
  { name: "Aso-Ebi", coins: 100, icon: "👗" },
  { name: "Golden Pen", coins: 250, icon: "🖊" },
  { name: "Crown", coins: 500, icon: "👑" },
];

export default function GiftSheet({ story, onClose }: { story: Story; onClose: () => void }) {
  const [gift, setGift] = useState(GIFTS[1]);
  const [qty, setQty] = useState(1);
  const [sent, setSent] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/50 sm:items-center sm:justify-center" onClick={onClose}>
      <div
        className="w-full rounded-t-3xl bg-paper p-5 dark:bg-[#221733] sm:max-w-md sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-black/15 dark:bg-white/20" />
        <h3 className="font-serif text-lg font-bold">Tip {story.author}</h3>
        <p className="text-sm opacity-70">For “{story.title}” · Spark Coins balance: 1,000 (free trial)</p>
        {sent ? (
          <p className="py-8 text-center text-lg">🎉 {gift.icon} × {qty} sent. The creator has been notified.</p>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {GIFTS.map((g) => (
                <button
                  key={g.name}
                  onClick={() => setGift(g)}
                  className={`rounded-2xl border p-3 text-center text-sm ${gift.name === g.name ? "border-coral bg-coral/10" : "border-black/10 dark:border-white/15"}`}
                >
                  <span className="block text-2xl">{g.icon}</span>
                  {g.name}
                  <span className="block text-xs opacity-60">{g.coins} coins</span>
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-semibold">Quantity</span>
              <span className="flex items-center gap-3">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="rounded-full bg-black/5 px-3 py-1 dark:bg-white/10">−</button>
                {qty}
                <button onClick={() => setQty(qty + 1)} className="rounded-full bg-black/5 px-3 py-1 dark:bg-white/10">＋</button>
              </span>
            </div>
            <button
              onClick={() => setSent(true)}
              className="mt-4 w-full rounded-full bg-coral py-3 font-bold text-white"
            >
              Send {gift.coins * qty} coins
            </button>
            <p className="mt-2 text-center text-xs opacity-60">
              Trial coins have no cash value. Real-money top-up launches with payments.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
