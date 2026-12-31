import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Mail, MessageCircle } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { STORE_CONTACT } from "@/lib/types";

export const metadata: Metadata = {
  title: "Política de Privacidade (LGPD) | Creative Fotos",
  description:
    "Política de Privacidade e tratamento de dados pessoais da Creative Marketing Digital conforme a LGPD.",
};

export default function PrivacidadePage() {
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
            Política de Privacidade (LGPD)
          </h1>
          <p className="mt-2 text-sm text-[#475569]">
            Lei nº 13.709/2018 · Última atualização: dezembro de 2026
          </p>

          <div className="mt-8 space-y-6 text-base leading-relaxed text-[#0F172A]">
            <section>
              <h2 className="font-display text-xl font-bold">1. Controlador dos dados</h2>
              <p className="mt-2 text-[#475569]">
                Os dados pessoais coletados nesta plataforma são tratados por{" "}
                <strong className="text-[#0F172A]">{STORE_CONTACT.company}</strong>,
                inscrita no CNPJ sob o nº{" "}
                <strong className="text-[#0F172A] tabular-nums">{STORE_CONTACT.cnpj}</strong>,
                com sede em <strong className="text-[#0F172A]">{STORE_CONTACT.location}</strong>.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold">2. Finalidade dos dados</h2>
              <p className="mt-2 text-[#475569]">
                Solicitamos apenas nome completo, e-mail e WhatsApp para identificação do
                pedido, envio de comprovante, suporte e entrega das fotos digitais
                adquiridas. Esses dados não são vendidos nem compartilhados para fins de
                marketing de terceiros.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold">3. Segurança e pagamento</h2>
              <p className="mt-2 text-[#475569]">
                Adotamos medidas técnicas para proteção dos dados e URLs assinadas
                temporárias para download seguro dos arquivos originais. Não armazenamos
                dados bancários ou senhas financeiras.
              </p>
            </section>

            <section>
              <h2 className="font-display text-xl font-bold">4. Direitos do titular</h2>
              <p className="mt-2 text-[#475569]">
                Você pode solicitar a confirmação, correção ou exclusão de seus dados
                pessoais (ou retirada de imagem própria das galerias) através dos canais
                oficiais abaixo.
              </p>
            </section>

            <section className="border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <h2 className="font-display text-lg font-bold">5. Contato do encarregado</h2>
              <p className="mt-1 text-sm text-[#475569]">
                {STORE_CONTACT.company} · CNPJ {STORE_CONTACT.cnpj} · Breves, PA
              </p>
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
