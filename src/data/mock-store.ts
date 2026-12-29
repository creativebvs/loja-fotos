import type { EventPhoto, Order, PhotoEvent } from "@/lib/types";

type DemoPalette = {
  bg1: string;
  bg2: string;
  accent: string;
  glow: string;
  label: string;
  title: string;
  motif: "cap" | "stage" | "diploma" | "confetti" | "portrait" | "family";
  aspect: "landscape" | "portrait" | "square";
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildMotifSvg(motif: DemoPalette["motif"], accent: string, w: number, h: number): string {
  const cx = w / 2;
  const cy = h * 0.44;

  switch (motif) {
    case "cap":
      return `
        <g opacity="0.24" stroke="${accent}" stroke-width="2.5" fill="none">
          <polygon points="${cx},${cy - 80} ${cx + 155},${cy - 10} ${cx},${cy + 55} ${cx - 155},${cy - 10}" fill="${accent}" fill-opacity="0.14"/>
          <path d="M${cx - 88},${cy + 20} L${cx - 88},${cy + 85} Q${cx},${cy + 135} ${cx + 88},${cy + 85} L${cx + 88},${cy + 20}"/>
          <line x1="${cx + 155}" y1="${cy - 10}" x2="${cx + 155}" y2="${cy + 78}"/>
          <circle cx="${cx + 155}" cy="${cy + 84}" r="7" fill="${accent}"/>
        </g>`;
    case "stage":
      return `
        <g opacity="0.22">
          <polygon points="${w * 0.16},0 ${w * 0.42},0 ${w * 0.56},${h} ${w * 0.02},${h}" fill="${accent}" opacity="0.28"/>
          <polygon points="${w * 0.58},0 ${w * 0.84},0 ${w * 0.98},${h} ${w * 0.44},${h}" fill="${accent}" opacity="0.2"/>
          <ellipse cx="${cx}" cy="${h * 0.72}" rx="${w * 0.3}" ry="28" fill="${accent}" opacity="0.3"/>
        </g>`;
    case "diploma":
      return `
        <g opacity="0.26" transform="rotate(-12 ${cx} ${cy})" stroke="${accent}" stroke-width="2.5" fill="none">
          <rect x="${cx - 125}" y="${cy - 34}" width="250" height="68" rx="34" fill="${accent}" fill-opacity="0.12"/>
          <ellipse cx="${cx - 96}" cy="${cy}" rx="18" ry="34"/>
          <line x1="${cx}" y1="${cy - 34}" x2="${cx}" y2="${cy + 34}" stroke-width="4"/>
          <path d="M${cx - 6},${cy + 34} L${cx - 28},${cy + 98} L${cx},${cy + 80} L${cx + 28},${cy + 98} L${cx + 6},${cy + 34}" fill="${accent}" fill-opacity="0.2"/>
        </g>`;
    case "confetti":
      return `
        <g opacity="0.45">
          <circle cx="${w * 0.22}" cy="${h * 0.22}" r="7" fill="${accent}"/>
          <circle cx="${w * 0.78}" cy="${h * 0.18}" r="10" fill="${accent}" opacity="0.65"/>
          <circle cx="${w * 0.65}" cy="${h * 0.66}" r="5" fill="#FFFFFF" opacity="0.6"/>
          <circle cx="${w * 0.32}" cy="${h * 0.62}" r="8" fill="#FFFFFF" opacity="0.35"/>
          <rect x="${w * 0.18}" y="${h * 0.42}" width="24" height="8" rx="3" transform="rotate(28 ${w * 0.18} ${h * 0.42})" fill="${accent}"/>
          <rect x="${w * 0.72}" y="${h * 0.46}" width="26" height="8" rx="3" transform="rotate(-35 ${w * 0.72} ${h * 0.46})" fill="${accent}" opacity="0.75"/>
          <rect x="${w * 0.48}" y="${h * 0.2}" width="18" height="6" rx="3" transform="rotate(14 ${w * 0.48} ${h * 0.2})" fill="#FFFFFF" opacity="0.55"/>
          <rect x="${w * 0.56}" y="${h * 0.34}" width="20" height="7" rx="3" transform="rotate(-22 ${w * 0.56} ${h * 0.34})" fill="${accent}" opacity="0.8"/>
        </g>`;
    case "family":
      return `
        <g opacity="0.24" fill="${accent}">
          <circle cx="${cx - 66}" cy="${cy - 18}" r="30"/>
          <path d="M${cx - 118},${cy + 82} Q${cx - 66},${cy + 10} ${cx - 14},${cy + 82} Z"/>
          <circle cx="${cx + 66}" cy="${cy - 18}" r="30"/>
          <path d="M${cx + 14},${cy + 82} Q${cx + 66},${cy + 10} ${cx + 118},${cy + 82} Z"/>
          <circle cx="${cx}" cy="${cy + 4}" r="24" fill="#FFFFFF"/>
          <path d="M${cx - 42},${cy + 88} Q${cx},${cy + 28} ${cx + 42},${cy + 88} Z" fill="#FFFFFF"/>
        </g>`;
    default:
      return `
        <g opacity="0.25" stroke="${accent}" stroke-width="2" fill="none">
          <circle cx="${cx}" cy="${cy}" r="118"/>
          <circle cx="${cx}" cy="${cy}" r="96" stroke-dasharray="6 8"/>
          <circle cx="${cx}" cy="${cy - 18}" r="28" fill="${accent}" fill-opacity="0.2"/>
          <path d="M${cx - 56},${cy + 78} Q${cx},${cy + 14} ${cx + 56},${cy + 78}" fill="${accent}" fill-opacity="0.16"/>
        </g>`;
  }
}

function makeEditorialSvgDataUri(palette: DemoPalette, number: string): string {
  const isPortrait = palette.aspect === "portrait";
  const isSquare = palette.aspect === "square";
  const w = isPortrait ? 900 : 1200;
  const h = isPortrait ? 1125 : isSquare ? 1200 : 800;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${palette.bg1}"/>
        <stop offset="100%" stop-color="${palette.bg2}"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="38%" r="58%">
        <stop offset="0%" stop-color="${palette.glow}" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="${palette.glow}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#bg)"/>
    <rect width="${w}" height="${h}" fill="url(#glow)"/>
    <rect x="34" y="34" width="${w - 68}" height="${h - 68}" fill="none" stroke="${palette.accent}" stroke-opacity="0.32" stroke-width="1.5"/>
    ${buildMotifSvg(palette.motif, palette.accent, w, h)}
    <g font-family="Georgia, 'Times New Roman', serif" fill="#FAF8F5">
      <text x="68" y="88" font-size="18" letter-spacing="5" fill="${palette.accent}" font-family="Arial, sans-serif" font-weight="600">FORMATURA ABC · 2026</text>
      <text x="${w - 68}" y="90" text-anchor="end" font-size="22" letter-spacing="3" fill="#FAF8F5" opacity="0.72" font-family="Arial, sans-serif" font-weight="600">#${number}</text>
      <text x="${w / 2}" y="${h - 118}" text-anchor="middle" font-size="42" font-weight="600">${escapeXml(palette.title)}</text>
      <text x="${w / 2}" y="${h - 74}" text-anchor="middle" font-size="16" letter-spacing="4" fill="#FAF8F5" opacity="0.68" font-family="Arial, sans-serif">${escapeXml(palette.label)}</text>
    </g>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const DEMO_COVER_SVG = makeEditorialSvgDataUri(
  {
    bg1: "#18181B",
    bg2: "#2B2216",
    accent: "#B88B3E",
    glow: "#C89B4B",
    label: "GINÁSIO FERDINANDO COSTA E SILVA · BREVES, PA",
    title: "Formatura ABC — Turma 2026",
    motif: "stage",
    aspect: "landscape",
  },
  "2026"
);

const DEMO_PHOTOS_CONFIG: DemoPalette[] = [
  {
    bg1: "#1E1B18",
    bg2: "#3A2D1F",
    accent: "#D4AF6A",
    glow: "#B88B3E",
    label: "FOTO DEMONSTRAÇÃO · CERIMÔNIA",
    title: "Abertura Oficial",
    motif: "stage",
    aspect: "landscape",
  },
  {
    bg1: "#231F1D",
    bg2: "#4A3A2B",
    accent: "#E2C285",
    glow: "#C99F57",
    label: "FOTO DEMONSTRAÇÃO · DESFILE",
    title: "Entrada dos Formandos",
    motif: "cap",
    aspect: "landscape",
  },
  {
    bg1: "#192024",
    bg2: "#2F3D44",
    accent: "#D1AA62",
    glow: "#B88B3E",
    label: "FOTO DEMONSTRAÇÃO · RETRATO",
    title: "Turma Reunida",
    motif: "portrait",
    aspect: "portrait",
  },
  {
    bg1: "#2B1E1A",
    bg2: "#4E342A",
    accent: "#E5C17B",
    glow: "#C79248",
    label: "FOTO DEMONSTRAÇÃO · SOLENIDADE",
    title: "Juramento da Turma",
    motif: "diploma",
    aspect: "landscape",
  },
  {
    bg1: "#17171A",
    bg2: "#302A22",
    accent: "#D4AA5E",
    glow: "#B88B3E",
    label: "FOTO DEMONSTRAÇÃO · DIPLOMA",
    title: "Entrega do Canudo",
    motif: "diploma",
    aspect: "portrait",
  },
  {
    bg1: "#211E24",
    bg2: "#3D3241",
    accent: "#DEC089",
    glow: "#C5994E",
    label: "FOTO DEMONSTRAÇÃO · FAMÍLIA",
    title: "Abraço em Família",
    motif: "family",
    aspect: "landscape",
  },
  {
    bg1: "#18211F",
    bg2: "#2E403B",
    accent: "#D7B470",
    glow: "#B88B3E",
    label: "FOTO DEMONSTRAÇÃO · FESTA",
    title: "Chuva de Confetes",
    motif: "confetti",
    aspect: "landscape",
  },
  {
    bg1: "#26201A",
    bg2: "#4A3B28",
    accent: "#E6C78B",
    glow: "#C99F54",
    label: "FOTO DEMONSTRAÇÃO · RETRATO",
    title: "Sorriso no Palco",
    motif: "portrait",
    aspect: "portrait",
  },
  {
    bg1: "#1B1B1F",
    bg2: "#33333C",
    accent: "#D6B06A",
    glow: "#B88B3E",
    label: "FOTO DEMONSTRAÇÃO · BECA",
    title: "Capelo ao Alto",
    motif: "cap",
    aspect: "landscape",
  },
  {
    bg1: "#281D1B",
    bg2: "#4A312C",
    accent: "#E3BE79",
    glow: "#C59148",
    label: "FOTO DEMONSTRAÇÃO · FAMÍLIA",
    title: "Pais e Professores",
    motif: "family",
    aspect: "landscape",
  },
  {
    bg1: "#191E21",
    bg2: "#2E393F",
    accent: "#DFBF82",
    glow: "#B88B3E",
    label: "FOTO DEMONSTRAÇÃO · CELEBRAÇÃO",
    title: "Brinde da Vitória",
    motif: "confetti",
    aspect: "portrait",
  },
  {
    bg1: "#18181B",
    bg2: "#382C1D",
    accent: "#E2C07E",
    glow: "#B88B3E",
    label: "FOTO DEMONSTRAÇÃO · ENCERRAMENTO",
    title: "Foto Oficial da Turma",
    motif: "stage",
    aspect: "landscape",
  },
];

export const INITIAL_DEMO_PHOTOS: EventPhoto[] = DEMO_PHOTOS_CONFIG.map(
  (config, index) => {
    const number = String(index + 1).padStart(2, "0");
    const dataUri = makeEditorialSvgDataUri(config, number);
    return {
      id: `demo-abc-${number}`,
      number,
      title: config.title,
      previewUrl: dataUri,
      downloadUrl: dataUri,
      aspectRatio: config.aspect,
      uploadedAt: "2026-12-16T09:00:00.000Z",
      hasBakedWatermark: false,
    };
  }
);

export const INITIAL_EVENTS: PhotoEvent[] = [
  {
    id: "evt-formatura-abc-2026",
    slug: "formatura-abc-turma-2026",
    name: "Formatura ABC — Turma 2026",
    date: "2026-12-15",
    location: "Ginásio Ferdinando Costa e Silva · Breves, PA",
    description:
      "Cobertura fotográfica completa da cerimônia, entrada dos formandos, juramento, entrega dos diplomas e momentos em família. Escolha suas favoritas e receba em alta resolução logo após o Pix.",
    coverUrl: DEMO_COVER_SVG,
    unitPrice: 15,
    tiers: [
      { minQty: 5, unitPrice: 12 },
      { minQty: 10, unitPrice: 10 },
    ],
    fullPackagePrice: 120,
    photos: INITIAL_DEMO_PHOTOS,
    createdAt: "2026-12-16T09:00:00.000Z",
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "CF-2026-1001",
    eventId: "evt-formatura-abc-2026",
    eventSlug: "formatura-abc-turma-2026",
    eventName: "Formatura ABC — Turma 2026",
    customerName: "Mariana Souza Oliveira",
    customerWhatsapp: "(91) 98842-1930",
    customerEmail: "mariana.oliveira@exemplo.com",
    photoIds: [
      "demo-abc-01",
      "demo-abc-02",
      "demo-abc-04",
      "demo-abc-06",
      "demo-abc-09",
    ],
    photoCount: 5,
    isFullPackage: false,
    unitPriceApplied: 12,
    subtotal: 75,
    discountAmount: 15,
    total: 60,
    status: "paid",
    pixCode:
      "00020126580014BR.GOV.BCB.PIX0136creativefotos.breves@creativemkt.net.br520400005303986540560.005802BR5924CREATIVE MARKETING DIGIT6006BREVES62160512CF202610016304A1B2",
    createdAt: "2026-12-17T14:22:00.000Z",
    paidAt: "2026-12-17T14:24:00.000Z",
  },
];
