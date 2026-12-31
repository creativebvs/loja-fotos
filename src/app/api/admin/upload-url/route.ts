export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import crypto from "crypto";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getPresignedUploadUrl, isR2Configured } from "@/lib/r2";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }
  if (!isR2Configured()) {
    return NextResponse.json(
      { message: "Cloudflare R2 não configurado." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      eventId?: string;
      filename?: string;
      originalContentType?: string;
    };

    const eventId = body.eventId?.trim();
    if (!eventId) {
      return NextResponse.json(
        { message: "eventId é obrigatório." },
        { status: 400 }
      );
    }

    const photoId = crypto.randomUUID();
    const originalExt =
      body.filename?.toLowerCase().endsWith(".png") ? "png" : "jpg";
    const originalContentType =
      body.originalContentType === "image/png" ? "image/png" : "image/jpeg";

    const originalKey = `events/${eventId}/originals/${photoId}.${originalExt}`;
    const previewKey = `events/${eventId}/previews/${photoId}.jpg`;

    const [originalUploadUrl, previewUploadUrl] = await Promise.all([
      getPresignedUploadUrl(originalKey, originalContentType, 600),
      getPresignedUploadUrl(previewKey, "image/jpeg", 600),
    ]);

    return NextResponse.json({
      photoId,
      originalKey,
      previewKey,
      originalUploadUrl,
      previewUploadUrl,
    });
  } catch (error) {
    console.error("Erro ao gerar URLs assinadas de upload:", error);
    return NextResponse.json(
      { message: "Erro ao gerar URLs assinadas." },
      { status: 500 }
    );
  }
}
