export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { slugify } from "@/lib/pricing";
import { deleteR2Objects } from "@/lib/r2";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { message: "Supabase não configurado." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const body = (await request.json()) as Record<string, unknown>;

  const updates: Record<string, unknown> = {};
  if (typeof body.title === "string") updates.title = body.title.trim();
  if (typeof body.slug === "string") updates.slug = slugify(body.slug);
  if (typeof body.description === "string") updates.description = body.description.trim();
  if (typeof body.event_date === "string" && body.event_date) updates.event_date = body.event_date;
  if (typeof body.location === "string") updates.location = body.location.trim();
  if (typeof body.cover_preview_key === "string") updates.cover_preview_key = body.cover_preview_key;
  if (body.price_single !== undefined) updates.price_single = Number(body.price_single) || 15;
  if (body.price_tier5 !== undefined) updates.price_tier5 = Number(body.price_tier5) || 12;
  if (body.price_tier10 !== undefined) updates.price_tier10 = Number(body.price_tier10) || 10;
  if (body.price_full_package !== undefined) updates.price_full_package = Number(body.price_full_package) || 0;
  if (typeof body.is_published === "boolean") updates.is_published = body.is_published;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("events")
    .update(updates)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { message: "Supabase não configurado." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const supabase = getSupabaseAdmin();

  const { data: photos } = await supabase
    .from("photos")
    .select("original_key, preview_key")
    .eq("event_id", id);

  const keysToDelete = (photos || []).flatMap((p) => [
    p.original_key,
    p.preview_key,
  ]);

  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) {
    return NextResponse.json(
      { message: "Não foi possível excluir o evento (verifique se há pedidos vinculados)." },
      { status: 409 }
    );
  }

  try {
    await deleteR2Objects(keysToDelete);
  } catch (r2Err) {
    console.error("Erro ao limpar objetos do R2 após excluir evento:", r2Err);
  }

  return NextResponse.json({ ok: true });
}
