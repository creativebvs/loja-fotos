import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Mail, MessageCircle } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { STORE_CONTACT } from "@/lib/types";

export const metadata: Metadata = {
  title: "Termos de Uso e Entrega Digital | Creative Fotos",
  description:
    "Termos de Uso, condições de entrega digital imediata, licença de uso e política de reembolso da Creative Marketing Digital.",
};

export default function TermosPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF]">
      <Header />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#475569] no-underline hover:text-[#0F172A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Voltar para a loja</span>
        </Link>

        <article className="mt-6 border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-10">
          <h1 className="font-display text-3xl font-extrabold text-[#0F172A] sm:text-4xl">
            Termos de Uso, Entrega Digital e Reembolso
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            {STORE_CONTACT.company} · CNPJ {STORE_CONTACT.cnpj} · Dezembro de 2026
          </p>

          <div className="mt-8 space-y-6 text-base leading-relaxed text-[#0F172A]">
            <section>
              <h2 className="font-display text-xl font-bold">1. Objeto do serviço</h2>
              <p className="mt-2 text-[#475569]">
                A plataforma <strong className="text-[#0F172A]">Creative Fotos</strong>,
                operada por <strong className="text-[#0F172A]">{STORE_CONTACT.company}</strong>{" "}
                (CNPJ {STORE_CONTACT.cnpj}, Breves/PA), comercializa{" "}
                <strong className="text-[#0F172A]">arquivos digitais de fotografia</strong>{" "}
                produzidos em eventos como formaturas, festas, eventos esportivos e
                corporativos. Não há envio físico pelo correio.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold">2. Entrega digital imediata</h2>
              <p className="mt-2 text-[#475569]">
                As imagens exibidas na galeria possuem marca d&apos;água para escolha
                prévia. Assim que o pagamento via Pix é confirmado, os arquivos originais
                em <strong className="text-[#0F172A]">alta resolução e sem marca d&apos;água</strong>{" "}
                são liberados para download em seu link exclusivo de pedido.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold">3. Licença de uso</h2>
              <p className="mt-2 text-[#475569]">
                Ao adquirir fotografias, o cliente recebe licença não exclusiva de uso
                pessoal e familiar, permitindo baixar, compartilhar em redes sociais e
                realizar impressões para recordação própria. É proibida a revenda ou
                remoção da marca d&apos;água de imagens não adquiridas.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold">4. Reembolso e suporte</h2>
              <p className="mt-2 text-[#475569]">
                Por se tratar de produto digital de download imediato, recomendamos
                conferir as fotos selecionadas antes do pagamento. Em caso de compra em
                duplicidade, erro técnico ou arquivo corrompido, entre em contato em até 7
                dias para correção ou reembolso integral.
              </p>
            </section>

            <section className="border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <h2 className="font-display text-lg font-bold">5. Canais de suporte</h2>
              <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold">
                <a
                  href={`mailto:${STORE_CONTACT.email}`}
                  className="inline-flex items-center gap-2 text-[#0F172A] no-underline hover:underline"
                >
                  <Mail className="h-4 w-4 text-[#0f2429]" />
                  <span>{STORE_CONTACT.email}</span>
                </a>
                <a
                  href={STORE_CONTACT.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#0F172A] no-underline hover:underline"
                >
                  <MessageCircle className="h-4 w-4 text-[#0f2429]" />
                  <span className="tabular-nums">
                    WhatsApp: {STORE_CONTACT.whatsappDisplay}
                  </span>
                </a>
              </div>
            </section>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
