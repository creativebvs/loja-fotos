export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { listPublishedEvents } from "@/lib/events-data";

export async function GET() {
  const events = await listPublishedEvents();
  return NextResponse.json(events);
}
