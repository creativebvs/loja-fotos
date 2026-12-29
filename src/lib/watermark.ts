export type WatermarkedResult = {
  fileName: string;
  originalUrl: string;
  previewUrl: string;
  width: number;
  height: number;
  aspectRatio: "landscape" | "portrait" | "square";
};

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Não foi possível carregar a imagem."));
    img.src = src;
  });
}

/**
 * Redimensiona a imagem (máx. 1200px de largura) e grava a marca d'água diagonal
 * "CREATIVE" diretamente nos pixels via HTML5 Canvas.
 */
export async function generateWatermarkedPreview(
  file: File,
  watermarkText = "CREATIVE"
): Promise<WatermarkedResult> {
  const originalUrl = await readFileAsDataUrl(file);
  const img = await loadImage(originalUrl);

  const maxWidth = 1200;
  const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
  const width = Math.round(img.naturalWidth * scale);
  const height = Math.round(img.naturalHeight * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Contexto 2D do canvas não disponível.");
  }

  // Desenha a foto redimensionada
  ctx.drawImage(img, 0, 0, width, height);

  // Grava a marca d'água diagonal translúcida nos pixels
  ctx.save();
  const fontSize = Math.max(22, Math.round(width * 0.048));
  ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Rotaciona o canvas em -30 graus
  ctx.translate(width / 2, height / 2);
  ctx.rotate((-30 * Math.PI) / 180);

  const stepX = Math.max(220, Math.round(fontSize * 6.4));
  const stepY = Math.max(130, Math.round(fontSize * 3.8));
  const diag = Math.sqrt(width * width + height * height);

  for (let y = -diag; y <= diag; y += stepY) {
    for (let x = -diag; x <= diag; x += stepX) {
      const offsetX = Math.round(y / stepY) % 2 === 0 ? 0 : stepX / 2;

      // Sombra sutil escura para garantir leitura em áreas claras
      ctx.fillStyle = "rgba(21, 20, 20, 0.24)";
      ctx.fillText(watermarkText, x + offsetX + 2, y + 2);

      // Texto principal branco translúcido
      ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
      ctx.fillText(watermarkText, x + offsetX, y);

      // Linha fina editorial sutil abaixo do texto
      const subFont = Math.max(10, Math.round(fontSize * 0.24));
      ctx.font = `600 ${subFont}px "Plus Jakarta Sans", Arial, sans-serif`;
      ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
      ctx.fillText("MARKETING DIGITAL", x + offsetX, y + fontSize * 0.62);
      ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", Arial, sans-serif`;
    }
  }

  ctx.restore();

  // Selo discreto no rodapé
  ctx.save();
  const badgeFont = Math.max(11, Math.round(width * 0.015));
  ctx.font = `600 ${badgeFont}px "Plus Jakarta Sans", Arial, sans-serif`;
  ctx.fillStyle = "rgba(24, 24, 27, 0.55)";
  const padX = Math.round(badgeFont * 1.1);
  const padY = Math.round(badgeFont * 0.55);
  const label = "PRÉVIA PROTEGIDA · CREATIVE FOTOS";
  const textWidth = ctx.measureText(label).width;
  const boxW = textWidth + padX * 2;
  const boxH = badgeFont + padY * 2;
  ctx.fillRect(width - boxW - 18, height - boxH - 18, boxW, boxH);
  ctx.fillStyle = "#FAF8F5";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(label, width - boxW - 18 + padX, height - boxH / 2 - 18);
  ctx.restore();

  const previewUrl = canvas.toDataURL("image/jpeg", 0.8);

  const ratio = width / height;
  const aspectRatio: "landscape" | "portrait" | "square" =
    ratio > 1.15 ? "landscape" : ratio < 0.85 ? "portrait" : "square";

  return {
    fileName: file.name,
    originalUrl,
    previewUrl,
    width,
    height,
    aspectRatio,
  };
}

export function generateSimulatedPixCode(orderId: string, amount: number): string {
  const formattedAmount = amount.toFixed(2);
  const cleanId = orderId.replace(/[^A-Z0-9]/gi, "").slice(0, 12).toUpperCase();
  return `00020126580014BR.GOV.BCB.PIX0136creativefotos.breves@creativemkt.net.br520400005303986540${String(
    formattedAmount.length
  ).padStart(2, "0")}${formattedAmount}5802BR5924CREATIVE MARKETING DIGIT6006BREVES62160512${cleanId}6304A1B2`;
}

export function triggerPhotoDownload(dataUrl: string, fileName: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
