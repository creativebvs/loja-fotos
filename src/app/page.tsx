import Link from "next/link";
import { Calendar, Images, Mail, MapPin, MessageCircle } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { listPublishedEvents } from "@/lib/events-data";
import { formatBRL, formatDateBR, getLowestUnitPrice } from "@/lib/pricing";
import { STORE_CONTACT } from "@/lib/types";

export const dynamic = "force-dynamic";

const FAQ_ITEMS = [
  {
    q: "Quando sai a marca d'água das fotos?",
    a: "Assim que o pagamento via Pix é confirmado, a marca d'água é removida e você baixa os arquivos originais em alta resolução na sua página de pedido.",
  },
  {
    q: "Por quanto tempo o link de download fica disponível?",
    a: "Seu link exclusivo em /pedido/[token] permanece disponível para acessar suas fotos e gerar novos links de download sempre que precisar. Recomendamos salvar os arquivos no celular ou computador.",
  },
  {
    q: "Qual o formato e a qualidade das fotos?",
    a: "As fotos são entregues no formato JPG original em alta resolução, prontas para postar nas redes sociais, guardar ou imprimir.",
  },
];

export default async function HomePage() {
  const events = await listPublishedEvents();

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF]">
      <Header />

      <main className="flex-1">
        {/* Hero compacto na cor da marca */}
        <section className="border-b border-[#214750] bg-[#0f2429] text-[#f4f7f6]">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
            <h1 className="font-display max-w-3xl text-3xl leading-[1.15] font-extrabold tracking-tight text-[#f4f7f6] sm:text-5xl">
              Fotos oficiais de eventos em alta resolução, prontas para baixar.
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#8ba2a7]">
              Venda online de fotos digitais de formaturas, festas, eventos
              esportivos e corporativos em Breves, PA. Entrega imediata após
              pagamento via Pix, sem precisar criar conta.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#eventos"
                className="inline-flex h-12 items-center bg-[#ffb730] px-6 text-base font-bold text-[#0a1a1e] no-underline transition-colors hover:bg-[#e5a122]"
              >
                Ver eventos disponíveis
              </a>
              <a
                href="#precos"
                className="inline-flex h-12 items-center border border-[#214750] bg-[#142e34] px-6 text-base font-semibold text-[#f4f7f6] no-underline transition-colors hover:border-[#ffb730]"
              >
                Preços e pacotes
              </a>
            </div>
          </div>
        </section>

        {/* Grade de eventos em fundo branco */}
        <section id="eventos" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 border-b border-[#E2E8F0] pb-4">
            <h2 className="font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
              Eventos disponíveis
            </h2>
            <p className="tabular-nums mt-1 text-sm text-[#475569]">
              {events.length}{" "}
              {events.length === 1 ? "evento publicado" : "eventos publicados"}
            </p>
          </div>

          {events.length === 0 ? (
            <div className="border border-[#E2E8F0] bg-[#F8FAFC] p-12 text-center">
              <p className="font-display text-xl font-bold text-[#0F172A]">
                Nenhum evento publicado no momento.
              </p>
              <p className="mt-2 text-sm text-[#475569]">
                Acesse a Área do Fotógrafo para criar seu primeiro evento.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => {
                const lowest = getLowestUnitPrice({
                  price_single: event.price_single,
                  price_tier5: event.price_tier5,
                  price_tier10: event.price_tier10,
                  price_full_package: event.price_full_package,
                  totalPhotos: event.photo_count,
                });

                return (
                  <Link
                    key={event.id}
                    href={`/evento/${event.slug}`}
                    className="group flex flex-col border border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] no-underline transition-colors hover:border-[#0f2429]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0f2429]">
                      <img
                        src={event.cover_url}
                        alt={event.title}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-display text-xl font-bold text-[#0F172A] group-hover:underline">
                        {event.title}
                      </h3>

                      <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#475569]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-4 w-4 shrink-0 text-[#0f2429]" />
                          {formatDateBR(event.event_date)}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-4 w-4 shrink-0 text-[#0f2429]" />
                          {event.location}
                        </span>
                      </p>

                      <p className="tabular-nums mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-[#475569]">
                        <Images className="h-4 w-4 text-[#0f2429]" />
                        <span>{event.photo_count} fotos</span>
                      </p>

                      <p className="tabular-nums mt-auto border-t border-[#E2E8F0] pt-4 text-sm font-semibold text-[#0F172A]">
                        A partir de {formatBRL(lowest)}/foto
                        {event.price_full_package > 0 && (
                          <span className="text-[#475569]">
                            {" "}
                            · Pacote completo {formatBRL(event.price_full_package)}
                          </span>
                        )}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Como funciona */}
        <section className="border-y border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
              Como funciona
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              <div className="border border-[#E2E8F0] bg-white p-6">
                <p className="font-display tabular-nums text-2xl font-extrabold text-[#ffb730]">
                  01
                </p>
                <h3 className="font-display mt-2 text-lg font-bold text-[#0F172A]">
                  Escolha o evento e selecione as fotos
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                  Toque nas fotos para ampliar ou use o botão de seleção rápida
                  no canto da miniatura.
                </p>
              </div>

              <div className="border border-[#E2E8F0] bg-white p-6">
                <p className="font-display tabular-nums text-2xl font-extrabold text-[#ffb730]">
                  02
                </p>
                <h3 className="font-display mt-2 text-lg font-bold text-[#0F172A]">
                  Pague online via Pix
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                  O desconto progressivo é calculado na hora. Copie o código Pix
                  ou escaneie o QR Code no app do banco.
                </p>
              </div>

              <div className="border border-[#E2E8F0] bg-white p-6">
                <p className="font-display tabular-nums text-2xl font-extrabold text-[#ffb730]">
                  03
                </p>
                <h3 className="font-display mt-2 text-lg font-bold text-[#0F172A]">
                  Baixe os arquivos originais
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                  Após a confirmação do pagamento, baixe cada foto em alta
                  resolução e sem marca d&apos;água.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Preços e Pacotes */}
        <section id="precos" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
            Preços e Pacotes
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Valores de referência. Podem variar conforme o evento.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-[#E2E8F0] bg-white p-5">
              <p className="text-sm font-semibold text-[#475569]">Foto avulsa</p>
              <p className="font-display tabular-nums mt-2 text-3xl font-extrabold text-[#0F172A]">
                R$ 15,00
              </p>
              <p className="mt-1 text-sm text-[#475569]">1 a 4 fotos</p>
            </div>

            <div className="border border-[#E2E8F0] bg-white p-5">
              <p className="text-sm font-semibold text-[#475569]">
                A partir de 5 fotos
              </p>
              <p className="font-display tabular-nums mt-2 text-3xl font-extrabold text-[#0F172A]">
                R$ 12,00
              </p>
              <p className="mt-1 text-sm text-[#475569]">cada · 20% de desconto</p>
            </div>

            <div className="border-2 border-[#0f2429] bg-[#0f2429] p-5 text-[#f4f7f6]">
              <p className="text-sm font-semibold text-[#ffb730]">
                A partir de 10 fotos
              </p>
              <p className="font-display tabular-nums mt-2 text-3xl font-extrabold text-[#f4f7f6]">
                R$ 10,00
              </p>
              <p className="mt-1 text-sm text-[#8ba2a7]">cada · 33% de desconto</p>
            </div>

            <div className="border border-[#E2E8F0] bg-[#F8FAFC] p-5">
              <p className="text-sm font-semibold text-[#475569]">
                Pacote completo
              </p>
              <p className="font-display tabular-nums mt-2 text-3xl font-extrabold text-[#0F172A]">
                R$ 120,00
              </p>
              <p className="mt-1 text-sm text-[#475569]">
                a partir de · todas do evento
              </p>
            </div>
          </div>
        </section>

        {/* FAQ curto */}
        <section className="border-t border-[#E2E8F0] bg-[#F8FAFC]">
          <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-bold text-[#0F172A] sm:text-3xl">
              Perguntas frequentes
            </h2>

            <div className="mt-6 divide-y divide-[#E2E8F0] border border-[#E2E8F0] bg-white">
              {FAQ_ITEMS.map((item) => (
                <div key={item.q} className="p-5">
                  <h3 className="font-display text-base font-bold text-[#0F172A]">
                    {item.q}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contato rápido */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 border border-[#E2E8F0] bg-white p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                Precisa de ajuda com seu pedido?
              </h2>
              <p className="mt-1 text-sm text-[#475569]">
                Atendimento direto da nossa equipe em Breves, Pará.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <a
                href={STORE_CONTACT.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 bg-[#ffb730] px-5 text-sm font-bold text-[#0a1a1e] no-underline hover:bg-[#e5a122]"
              >
                <MessageCircle className="h-4 w-4" />
                <span className="tabular-nums">
                  WhatsApp {STORE_CONTACT.whatsappDisplay}
                </span>
              </a>

              <a
                href={`mailto:${STORE_CONTACT.email}`}
                className="inline-flex h-12 items-center justify-center gap-2 border border-[#0f2429] bg-white px-5 text-sm font-semibold text-[#0f2429] no-underline hover:bg-[#0f2429] hover:text-[#f4f7f6]"
              >
                <Mail className="h-4 w-4" />
                <span>{STORE_CONTACT.email}</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
