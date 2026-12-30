import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

/**
 * Stores a Web Push subscription.
 * With Supabase configured it upserts into push_subscriptions;
 * without it, it accepts and reports demo mode (nothing persisted).
 */
export async function POST(req: NextRequest) {
  const { subscription, userId } = await req.json().catch(() => ({}));
  if (!subscription?.endpoint) {
    return NextResponse.json({ error: "Missing subscription" }, { status: 400 });
  }
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ ok: true, mode: "demo", stored: false });

  const { error } = await admin.from("push_subscriptions").upsert(
    {
      endpoint: subscription.endpoint,
      subscription,
      user_id: userId ?? null,
      user_agent: req.headers.get("user-agent"),
    },
    { onConflict: "endpoint" }
  );
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, stored: true });
}

export async function DELETE(req: NextRequest) {
  const { endpoint } = await req.json().catch(() => ({}));
  const admin = getSupabaseAdmin();
  if (admin && endpoint) {
    await admin.from("push_subscriptions").delete().eq("endpoint", endpoint);
  }
  return NextResponse.json({ ok: true });
}
