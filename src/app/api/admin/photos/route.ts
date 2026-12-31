export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { resolvePublicPreviewUrl } from "@/lib/r2";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { message: "Supabase não configurado." },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId")?.trim();
  if (!eventId) {
    return NextResponse.json(
      { message: "eventId é obrigatório." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("photos")
    .select("*")
    .eq("event_id", eventId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  const mapped = (data || []).map((p) => ({
    ...p,
    preview_url: resolvePublicPreviewUrl(p.preview_key),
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
    const body = (await request.json()) as {
      id?: string;
      event_id?: string;
      filename?: string;
      original_key?: string;
      preview_key?: string;
      width?: number;
      height?: number;
      sort_order?: number;
    };

    if (!body.event_id || !body.original_key || !body.preview_key || !body.filename) {
      return NextResponse.json(
        { message: "Dados obrigatórios da foto ausentes." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("photos")
      .insert({
        ...(body.id ? { id: body.id } : {}),
        event_id: body.event_id,
        filename: body.filename,
        original_key: body.original_key,
        preview_key: body.preview_key,
        width: body.width ? Math.round(body.width) : null,
        height: body.height ? Math.round(body.height) : null,
        sort_order: body.sort_order ?? 0,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 500 });
    }

    // Define capa automática se o evento ainda não tiver capa
    const { data: ev } = await supabase
      .from("events")
      .select("cover_preview_key")
      .eq("id", body.event_id)
      .maybeSingle();

    if (ev && !ev.cover_preview_key) {
      await supabase
        .from("events")
        .update({ cover_preview_key: body.preview_key })
        .eq("id", body.event_id);
    }

    return NextResponse.json(
      {
        ...data,
        preview_url: resolvePublicPreviewUrl(data.preview_key),
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { message: "Erro ao registrar foto." },
      { status: 500 }
    );
  }
}
