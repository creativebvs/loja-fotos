export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  createInfinitePayCheckoutLink,
  isInfinitePayConfigured,
} from "@/lib/infinitepay";
import { calculateEventPricing } from "@/lib/pricing";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

function resolveSiteUrl(request: Request): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, "");

  const origin = request.headers.get("origin")?.trim();
  if (origin) return origin.replace(/\/+$/, "");

  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || "http";
  if (host) return `${proto}://${host}`;

  return "http://localhost:3000";
}

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          message:
            "Banco Supabase ainda não configurado. Preencha as variáveis de ambiente para registrar pedidos reais.",
          code: "SUPABASE_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    const body = (await request.json()) as {
      eventId?: string;
      customerName?: string;
      customerEmail?: string;
      customerWhatsapp?: string;
      photoIds?: string[];
      isFullPackage?: boolean;
    };

    const eventId = body.eventId?.trim() || "";
    const customerName = body.customerName?.trim() || "";
    const customerEmail = body.customerEmail?.trim().toLowerCase() || "";
    const customerWhatsapp = body.customerWhatsapp?.trim() || "";
    const isFullPackage = Boolean(body.isFullPackage);
    const requestedPhotoIds = Array.isArray(body.photoIds)
      ? Array.from(
          new Set(body.photoIds.filter((id) => typeof id === "string" && id.trim()))
        )
      : [];

    if (!eventId) {
      return NextResponse.json({ message: "Evento inválido." }, { status: 400 });
    }
    if (!customerName || customerName.length < 3) {
      return NextResponse.json(
        { message: "Informe seu nome completo." },
        { status: 400 }
      );
    }
    if (!customerEmail || !customerEmail.includes("@")) {
      return NextResponse.json(
        { message: "Informe um e-mail válido." },
        { status: 400 }
      );
    }
    if (!customerWhatsapp || customerWhatsapp.replace(/\D/g, "").length < 10) {
      return NextResponse.json(
        { message: "Informe um WhatsApp válido com DDD." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    const { data: event, error: eventError } = await supabase
      .from("events")
      .select("*")
      .eq("id", eventId)
      .eq("is_published", true)
      .maybeSingle();

    if (eventError || !event) {
      return NextResponse.json(
        { message: "Evento não encontrado ou indisponível." },
        { status: 404 }
      );
    }

    const { data: eventPhotos } = await supabase
      .from("photos")
      .select("id")
      .eq("event_id", eventId);

    const allPhotoIds = (eventPhotos || []).map((p) => p.id as string);
    const validPhotoSet = new Set(allPhotoIds);

    const finalPhotoIds = isFullPackage
      ? allPhotoIds
      : requestedPhotoIds.filter((id) => validPhotoSet.has(id));

    if (finalPhotoIds.length === 0) {
      return NextResponse.json(
        { message: "Selecione ao menos 1 foto válida." },
        { status: 400 }
      );
    }

    // Cálculo 100% no servidor (nunca confiar no valor vindo do navegador)
    const pricing = calculateEventPricing(
      {
        price_single: Number(event.price_single),
        price_tier5: Number(event.price_tier5),
        price_tier10: Number(event.price_tier10),
        price_full_package: Number(event.price_full_package),
        totalPhotos: allPhotoIds.length,
      },
      finalPhotoIds.length,
      isFullPackage
    );

    const accessToken =
      crypto.randomUUID().replace(/-/g, "") + crypto.randomBytes(6).toString("hex");

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        access_token: accessToken,
        event_id: eventId,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_whatsapp: customerWhatsapp,
        is_full_package: pricing.isFullPackageBest,
        photo_count: finalPhotoIds.length,
        unit_price: Number(pricing.appliedUnitPrice.toFixed(2)),
        total_amount: Number(pricing.finalTotal.toFixed(2)),
        status: "pending",
        payment_provider: "infinitepay",
        provider_charge_id: null,
        pix_copy_paste: null,
        checkout_url: null,
        infinitepay_slug: null,
      })
      .select("*")
      .single();

    if (orderError || !order) {
      console.error("Erro ao criar pedido:", orderError);
      return NextResponse.json(
        { message: "Não foi possível registrar seu pedido." },
        { status: 500 }
      );
    }

    const orderItemsPayload = (
      pricing.isFullPackageBest ? allPhotoIds : finalPhotoIds
    ).map((photoId) => ({
      order_id: order.id,
      photo_id: photoId,
    }));

    if (orderItemsPayload.length > 0) {
      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItemsPayload);
      if (itemsError) {
        console.error("Erro ao salvar order_items:", itemsError);
      }
    }

    let checkoutUrl: string | null = null;
    let infinitepaySlug: string | null = null;
    let warning: string | null = null;

    if (isInfinitePayConfigured()) {
      const siteUrl = resolveSiteUrl(request);
      const description = pricing.isFullPackageBest
        ? `Fotos do evento ${event.title} (Pacote Completo)`
        : `Fotos do evento ${event.title} (${finalPhotoIds.length} ${
            finalPhotoIds.length === 1 ? "foto" : "fotos"
          })`;

      const linkResult = await createInfinitePayCheckoutLink({
        orderId: order.id,
        accessToken: order.access_token,
        totalAmount: Number(order.total_amount),
        description,
        customerName,
        customerEmail,
        customerWhatsapp,
        siteUrl,
      });

      checkoutUrl = linkResult.checkoutUrl;
      infinitepaySlug = linkResult.slug;

      await supabase
        .from("orders")
        .update({
          checkout_url: checkoutUrl,
          ...(infinitepaySlug ? { infinitepay_slug: infinitepaySlug } : {}),
        })
        .eq("id", order.id);
    } else {
      warning =
        "INFINITEPAY_HANDLE não configurado neste ambiente. O pedido foi registrado em modo pendente; configure a variável na Vercel para ativar o redirecionamento real.";
    }

    return NextResponse.json(
      {
        order: {
          ...order,
          total_amount: Number(order.total_amount),
          unit_price: Number(order.unit_price),
          checkout_url: checkoutUrl,
          infinitepay_slug: infinitepaySlug,
        },
        access_token: order.access_token,
        checkout_url: checkoutUrl,
        order_url: `/pedido/${order.access_token}`,
        warning,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro inesperado ao criar pedido:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Erro interno ao criar pedido.",
      },
      { status: 500 }
    );
  }
}
