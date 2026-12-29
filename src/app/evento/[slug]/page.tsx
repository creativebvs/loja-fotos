import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { EventGalleryClient } from "@/components/EventGalleryClient";

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5]">
      <Header />
      <div className="flex-1">
        <EventGalleryClient slug={slug} />
      </div>
      <Footer />
    </div>
  );
}
