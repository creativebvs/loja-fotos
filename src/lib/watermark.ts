export type WatermarkedUploadPayload = {
  fileName: string;
  originalBlob: Blob;
  previewBlob: Blob;
  previewObjectUrl: string;
  width: number;
  height: number;
};

function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Não foi possível ler a imagem "${file.name}".`));
    };
    img.src = objectUrl;
  });
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Falha ao gerar prévia JPEG da imagem."));
          return;
        }
        resolve(blob);
      },
      "image/jpeg",
      quality
    );
  });
}

/**
 * Gera a versão de prévia leve (máx. 1400px, JPEG 82%) com marca d'água diagonal
 * "CREATIVE MARKETING DIGITAL" em 22% de opacidade deslocada da linha central dos olhos.
 */
export async function generateUploadPreview(
  file: File,
  watermarkText = "CREATIVE MARKETING DIGITAL"
): Promise<WatermarkedUploadPayload> {
  const img = await loadImageFromFile(file);

  const maxWidth = 1400;
  const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Contexto 2D do canvas indisponível neste navegador.");
  }

  ctx.drawImage(img, 0, 0, width, height);

  // Marca d'água diagonal em 22% de opacidade, deslocada do terço superior (olhos)
  ctx.save();
  const fontSize = Math.max(16, Math.round(width * 0.028));
  ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Move levemente o eixo para baixo para evitar sobrepor exatamente a faixa dos olhos
  ctx.translate(width * 0.5, height * 0.62);
  ctx.rotate((-28 * Math.PI) / 180);

  const stepX = Math.max(280, Math.round(fontSize * 16));
  const stepY = Math.max(155, Math.round(fontSize * 6.5));
  const diag = Math.sqrt(width * width + height * height);

  for (let y = -diag; y <= diag; y += stepY) {
    const rowIndex = Math.round(y / stepY);
    for (let x = -diag; x <= diag; x += stepX) {
      const offsetX = rowIndex % 2 === 0 ? 0 : stepX * 0.5;
      ctx.fillStyle = "rgba(15, 23, 42, 0.14)";
      ctx.fillText(watermarkText, x + offsetX + 1.5, y + 1.5);
      ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
      ctx.fillText(watermarkText, x + offsetX, y);
    }
  }
  ctx.restore();

  // Assinatura discreta no canto inferior direito
  ctx.save();
  const badgeFont = Math.max(11, Math.round(width * 0.013));
  ctx.font = `600 ${badgeFont}px "Inter", Arial, sans-serif`;
  const label = "PRÉVIA · CREATIVE FOTOS";
  const textW = ctx.measureText(label).width;
  const padX = Math.round(badgeFont * 0.9);
  const padY = Math.round(badgeFont * 0.5);
  const boxW = textW + padX * 2;
  const boxH = badgeFont + padY * 2;
  ctx.fillStyle = "rgba(10, 24, 28, 0.62)";
  ctx.fillRect(width - boxW - 14, height - boxH - 14, boxW, boxH);
  ctx.fillStyle = "#f4f7f6";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(label, width - boxW - 14 + padX, height - boxH / 2 - 14);
  ctx.restore();

  const previewBlob = await canvasToJpegBlob(canvas, 0.82);
  const previewObjectUrl = URL.createObjectURL(previewBlob);

  return {
    fileName: file.name,
    originalBlob: file,
    previewBlob,
    previewObjectUrl,
    width: img.naturalWidth,
    height: img.naturalHeight,
  };
}

export function generateSimulatedPixCopyPaste(
  orderCode: string,
  amount: number
): string {
  const formatted = amount.toFixed(2);
  const cleanCode = orderCode
    .replace(/[^A-Z0-9]/gi, "")
    .slice(0, 14)
    .toUpperCase();
  return `00020126580014BR.GOV.BCB.PIX0136creativebvs@gmail.com520400005303986540${String(
    formatted.length
  ).padStart(2, "0")}${formatted}5802BR5924CREATIVE MARKETING DIGIT6006BREVES62180514${cleanCode}6304C91A`;
}
