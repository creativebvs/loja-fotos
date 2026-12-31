export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import {
  checkInfinitePayPayment,
  isInfinitePayConfigured,
} from "@/lib/infinitepay";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { message: "Supabase não configurado." },
        { status: 503 }
      );
    }

    const { token } = await context.params;
    const body = (await request.json().catch(() => ({}))) as {
      slug?: string;
      invoice_slug?: string;
      transaction_nsu?: string;
      receipt_url?: string;
      capture_method?: string;
    };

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

    if (order.status === "paid") {
      return NextResponse.json({
        paid: true,
        status: "paid",
        capture_method: order.capture_method ?? null,
        receipt_url: order.receipt_url ?? null,
      });
    }

    if (!isInfinitePayConfigured()) {
      return NextResponse.json({
        paid: false,
        status: order.status,
        message: "INFINITEPAY_HANDLE não configurado.",
      });
    }

    const slug =
      (typeof body.slug === "string" && body.slug.trim()) ||
      (typeof body.invoice_slug === "string" && body.invoice_slug.trim()) ||
      order.infinitepay_slug ||
      "";
    const transactionNsu =
      (typeof body.transaction_nsu === "string" && body.transaction_nsu.trim()) ||
      order.transaction_nsu ||
      "";

    if (!slug || !transactionNsu) {
      return NextResponse.json({
        paid: false,
        status: order.status,
        message:
          "Aguardando confirmação do pagamento pela InfinitePay.",
      });
    }

    const check = await checkInfinitePayPayment({
      orderNsu: order.id,
      transactionNsu,
      slug,
    });

    const expectedCents = Math.round(Number(order.total_amount) * 100);
    const paidAmountOk =
      check.paid_amount === null ||
      check.paid_amount >= expectedCents;

    if (check.paid === true && paidAmountOk) {
      const receiptUrl =
        typeof body.receipt_url === "string" && body.receipt_url.trim()
          ? body.receipt_url.trim()
          : order.receipt_url ?? null;
      const captureMethod =
        check.capture_method ||
        (typeof body.capture_method === "string" && body.capture_method.trim()) ||
        order.capture_method ||
        null;

      await supabase
        .from("orders")
        .update({
          status: "paid",
          paid_at: new Date().toISOString(),
          infinitepay_slug: slug,
          transaction_nsu: transactionNsu,
          capture_method: captureMethod,
          receipt_url: receiptUrl,
        })
        .eq("id", order.id);

      return NextResponse.json({
        paid: true,
        status: "paid",
        capture_method: captureMethod,
        receipt_url: receiptUrl,
      });
    }

    // Salva identificadores recebidos caso ainda esteja pendente para rechecagem futura
    await supabase
      .from("orders")
      .update({
        infinitepay_slug: slug,
        transaction_nsu: transactionNsu,
        ...(typeof body.receipt_url === "string" && body.receipt_url.trim()
          ? { receipt_url: body.receipt_url.trim() }
          : {}),
      })
      .eq("id", order.id);

    return NextResponse.json({
      paid: false,
      status: order.status,
      message: "Pagamento ainda não confirmado pela InfinitePay.",
    });
  } catch (err) {
    console.error("Erro ao verificar pagamento do pedido:", err);
    return NextResponse.json(
      {
        paid: false,
        message:
          err instanceof Error
            ? err.message
            : "Erro ao consultar InfinitePay.",
      },
      { status: 500 }
    );
  }
}
