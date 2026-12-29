import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Mail, MessageCircle } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Termos de Uso e Entrega Digital | Creative Fotos",
  description:
    "Termos de Uso, condições de entrega digital imediata, licença de uso e política de reembolso da Creative Marketing Digital.",
};

export default function TermosPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5]">
      <Header />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#66615A] no-underline transition-colors hover:text-[#151414]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Voltar para a loja</span>
        </Link>

        <article className="mt-6 rounded-2xl border border-[#EAE5DC] bg-white p-6 sm:p-10">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B88B3E] uppercase">
            Creative Marketing Digital · CNPJ 68.560.057/0001-89
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#151414] sm:text-4xl">
            Termos de Uso, Entrega Digital e Reembolso
          </h1>
          <p className="mt-2 text-xs text-[#66615A]">
            Última atualização: dezembro de 2026
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#33302C]">
            <section>
              <h2 className="font-serif text-xl font-semibold text-[#151414]">
                1. Objeto do serviço
              </h2>
              <p className="mt-2">
                A plataforma <strong>Creative Fotos</strong>, operada por{" "}
                <strong>Creative Marketing Digital</strong> (CNPJ
                68.560.057/0001-89, Breves/PA), comercializa{" "}
                <strong>arquivos digitais de fotografia</strong> produzidos em
                eventos como formaturas, festas, eventos esportivos e
                corporativos. Não há envio de produto físico pelo correio.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-semibold text-[#151414]">
                2. Entrega digital imediata
              </h2>
              <p className="mt-2">
                As imagens exibidas na galeria pública possuem marca d&apos;água
                exclusivamente para proteção e escolha prévia. Assim que o
                pagamento via Pix é confirmado, os arquivos digitais originais em{" "}
                <strong>alta resolução e sem marca d&apos;água</strong> são
                liberados imediatamente para download na própria tela do pedido.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-semibold text-[#151414]">
                3. Licença de uso das fotografias
              </h2>
              <p className="mt-2">
                Ao adquirir uma ou mais fotografias, o cliente recebe uma{" "}
                <strong>licença não exclusiva de uso pessoal e familiar</strong>,
                permitindo baixar, guardar, compartilhar em redes sociais e
                realizar impressões para recordação própria. É proibida a
                revenda, distribuição comercial não autorizada ou remoção da
                marca d&apos;água de imagens não adquiridas.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-semibold text-[#151414]">
                4. Política de reembolso e cancelamento
              </h2>
              <p className="mt-2">
                Por se tratar de produto digital de consumo e download imediato,
                solicitamos que o cliente confira atentamente as fotos
                selecionadas antes de concluir o pagamento. Em caso de compra em
                duplicidade, erro técnico no download, arquivo corrompido ou
                divergência no pedido, entre em contato conosco em até 7 dias
                para correção imediata ou reembolso integral do valor pago.
              </p>
            </section>

            <section className="rounded-xl border border-[#EAE5DC] bg-[#FAF8F5] p-5">
              <h2 className="font-serif text-lg font-semibold text-[#151414]">
                5. Canais de suporte
              </h2>
              <p className="mt-1.5 text-xs text-[#66615A]">
                Para qualquer dúvida, reenvio de fotos ou solicitação de suporte:
              </p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold">
                <a
                  href="mailto:creativebvs@gmail.com"
                  className="inline-flex items-center gap-1.5 text-[#151414] no-underline hover:text-[#B88B3E]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#B88B3E]" />
                  <span>creativebvs@gmail.com</span>
                </a>
                <a
                  href="https://wa.me/5591986212063"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#151414] no-underline hover:text-[#B88B3E]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#B88B3E]" />
                  <span>WhatsApp: (91) 98621-2063</span>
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
