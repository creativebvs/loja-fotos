import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { OrderTrackingClient } from "@/components/OrderTrackingClient";

export const dynamic = "force-dynamic";

export default async function PedidoPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF]">
      <Header />
      <main className="flex-1">
        <OrderTrackingClient token={token} />
      </main>
      <Footer />
    </div>
  );
}
