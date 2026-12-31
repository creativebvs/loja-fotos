import type { PublicEventDetail, PublicEventSummary } from "@/lib/types";

type DemoPalette = {
  bg1: string;
  bg2: string;
  accent: string;
  label: string;
  title: string;
  motif: "cap" | "stage" | "diploma" | "confetti" | "portrait" | "family";
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildMotifSvg(
  motif: DemoPalette["motif"],
  accent: string,
  w: number,
  h: number
): string {
  const cx = w / 2;
  const cy = h * 0.42;

  switch (motif) {
    case "cap":
      return `<g opacity="0.28" stroke="${accent}" stroke-width="2.5" fill="none">
        <polygon points="${cx},${cy - 75} ${cx + 150},${cy - 8} ${cx},${cy + 52} ${cx - 150},${cy - 8}" fill="${accent}" fill-opacity="0.12"/>
        <path d="M${cx - 84},${cy + 20} L${cx - 84},${cy + 84} Q${cx},${cy + 130} ${cx + 84},${cy + 84} L${cx + 84},${cy + 20}"/>
        <line x1="${cx + 150}" y1="${cy - 8}" x2="${cx + 150}" y2="${cy + 78}"/>
        <circle cx="${cx + 150}" cy="${cy + 84}" r="7" fill="${accent}"/>
      </g>`;
    case "diploma":
      return `<g opacity="0.28" transform="rotate(-10 ${cx} ${cy})" stroke="${accent}" stroke-width="2.5" fill="none">
        <rect x="${cx - 125}" y="${cy - 32}" width="250" height="64" rx="32" fill="${accent}" fill-opacity="0.12"/>
        <line x1="${cx}" y1="${cy - 32}" x2="${cx}" y2="${cy + 32}" stroke-width="4"/>
      </g>`;
    case "confetti":
      return `<g opacity="0.45">
        <circle cx="${w * 0.24}" cy="${h * 0.22}" r="7" fill="${accent}"/>
        <circle cx="${w * 0.78}" cy="${h * 0.18}" r="9" fill="${accent}" opacity="0.6"/>
        <rect x="${w * 0.18}" y="${h * 0.44}" width="22" height="7" transform="rotate(28 ${w * 0.18} ${h * 0.44})" fill="${accent}"/>
        <rect x="${w * 0.72}" y="${h * 0.48}" width="24" height="7" transform="rotate(-35 ${w * 0.72} ${h * 0.48})" fill="${accent}"/>
      </g>`;
    case "family":
      return `<g opacity="0.26" fill="${accent}">
        <circle cx="${cx - 64}" cy="${cy - 18}" r="28"/>
        <path d="M${cx - 114},${cy + 82} Q${cx - 64},${cy + 12} ${cx - 14},${cy + 82} Z"/>
        <circle cx="${cx + 64}" cy="${cy - 18}" r="28"/>
        <path d="M${cx + 14},${cy + 82} Q${cx + 64},${cy + 12} ${cx + 114},${cy + 82} Z"/>
        <circle cx="${cx}" cy="${cy + 6}" r="22" fill="#f4f7f6"/>
        <path d="M${cx - 40},${cy + 88} Q${cx},${cy + 30} ${cx + 40},${cy + 88} Z" fill="#f4f7f6"/>
      </g>`;
    case "stage":
      return `<g opacity="0.24" fill="${accent}">
        <polygon points="${w * 0.18},0 ${w * 0.42},0 ${w * 0.56},${h} ${w * 0.04},${h}" opacity="0.25"/>
        <polygon points="${w * 0.58},0 ${w * 0.82},0 ${w * 0.96},${h} ${w * 0.44},${h}" opacity="0.18"/>
      </g>`;
    default:
      return `<g opacity="0.26" stroke="${accent}" stroke-width="2" fill="none">
        <circle cx="${cx}" cy="${cy}" r="110"/>
        <circle cx="${cx}" cy="${cy - 16}" r="28" fill="${accent}" fill-opacity="0.18"/>
        <path d="M${cx - 56},${cy + 78} Q${cx},${cy + 14} ${cx + 56},${cy + 78}" fill="${accent}" fill-opacity="0.14"/>
      </g>`;
  }
}

function makeDemoSvg(palette: DemoPalette, num: string, w = 800, h = 1000): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <rect width="${w}" height="${h}" fill="${palette.bg1}"/>
    <rect x="28" y="28" width="${w - 56}" height="${h - 56}" fill="${palette.bg2}" stroke="${palette.accent}" stroke-opacity="0.3" stroke-width="2"/>
    ${buildMotifSvg(palette.motif, palette.accent, w, h)}
    <g font-family="Arial, sans-serif" fill="#f4f7f6">
      <text x="58" y="82" font-size="18" letter-spacing="4" fill="${palette.accent}" font-weight="700">FORMATURA ABC 2026</text>
      <text x="${w - 58}" y="82" text-anchor="end" font-size="22" fill="#f4f7f6" opacity="0.7" font-weight="700">#${num}</text>
      <text x="${w / 2}" y="${h - 122}" text-anchor="middle" font-size="38" font-weight="700">${escapeXml(palette.title)}</text>
      <text x="${w / 2}" y="${h - 78}" text-anchor="middle" font-size="16" letter-spacing="3" fill="#8ba2a7">${escapeXml(palette.label)}</text>
    </g>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const DEMO_CONFIG: DemoPalette[] = [
  { bg1: "#0f2429", bg2: "#142e34", accent: "#ffb730", label: "CERIMÔNIA OFICIAL", title: "Abertura Oficial", motif: "stage" },
  { bg1: "#0a181c", bg2: "#142e34", accent: "#ffb730", label: "DESFILE DOS FORMANDOS", title: "Entrada da Turma", motif: "cap" },
  { bg1: "#13292e", bg2: "#0f2429", accent: "#ffb730", label: "RETRATO DE TURMA", title: "Turma Reunida", motif: "portrait" },
  { bg1: "#0f2429", bg2: "#17343b", accent: "#ffb730", label: "MOMENTO SOLENE", title: "Juramento ABC", motif: "diploma" },
  { bg1: "#0a181c", bg2: "#12292f", accent: "#ffb730", label: "ENTREGA DO DIPLOMA", title: "Canudo na Mão", motif: "diploma" },
  { bg1: "#142e34", bg2: "#0f2429", accent: "#ffb730", label: "FAMÍLIA", title: "Abraço em Família", motif: "family" },
  { bg1: "#0f2429", bg2: "#18363e", accent: "#ffb730", label: "CELEBRAÇÃO", title: "Chuva de Confetes", motif: "confetti" },
  { bg1: "#0a181c", bg2: "#153036", accent: "#ffb730", label: "PALCO", title: "Sorriso no Palco", motif: "portrait" },
  { bg1: "#142e34", bg2: "#0a181c", accent: "#ffb730", label: "BECA & CAPELO", title: "Capelo ao Alto", motif: "cap" },
  { bg1: "#0f2429", bg2: "#142e34", accent: "#ffb730", label: "HOMENAGEM", title: "Pais e Mestres", motif: "family" },
  { bg1: "#0a181c", bg2: "#18353c", accent: "#ffb730", label: "FESTA", title: "Brinde da Vitória", motif: "confetti" },
  { bg1: "#0f2429", bg2: "#122a30", accent: "#ffb730", label: "ENCERRAMENTO", title: "Foto Oficial", motif: "stage" },
];

const DEMO_EVENT_ID = "00000000-0000-0000-0000-000000000001";

const DEMO_COVER_URL = makeDemoSvg(
  {
    bg1: "#0a181c",
    bg2: "#0f2429",
    accent: "#ffb730",
    label: "GINÁSIO FERDINANDO COSTA E SILVA · BREVES, PA",
    title: "Formatura ABC — Turma 2026",
    motif: "stage",
  },
  "2026",
  1200,
  900
);

export const DEMO_EVENT_DETAIL: PublicEventDetail = {
  id: DEMO_EVENT_ID,
  slug: "formatura-abc-turma-2026",
  title: "Formatura ABC — Turma 2026",
  description:
    "Cobertura fotográfica oficial da cerimônia, entrada dos formandos, juramento, entrega dos diplomas e momentos em família. Escolha suas fotos favoritas e baixe os arquivos originais em alta resolução após o Pix.",
  event_date: "2026-12-15",
  location: "Ginásio Ferdinando Costa e Silva · Breves, PA",
  cover_preview_key: null,
  cover_url: DEMO_COVER_URL,
  price_single: 15,
  price_tier5: 12,
  price_tier10: 10,
  price_full_package: 120,
  is_published: true,
  created_at: "2026-12-15T12:00:00.000Z",
  photo_count: DEMO_CONFIG.length,
  photos: DEMO_CONFIG.map((config, idx) => {
    const num = String(idx + 1).padStart(2, "0");
    return {
      id: `demo-photo-${num}`,
      event_id: DEMO_EVENT_ID,
      filename: `formatura-abc-${num}.jpg`,
      preview_url: makeDemoSvg(config, num, 800, 1000),
      width: 800,
      height: 1000,
      sort_order: idx + 1,
    };
  }),
};

export const DEMO_EVENT_SUMMARY: PublicEventSummary = {
  id: DEMO_EVENT_DETAIL.id,
  slug: DEMO_EVENT_DETAIL.slug,
  title: DEMO_EVENT_DETAIL.title,
  description: DEMO_EVENT_DETAIL.description,
  event_date: DEMO_EVENT_DETAIL.event_date,
  location: DEMO_EVENT_DETAIL.location,
  cover_preview_key: DEMO_EVENT_DETAIL.cover_preview_key,
  cover_url: DEMO_EVENT_DETAIL.cover_url,
  price_single: DEMO_EVENT_DETAIL.price_single,
  price_tier5: DEMO_EVENT_DETAIL.price_tier5,
  price_tier10: DEMO_EVENT_DETAIL.price_tier10,
  price_full_package: DEMO_EVENT_DETAIL.price_full_package,
  is_published: DEMO_EVENT_DETAIL.is_published,
  created_at: DEMO_EVENT_DETAIL.created_at,
  photo_count: DEMO_EVENT_DETAIL.photo_count,
};
