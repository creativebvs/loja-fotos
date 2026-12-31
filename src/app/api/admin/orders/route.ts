export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { message: "Supabase não configurado." },
      { status: 503 }
    );
  }

  const supabase = getSupabaseAdmin();
  const { data: orders, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  const eventIds = Array.from(new Set((orders || []).map((o) => o.event_id)));
  const eventMap = new Map<string, { title: string; slug: string }>();

  if (eventIds.length > 0) {
    const { data: events } = await supabase
      .from("events")
      .select("id, title, slug")
      .in("id", eventIds);

    for (const ev of events || []) {
      eventMap.set(ev.id, { title: ev.title, slug: ev.slug });
    }
  }

  const mapped = (orders || []).map((o) => ({
    ...o,
    unit_price: Number(o.unit_price),
    total_amount: Number(o.total_amount),
    event_title: eventMap.get(o.event_id)?.title || "Evento",
    event_slug: eventMap.get(o.event_id)?.slug || "",
  }));

  return NextResponse.json(mapped);
}
