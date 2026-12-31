import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isR2Configured } from "@/lib/r2";
import { isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    redirect("/admin/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF]">
      <Header />
      <main className="flex-1">
        <AdminDashboardClient
          supabaseConfigured={isSupabaseConfigured()}
          r2Configured={isR2Configured()}
        />
      </main>
      <Footer />
    </div>
  );
}
