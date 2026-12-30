"use client";
import { useEffect, useState } from "react";
import { getPushState, subscribeToPush, unsubscribeFromPush, type PushState } from "@/lib/push-client";

const LABEL: Record<PushState, string> = {
  unsupported: "This browser does not support web push. On iPhone, add StorySpark to your Home Screen first (iOS 16.4+).",
  denied: "Notifications are blocked in your browser settings. Allow them for this site, then try again.",
  "not-configured": "Push is not configured yet — set NEXT_PUBLIC_VAPID_PUBLIC_KEY (see README) and redeploy.",
  subscribed: "System notifications are ON for this device.",
  unsubscribed: "Get a system notification when writers you follow drop a new chapter.",
};

export default function PushSettings() {
  const [state, setState] = useState<PushState>("unsubscribed");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getPushState().then(setState).catch(() => setState("unsupported"));
  }, []);

  async function toggle() {
    setBusy(true);
    try {
      setState(state === "subscribed" ? await unsubscribeFromPush() : await subscribeToPush());
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-black/5 p-4 dark:border-white/10">
      <h2 className="font-bold">🔔 System notifications</h2>
      <p className="mt-1 text-sm opacity-75">{LABEL[state]}</p>
      {(state === "subscribed" || state === "unsubscribed") && (
        <button
          onClick={toggle}
          disabled={busy}
          className="mt-3 rounded-full bg-coral px-5 py-2.5 font-bold text-white disabled:opacity-50"
        >
          {busy ? "Working…" : state === "subscribed" ? "Turn off on this device" : "Enable notifications"}
        </button>
      )}
    </section>
  );
}
