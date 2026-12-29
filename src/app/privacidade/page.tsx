import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Mail, MessageCircle } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Política de Privacidade (LGPD) | Creative Fotos",
  description:
    "Política de Privacidade e tratamento de dados pessoais da Creative Marketing Digital conforme a LGPD.",
};

export default function PrivacidadePage() {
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
            Conformidade LGPD · Lei nº 13.709/2018
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[#151414] sm:text-4xl">
            Política de Privacidade
          </h1>
          <p className="mt-2 text-xs text-[#66615A]">
            Última atualização: dezembro de 2026
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#33302C]">
            <section>
              <h2 className="font-serif text-xl font-semibold text-[#151414]">
                1. Controlador dos dados
              </h2>
              <p className="mt-2">
                Os dados pessoais coletados nesta plataforma são tratados por{" "}
                <strong>Creative Marketing Digital</strong>, inscrita no CNPJ
                sob o nº <strong>68.560.057/0001-89</strong>, com sede em{" "}
                <strong>Breves, Pará — Brasil</strong>.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-semibold text-[#151414]">
                2. Quais dados coletamos e para que finalidade
              </h2>
              <p className="mt-2">
                No momento da compra, solicitamos apenas as informações
                indispensáveis para concluir o pedido:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>
                  <strong>Nome completo:</strong> identificação do comprador no
                  pedido e comprovante.
                </li>
                <li>
                  <strong>E-mail:</strong> comunicação relacionada à compra,
                  confirmação e suporte para download das fotos.
                </li>
                <li>
                  <strong>WhatsApp:</strong> atendimento ágil e auxílio na
                  entrega ou recuperação dos arquivos adquiridos.
                </li>
              </ul>
              <p className="mt-2">
                Esses dados são utilizados{" "}
                <strong>
                  exclusivamente para identificação do pedido, processamento do
                  pagamento e entrega das fotos
                </strong>
                , não sendo vendidos ou cedidos a terceiros para fins de
                marketing.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-semibold text-[#151414]">
                3. Armazenamento e segurança
              </h2>
              <p className="mt-2">
                Adotamos medidas técnicas e administrativas para proteger os
                dados contra acesso não autorizado, perda ou uso indevido. O
                pagamento é processado por intermediadores financeiros
                autorizados, e nossa plataforma não armazena dados bancários ou
                senhas financeiras dos clientes.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-xl font-semibold text-[#151414]">
                4. Direitos do titular (LGPD)
              </h2>
              <p className="mt-2">
                Você pode solicitar a qualquer momento a confirmação, correção,
                atualização ou exclusão dos seus dados pessoais (e também
                solicitar a retirada de imagem própria das galerias públicas, se
                aplicável) através dos nossos canais oficiais abaixo.
              </p>
            </section>

            <section className="rounded-xl border border-[#EAE5DC] bg-[#FAF8F5] p-5">
              <h2 className="font-serif text-lg font-semibold text-[#151414]">
                5. Contato do encarregado de dados
              </h2>
              <p className="mt-1.5 text-xs text-[#66615A]">
                Creative Marketing Digital · CNPJ 68.560.057/0001-89 · Breves,
                PA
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
