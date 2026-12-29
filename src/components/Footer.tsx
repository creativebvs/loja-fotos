import Link from "next/link";
import { Camera, Mail, MapPin, MessageCircle } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-[#EAE5DC] bg-[#F4F0E8]/80 text-[#151414]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Marca & Dados Empresariais */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#18181B] text-[#B88B3E]">
                <Camera className="h-4 w-4" />
              </span>
              <div className="flex flex-col leading-none">
                <span className="font-serif text-base font-semibold">
                  Creative Fotos
                </span>
                <span className="mt-0.5 text-[10px] font-medium tracking-[0.16em] text-[#66615A] uppercase">
                  Creative Marketing Digital
                </span>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#66615A]">
              <strong className="font-semibold text-[#151414]">
                Creative Marketing Digital
              </strong>{" "}
              — Venda de Fotos Digitais de Eventos
            </p>

            <div className="space-y-1 text-xs text-[#66615A]">
              <p>
                <strong className="font-semibold text-[#151414]">CNPJ:</strong>{" "}
                68.560.057/0001-89
              </p>
              <p className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B88B3E]" />
                <span>Breves, Pará — Brasil</span>
              </p>
            </div>
          </div>

          {/* Atendimento */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.16em] text-[#151414] uppercase">
              Atendimento
            </h3>
            <ul className="space-y-2.5 text-xs text-[#66615A]">
              <li>
                <a
                  href="mailto:creativebvs@gmail.com"
                  className="inline-flex items-center gap-2 text-[#151414] no-underline transition-colors hover:text-[#B88B3E]"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#B88B3E]" />
                  <span>creativebvs@gmail.com</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/5591986212063"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#151414] no-underline transition-colors hover:text-[#B88B3E]"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0 text-[#B88B3E]" />
                  <span>WhatsApp: (91) 98621-2063</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Institucional */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.16em] text-[#151414] uppercase">
              Informações Legais
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/termos"
                  className="text-[#66615A] no-underline transition-colors hover:text-[#151414]"
                >
                  Termos de Uso e Entrega
                </Link>
              </li>
              <li>
                <Link
                  href="/privacidade"
                  className="text-[#66615A] no-underline transition-colors hover:text-[#151414]"
                >
                  Política de Privacidade
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[#E2DCD0] pt-6 text-center text-[11px] text-[#66615A] sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} Creative Marketing Digital · CNPJ
            68.560.057/0001-89
          </p>
          <p>Breves, Pará — Brasil · Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
