import { NextRequest, NextResponse } from "next/server";
import webpush from "web-push";
import { getSupabaseAdmin } from "@/lib/supabase";

/**
 * Sends a system push notification to stored subscriptions.
 * Protected by PUSH_ADMIN_SECRET (header: x-push-secret).
 * Body: { title, body, url?, userId? } — omit userId to broadcast.
 * Call this from your publish flow / a Supabase webhook / cron when a chapter drops.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.PUSH_ADMIN_SECRET;
  if (!secret || req.headers.get("x-push-secret") !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) {
    return NextResponse.json({ error: "VAPID keys not configured" }, { status: 501 });
  }
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT || "mailto:you@example.com",
    publicKey,
    privateKey
  );

  const { title, body, url, userId } = await req.json().catch(() => ({}));
  const admin = getSupabaseAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Supabase not configured; nowhere to read subscriptions from" }, { status: 501 });
  }

  let query = admin.from("push_subscriptions").select("endpoint, subscription");
  if (userId) query = query.eq("user_id", userId);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const payload = JSON.stringify({
    title: title || "StorySpark",
    body: body || "A new chapter just dropped.",
    url: url || "/",
  });

  let sent = 0;
  const dead: string[] = [];
  await Promise.all(
    (data ?? []).map(async (row) => {
      try {
        await webpush.sendNotification(row.subscription, payload);
        sent++;
      } catch (e: unknown) {
        const status = (e as { statusCode?: number })?.statusCode;
        if (status === 404 || status === 410) dead.push(row.endpoint);
      }
    })
  );
  if (dead.length) await admin.from("push_subscriptions").delete().in("endpoint", dead);
  return NextResponse.json({ ok: true, sent, pruned: dead.length });
}
