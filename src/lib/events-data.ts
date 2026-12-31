import { DEMO_EVENT_DETAIL, DEMO_EVENT_SUMMARY } from "@/data/mock-store";
import { resolvePublicPreviewUrl } from "./r2";
import { getSupabaseAdmin, isSupabaseConfigured } from "./supabase";
import type {
  EventRecord,
  PhotoRecord,
  PublicEventDetail,
  PublicEventSummary,
} from "./types";

function mapEventNumbers(row: EventRecord): EventRecord {
  return {
    ...row,
    price_single: Number(row.price_single),
    price_tier5: Number(row.price_tier5),
    price_tier10: Number(row.price_tier10),
    price_full_package: Number(row.price_full_package),
  };
}

export async function listPublishedEvents(): Promise<PublicEventSummary[]> {
  if (!isSupabaseConfigured()) {
    return [DEMO_EVENT_SUMMARY];
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: events, error } = await supabase
      .from("events")
      .select("*")
      .eq("is_published", true)
      .order("event_date", { ascending: false });

    if (error || !events) {
      console.error("Erro ao listar eventos no Supabase:", error);
      return [];
    }

    if (events.length === 0) return [];

    const eventIds = events.map((e) => e.id);
    const { data: photos } = await supabase
      .from("photos")
      .select("id, event_id, preview_key")
      .in("event_id", eventIds)
      .order("sort_order", { ascending: true });

    const countMap = new Map<string, number>();
    const firstPreviewMap = new Map<string, string>();
    for (const p of photos || []) {
      countMap.set(p.event_id, (countMap.get(p.event_id) || 0) + 1);
      if (!firstPreviewMap.has(p.event_id) && p.preview_key) {
        firstPreviewMap.set(p.event_id, p.preview_key);
      }
    }

    return events.map((raw) => {
      const ev = mapEventNumbers(raw as EventRecord);
      const coverKey = ev.cover_preview_key || firstPreviewMap.get(ev.id) || null;
      return {
        ...ev,
        photo_count: countMap.get(ev.id) || 0,
        cover_url: resolvePublicPreviewUrl(coverKey) || DEMO_EVENT_SUMMARY.cover_url,
      };
    });
  } catch (err) {
    console.error("Falha ao buscar eventos:", err);
    return [];
  }
}

export async function getPublishedEventBySlug(
  slug: string
): Promise<PublicEventDetail | null> {
  if (!isSupabaseConfigured()) {
    return slug === DEMO_EVENT_DETAIL.slug ? DEMO_EVENT_DETAIL : null;
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: event, error } = await supabase
      .from("events")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !event) return null;

    const { data: photos } = await supabase
      .from("photos")
      .select("*")
      .eq("event_id", event.id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    const mapped = mapEventNumbers(event as EventRecord);
    const photoList = ((photos || []) as PhotoRecord[]).map((p) => ({
      id: p.id,
      event_id: p.event_id,
      filename: p.filename,
      preview_url: resolvePublicPreviewUrl(p.preview_key),
      width: p.width,
      height: p.height,
      sort_order: p.sort_order,
    }));

    const coverKey = mapped.cover_preview_key || (photos?.[0]?.preview_key ?? null);

    return {
      ...mapped,
      photo_count: photoList.length,
      cover_url: resolvePublicPreviewUrl(coverKey) || DEMO_EVENT_SUMMARY.cover_url,
      photos: photoList,
    };
  } catch (err) {
    console.error("Falha ao buscar evento por slug:", err);
    return null;
  }
}
