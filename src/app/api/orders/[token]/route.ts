export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { resolvePublicPreviewUrl } from "@/lib/r2";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { message: "Banco Supabase não configurado." },
        { status: 503 }
      );
    }

    const { token } = await context.params;
    if (!token || token.length < 16) {
      return NextResponse.json(
        { message: "Pedido não encontrado." },
        { status: 404 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: order, error } = await supabase
      .from("orders")
      .select("*")
      .eq("access_token", token)
      .maybeSingle();

    if (error || !order) {
      return NextResponse.json(
        { message: "Pedido não encontrado." },
        { status: 404 }
      );
    }

    const { data: event } = await supabase
      .from("events")
      .select("id, slug, title, event_date, location")
      .eq("id", order.event_id)
      .maybeSingle();

    let photos: {
      id: string;
      filename: string;
      preview_url: string;
      width: number | null;
      height: number | null;
    }[] = [];

    if (order.is_full_package) {
      const { data: allPhotos } = await supabase
        .from("photos")
        .select("id, filename, preview_key, width, height")
        .eq("event_id", order.event_id)
        .order("sort_order", { ascending: true });

      photos = (allPhotos || []).map((p) => ({
        id: p.id,
        filename: p.filename,
        preview_url: resolvePublicPreviewUrl(p.preview_key),
        width: p.width,
        height: p.height,
      }));
    } else {
      const { data: items } = await supabase
        .from("order_items")
        .select("photo_id")
        .eq("order_id", order.id);

      const photoIds = (items || []).map((item) => item.photo_id as string);
      if (photoIds.length > 0) {
        const { data: selectedPhotos } = await supabase
          .from("photos")
          .select("id, filename, preview_key, width, height")
          .in("id", photoIds)
          .order("sort_order", { ascending: true });

        photos = (selectedPhotos || []).map((p) => ({
          id: p.id,
          filename: p.filename,
          preview_url: resolvePublicPreviewUrl(p.preview_key),
          width: p.width,
          height: p.height,
        }));
      }
    }

    return NextResponse.json({
      id: order.id,
      access_token: order.access_token,
      status: order.status,
      customer_name: order.customer_name,
      is_full_package: order.is_full_package,
      photo_count: order.photo_count,
      unit_price: Number(order.unit_price),
      total_amount: Number(order.total_amount),
      payment_provider: order.payment_provider,
      checkout_url: order.checkout_url ?? null,
      infinitepay_slug: order.infinitepay_slug ?? null,
      transaction_nsu: order.transaction_nsu ?? null,
      capture_method: order.capture_method ?? null,
      receipt_url: order.receipt_url ?? null,
      paid_at: order.paid_at,
      created_at: order.created_at,
      event: event || null,
      photos,
    });
  } catch (error) {
    console.error("Erro ao consultar pedido:", error);
    return NextResponse.json(
      { message: "Erro ao consultar pedido." },
      { status: 500 }
    );
  }
}
