export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { NextResponse } from "next/server";
import { getPresignedViewUrl, isR2Configured } from "@/lib/r2";

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string[] }> }
) {
  try {
    if (!isR2Configured()) {
      return NextResponse.json(
        { message: "Cloudflare R2 não configurado." },
        { status: 503 }
      );
    }

    const { key } = await context.params;
    const objectKey = key.map((part) => decodeURIComponent(part)).join("/");

    // Bloqueia acesso direto aos arquivos originais por esta rota pública
    if (!objectKey || objectKey.includes("/originals/") || objectKey.includes("..")) {
      return NextResponse.json(
        { message: "Acesso negado." },
        { status: 403 }
      );
    }

    const signedUrl = await getPresignedViewUrl(objectKey, 3600);
    return NextResponse.redirect(signedUrl, {
      status: 302,
      headers: {
        "Cache-Control": "public, max-age=1800, s-maxage=1800",
      },
    });
  } catch (error) {
    console.error("Erro ao gerar URL da prévia:", error);
    return NextResponse.json(
      { message: "Não foi possível carregar a prévia." },
      { status: 500 }
    );
  }
}
