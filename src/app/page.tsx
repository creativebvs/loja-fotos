"use client";

import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Check,
  Download,
  Images,
  Mail,
  MapPin,
  MessageCircle,
  QrCode,
  Sparkles,
  Tag,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useStore } from "@/components/StoreProvider";
import { formatBRL, formatDateBR, getLowestUnitPrice } from "@/lib/pricing";

const REFERENCE_PRICES = [
  {
    label: "Foto avulsa",
    price: "R$ 15,00",
    detail: "por foto",
    badge: null,
    highlight: false,
  },
  {
    label: "A partir de 5 fotos",
    price: "R$ 12,00",
    detail: "cada foto",
    badge: "20% de desconto",
    highlight: false,
  },
  {
    label: "A partir de 10 fotos",
    price: "R$ 10,00",
    detail: "cada foto",
    badge: "33% de desconto",
    highlight: true,
  },
  {
    label: "Pacote completo",
    price: "R$ 120,00",
    detail: "a partir de · todas do evento",
    badge: "Melhor custo-benefício",
    highlight: false,
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Escolha o evento e selecione as fotos",
    description:
      "Navegue pela galeria com prévia protegida e adicione suas fotos favoritas ao carrinho.",
    icon: Images,
  },
  {
    step: "02",
    title: "Pague online via Pix",
    description:
      "Finalize o pedido na mesma tela com desconto progressivo aplicado automaticamente.",
    icon: QrCode,
  },
  {
    step: "03",
    title: "Baixe os arquivos originais",
    description:
      "Receba liberação imediata para baixar suas fotos em alta resolução e sem marca d'água.",
    icon: Download,
  },
];

