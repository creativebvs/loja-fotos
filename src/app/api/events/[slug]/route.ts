export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getPublishedEventBySlug } from "@/lib/events-data";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const event = await getPublishedEventBySlug(slug);
  if (!event) {
    return NextResponse.json(
      { message: "Evento não encontrado." },
      { status: 404 }
    );
  }
  return NextResponse.json(event);
}
