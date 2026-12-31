export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getPresignedDownloadUrl, isR2Configured } from "@/lib/r2";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function GET(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    if (!isSupabaseConfigured() || !isR2Configured()) {
      return NextResponse.json(
        { message: "Armazenamento de arquivos ainda não configurado." },
        { status: 503 }
      );
    }

    const { token } = await context.params;
    const { searchParams } = new URL(request.url);
    const photoId = searchParams.get("photoId")?.trim() || "";

    if (!token || !photoId) {
      return NextResponse.json(
        { message: "Parâmetros inválidos." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: order } = await supabase
      .from("orders")
      .select("id, event_id, status, is_full_package")
      .eq("access_token", token)
      .maybeSingle();

    if (!order) {
      return NextResponse.json(
        { message: "Pedido não encontrado." },
        { status: 404 }
      );
    }

    if (order.status !== "paid") {
      return NextResponse.json(
        { message: "O download é liberado somente após confirmação do pagamento." },
        { status: 403 }
      );
    }

    if (!order.is_full_package) {
      const { data: item } = await supabase
        .from("order_items")
        .select("id")
        .eq("order_id", order.id)
        .eq("photo_id", photoId)
        .maybeSingle();

      if (!item) {
        return NextResponse.json(
          { message: "Esta foto não faz parte do seu pedido." },
          { status: 403 }
        );
      }
    }

    const { data: photo } = await supabase
      .from("photos")
      .select("id, event_id, filename, original_key")
      .eq("id", photoId)
      .eq("event_id", order.event_id)
      .maybeSingle();

    if (!photo) {
      return NextResponse.json(
        { message: "Foto não encontrada." },
        { status: 404 }
      );
    }

    const downloadUrl = await getPresignedDownloadUrl(
      photo.original_key,
      photo.filename || `creative-foto-${photo.id}.jpg`,
      900
    );

    const asJson = searchParams.get("format") === "json";
    if (asJson) {
      return NextResponse.json({ url: downloadUrl, filename: photo.filename });
    }

    return NextResponse.redirect(downloadUrl, { status: 302 });
  } catch (error) {
    console.error("Erro ao gerar link de download:", error);
    return NextResponse.json(
      { message: "Erro ao gerar link de download." },
      { status: 500 }
    );
  }
}
