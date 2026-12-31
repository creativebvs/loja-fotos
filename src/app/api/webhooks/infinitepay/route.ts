export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import {
  checkInfinitePayPayment,
  isInfinitePayConfigured,
} from "@/lib/infinitepay";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { message: "Supabase não configurado." },
        { status: 503 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      order_nsu?: string;
      transaction_nsu?: string;
      invoice_slug?: string;
      slug?: string;
      capture_method?: string;
      receipt_url?: string;
    } | null;

    if (!body || !body.order_nsu) {
      return NextResponse.json(
        { message: "Payload inválido: order_nsu ausente." },
        { status: 400 }
      );
    }

    const orderNsu = String(body.order_nsu).trim();
    const transactionNsu =
      typeof body.transaction_nsu === "string" ? body.transaction_nsu.trim() : "";
    const slug =
      (typeof body.invoice_slug === "string" && body.invoice_slug.trim()) ||
      (typeof body.slug === "string" && body.slug.trim()) ||
      "";
    const receiptUrl =
      typeof body.receipt_url === "string" ? body.receipt_url.trim() : null;
    const bodyCaptureMethod =
      typeof body.capture_method === "string" ? body.capture_method.trim() : null;

    const supabase = getSupabaseAdmin();
    const { data: order, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", orderNsu)
      .maybeSingle();

    if (error || !order) {
      return NextResponse.json(
        { message: "Pedido não encontrado." },
        { status: 400 }
      );
    }

    // Idempotente: se já estiver pago, retorna 200 imediatamente
    if (order.status === "paid") {
      return NextResponse.json({ ok: true, already_paid: true });
    }

    if (!isInfinitePayConfigured() || !transactionNsu || !slug) {
      return NextResponse.json(
        { message: "Dados insuficientes para verificação na InfinitePay." },
        { status: 400 }
      );
    }

    // REGRA DE SEGURANÇA CRÍTICA: nunca confiar apenas no payload do webhook.
    // Sempre confirmar diretamente na API payment_check da InfinitePay.
    const check = await checkInfinitePayPayment({
      orderNsu,
      transactionNsu,
      slug,
    });

    const expectedCents = Math.round(Number(order.total_amount) * 100);
    const paidAmountOk =
      check.paid_amount === null ||
      check.paid_amount >= expectedCents;

    if (check.paid === true && paidAmountOk) {
      await supabase
        .from("orders")
        .update({
          status: "paid",
          paid_at: new Date().toISOString(),
          infinitepay_slug: slug,
          transaction_nsu: transactionNsu,
          capture_method: check.capture_method || bodyCaptureMethod,
          receipt_url: receiptUrl || order.receipt_url || null,
        })
        .eq("id", order.id);
    }

    return NextResponse.json({ ok: true, paid: check.paid === true });
  } catch (err) {
    console.error("Erro no webhook InfinitePay:", err);
    return NextResponse.json(
      { message: "Erro ao processar webhook." },
      { status: 500 }
    );
  }
}
