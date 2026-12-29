import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Creative Fotos | Creative Marketing Digital — Breves, PA",
  description:
    "Galeria oficial de venda de fotos de eventos da Creative Marketing Digital em Breves, PA. Escolha suas fotos e receba em alta qualidade após pagamento via Pix.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${playfair.variable} ${plusJakarta.variable}`}
    >
      <body className="min-h-screen bg-[#FAF8F5] text-[#151414] antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
