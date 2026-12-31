import Link from "next/link";
import { Mail, MapPin, MessageCircle } from "lucide-react";
import { STORE_CONTACT } from "@/lib/types";
import { CreativeLogo } from "./CreativeLogo";

export function Footer() {
  return (
    <footer className="border-t border-[#214750] bg-[#0a181c] text-[#f4f7f6]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Marca e dados empresariais */}
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-flex items-center no-underline"
              aria-label="Creative Fotos"
            >
              <CreativeLogo variant="white" />
            </Link>

            <p className="text-sm leading-relaxed text-[#8ba2a7]">
              <strong className="font-semibold text-[#f4f7f6]">
                {STORE_CONTACT.company}
              </strong>{" "}
              — Venda de Fotos Digitais de Eventos
            </p>

            <div className="space-y-1.5 text-sm text-[#8ba2a7]">
              <p className="tabular-nums">
                <strong className="font-semibold text-[#f4f7f6]">CNPJ:</strong>{" "}
                {STORE_CONTACT.cnpj}
              </p>
              <p className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-[#ffb730]" />
                <span>{STORE_CONTACT.location}</span>
              </p>
            </div>
          </div>

          {/* Atendimento */}
          <div className="space-y-3">
            <h2 className="font-display text-sm font-bold text-[#f4f7f6]">
              Atendimento
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={`mailto:${STORE_CONTACT.email}`}
                  className="inline-flex items-center gap-2 text-[#f4f7f6] no-underline transition-colors hover:text-[#ffb730]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#ffb730]" />
                  <span>{STORE_CONTACT.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={STORE_CONTACT.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#f4f7f6] no-underline transition-colors hover:text-[#ffb730]"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#ffb730]" />
                  <span className="tabular-nums">
                    WhatsApp: {STORE_CONTACT.whatsappDisplay}
                  </span>
                </a>
              </li>
            </ul>
          </div>

          {/* Informações legais */}
          <div className="space-y-3">
            <h2 className="font-display text-sm font-bold text-[#f4f7f6]">
              Informações legais
            </h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/termos"
                  className="text-[#8ba2a7] no-underline transition-colors hover:text-[#ffb730]"
                >
                  Termos de Uso e Entrega
                </Link>
              </li>
              <li>
                <Link
                  href="/privacidade"
                  className="text-[#8ba2a7] no-underline transition-colors hover:text-[#ffb730]"
                >
                  Política de Privacidade
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-[#214750] pt-6 text-sm text-[#8ba2a7] sm:flex-row sm:items-center">
          <p className="tabular-nums">
            © {new Date().getFullYear()} {STORE_CONTACT.company} · CNPJ{" "}
            {STORE_CONTACT.cnpj}
          </p>
          <p>{STORE_CONTACT.location}</p>
        </div>
      </div>
    </footer>
  );
}
