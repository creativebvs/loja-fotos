import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { EventGalleryClient } from "@/components/EventGalleryClient";
import { getPublishedEventBySlug } from "@/lib/events-data";

export const dynamic = "force-dynamic";

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getPublishedEventBySlug(slug);

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF]">
      <Header />
      <div className="flex-1">
        {event ? (
          <EventGalleryClient event={event} />
        ) : (
          <main className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
            <h1 className="font-display text-3xl font-bold text-[#0F172A]">
              Evento não encontrado
            </h1>
            <p className="mt-2 text-base text-[#475569]">
              Este evento pode estar oculto ou o link está incorreto.
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex h-12 items-center gap-2 bg-[#0f2429] px-6 text-base font-semibold text-[#f4f7f6] no-underline hover:bg-[#142e34]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Voltar para eventos</span>
            </Link>
          </main>
        )}
      </div>
      <Footer />
    </div>
  );
}
