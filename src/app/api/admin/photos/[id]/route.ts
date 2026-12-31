export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteR2Objects } from "@/lib/r2";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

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

  const { data: photo } = await supabase
    .from("photos")
    .select("original_key, preview_key")
    .eq("id", id)
    .maybeSingle();

  if (!photo) {
    return NextResponse.json(
      { message: "Foto não encontrada." },
      { status: 404 }
    );
  }

  const { error } = await supabase.from("photos").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  try {
    await deleteR2Objects([photo.original_key, photo.preview_key]);
  } catch (r2Err) {
    console.error("Erro ao excluir foto do R2:", r2Err);
  }

  return NextResponse.json({ ok: true });
}