export default function HomePage() {
  const { events } = useStore();

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5]">
      <Header />

      <main className="flex-1">
        {/* Hero editorial */}
        <section className="mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 sm:pt-16 sm:pb-12 lg:px-8">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-[#B88B3E] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Creative Marketing Digital · Breves, PA</span>
            </p>
            <h1 className="mt-3 font-serif text-4xl leading-[1.1] font-semibold tracking-tight text-[#151414] sm:text-5xl">
              Venda online de fotos digitais de eventos em alta resolução.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#66615A] sm:text-base">
              Registros oficiais de <strong>formaturas, festas, eventos esportivos e corporativos</strong>.
              Escolha suas fotos favoritas e receba entrega digital imediata dos
              arquivos originais sem marca d&apos;água após o pagamento via Pix.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="#eventos"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#18181B] px-6 text-xs font-semibold text-[#FAF8F5] no-underline transition-colors hover:bg-[#27272A]"
              >
                <span>Ver eventos disponíveis</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#B88B3E]" />
              </a>
              <a
                href="#precos"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#DCD5C9] bg-white px-5 text-xs font-semibold text-[#151414] no-underline transition-colors hover:border-[#B88B3E]"
              >
                <Tag className="h-3.5 w-3.5 text-[#B88B3E]" />
                <span>Preços e pacotes</span>
              </a>
            </div>
          </div>
        </section>

        {/* Lista de eventos */}
        <section id="eventos" className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between border-b border-[#EAE5DC] pb-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#151414]">
                Eventos disponíveis
              </h2>
              <p className="mt-0.5 text-xs text-[#66615A]">
                {events.length}{" "}
                {events.length === 1
                  ? "galeria publicada"
                  : "galerias publicadas"}
              </p>
            </div>
          </div>

          {events.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8D1C4] bg-white p-12 text-center">
              <p className="font-serif text-xl text-[#151414]">
                Nenhum evento publicado ainda.
              </p>
              <Link
                href="/admin"
                className="mt-4 inline-flex h-10 items-center rounded-full bg-[#18181B] px-5 text-xs font-semibold text-white no-underline"
              >
                Criar primeiro evento no /admin
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => {
                const lowestPrice = getLowestUnitPrice(event);
                return (
                  <Link
                    key={event.id}
                    href={`/evento/${event.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAE5DC] bg-white text-[#151414] no-underline transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4C7B2] hover:shadow-lg"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#18181B]">
                      <img
                        src={event.coverUrl}
                        alt={event.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#18181B]/78 px-3 py-1 text-[11px] font-semibold text-[#FAF8F5] backdrop-blur">
                        <Images className="h-3.5 w-3.5 text-[#B88B3E]" />
                        <span>{event.photos.length} fotos</span>
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#66615A]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#B88B3E]" />
                          <span>{formatDateBR(event.date)}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#B88B3E]" />
                          <span className="truncate">{event.location}</span>
                        </span>
                      </div>

                      <h3 className="mt-2.5 font-serif text-xl font-semibold text-[#151414] transition-colors group-hover:text-[#9E732B]">
                        {event.name}
                      </h3>

                      <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#F0ECE4] pt-4">
                        <div className="mt-3">
                          <p className="text-[11px] font-medium text-[#66615A]">
                            A partir de
                          </p>
                          <p className="text-lg font-bold text-[#151414]">
                            {formatBRL(lowestPrice)}
                            <span className="text-xs font-medium text-[#66615A]">
                              /foto
                            </span>
                          </p>
                        </div>

                        <span className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#18181B] px-4 text-xs font-semibold text-[#FAF8F5] transition-colors group-hover:bg-[#B88B3E]">
                          <span>Ver fotos</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Como funciona */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-6">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B88B3E] uppercase">
              Simples e imediato
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#151414] sm:text-3xl">
              Como funciona
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map(({ step, title, description, icon: Icon }) => (
              <div
                key={step}
                className="flex flex-col rounded-2xl border border-[#EAE5DC] bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5EFE4] text-[#B88B3E]">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <span className="font-serif text-2xl font-semibold text-[#DCD5C9]">
                    {step}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#151414]">
                  {title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#66615A]">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Preços e Pacotes */}
        <section id="precos" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-6">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B88B3E] uppercase">
              Valores de referência
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold text-[#151414] sm:text-3xl">
              Preços e Pacotes
            </h2>
            <p className="mt-1 text-xs text-[#66615A]">
              Quanto mais fotos você selecionar no evento, maior o desconto
              automático no carrinho.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {REFERENCE_PRICES.map((item) => (
              <div
                key={item.label}
                className={`flex flex-col rounded-2xl border p-5 transition-all ${
                  item.highlight
                    ? "border-[#B88B3E] bg-[#18181B] text-[#FAF8F5] shadow-md"
                    : "border-[#EAE5DC] bg-white text-[#151414]"
                }`}
              >
                <div className="flex min-h-[24px] items-center justify-between gap-2">
                  <span
                    className={`text-xs font-semibold ${
                      item.highlight ? "text-[#E2DDD4]" : "text-[#66615A]"
                    }`}
                  >
                    {item.label}
                  </span>
                  {item.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        item.highlight
                          ? "bg-[#B88B3E] text-white"
                          : "bg-[#F5EFE4] text-[#7D5B20]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>

                <p className="mt-4 font-serif text-3xl font-bold">
                  {item.price}
                </p>
                <p
                  className={`mt-1 text-xs ${
                    item.highlight ? "text-[#CFC9BE]" : "text-[#66615A]"
                  }`}
                >
                  {item.detail}
                </p>

                <div
                  className={`mt-4 flex items-center gap-1.5 border-t pt-3 text-[11px] ${
                    item.highlight
                      ? "border-white/10 text-[#E2DDD4]"
                      : "border-[#F0ECE4] text-[#66615A]"
                  }`}
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#B88B3E]" />
                  <span>Arquivo digital sem marca d&apos;água</span>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-3 text-center text-[11px] text-[#66615A] sm:text-left">
            * Os valores exibidos acima são referências gerais e podem variar
            conforme o evento selecionado.
          </p>
        </section>

        {/* Contato rápido */}
        <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#EAE5DC] bg-white p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#B88B3E] uppercase">
                Atendimento direto
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-[#151414]">
                Precisa de ajuda com seu pedido?
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#66615A] sm:text-sm">
                Nossa equipe em Breves/PA atende pelo WhatsApp e e-mail para
                suporte em pedidos, dúvidas sobre pacotes e cobertura de novos
                eventos.
              </p>
            </div>

            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
              <a
                href="https://wa.me/5591986212063"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#B88B3E] px-5 text-xs font-semibold text-white no-underline transition-colors hover:bg-[#A17730]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp (91) 98621-2063</span>
              </a>

              <a
                href="mailto:creativebvs@gmail.com"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#18181B] bg-white px-5 text-xs font-semibold text-[#151414] no-underline transition-colors hover:bg-[#18181B] hover:text-[#FAF8F5]"
              >
                <Mail className="h-4 w-4" />
                <span>creativebvs@gmail.com</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
