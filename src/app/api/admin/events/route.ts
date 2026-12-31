export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { slugify } from "@/lib/pricing";
import { resolvePublicPreviewUrl } from "@/lib/r2";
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
  const { data: events, error } = await supabase
    .from("events")
    .select("*")
    .order("event_date", { ascending: false });

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  const { data: photos } = await supabase
    .from("photos")
    .select("id, event_id, preview_key")
    .order("sort_order", { ascending: true });

  const countMap = new Map<string, number>();
  const firstCoverMap = new Map<string, string>();
  for (const p of photos || []) {
    countMap.set(p.event_id, (countMap.get(p.event_id) || 0) + 1);
    if (!firstCoverMap.has(p.event_id) && p.preview_key) {
      firstCoverMap.set(p.event_id, p.preview_key);
    }
  }

  const mapped = (events || []).map((ev) => ({
    ...ev,
    price_single: Number(ev.price_single),
    price_tier5: Number(ev.price_tier5),
    price_tier10: Number(ev.price_tier10),
    price_full_package: Number(ev.price_full_package),
    photo_count: countMap.get(ev.id) || 0,
    cover_url: resolvePublicPreviewUrl(
      ev.cover_preview_key || firstCoverMap.get(ev.id) || null
    ),
  }));

  return NextResponse.json(mapped);
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { message: "Supabase não configurado." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const rawSlug = typeof body.slug === "string" ? body.slug.trim() : "";
    const slug = slugify(rawSlug || title);
    const event_date =
      typeof body.event_date === "string" && body.event_date
        ? body.event_date
        : new Date().toISOString().slice(0, 10);
    const location =
      typeof body.location === "string" ? body.location.trim() : "Breves, PA";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";

    if (!title || !slug) {
      return NextResponse.json(
        { message: "Título e slug são obrigatórios." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("events")
      .insert({
        title,
        slug,
        description,
        event_date,
        location,
        price_single: Number(body.price_single) || 15,
        price_tier5: Number(body.price_tier5) || 12,
        price_tier10: Number(body.price_tier10) || 10,
        price_full_package: Number(body.price_full_package) || 120,
        is_published:
          typeof body.is_published === "boolean" ? body.is_published : true,
      })
      .select("*")
      .single();

    if (error) {
      const status = error.code === "23505" ? 409 : 500;
      return NextResponse.json(
        {
          message:
            status === 409
              ? "Já existe um evento com este slug."
              : error.message,
        },
        { status }
      );
    }

    return NextResponse.json(
      {
        ...data,
        price_single: Number(data.price_single),
        price_tier5: Number(data.price_tier5),
        price_tier10: Number(data.price_tier10),
        price_full_package: Number(data.price_full_package),
        photo_count: 0,
        cover_url: "",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { message: "Erro ao criar evento." },
      { status: 500 }
    );
  }
}
