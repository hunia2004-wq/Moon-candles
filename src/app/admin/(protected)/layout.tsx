import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminNav from "./AdminNav";
import EnablePush from "./EnablePush";
import ActingAs from "./ActingAs";
import { getActingName, getStaffNames } from "@/lib/adminStaff";

export const metadata: Metadata = {
  manifest: "/admin-manifest.json",
  appleWebApp: {
    capable: true,
    title: "Moon Admin",
    statusBarStyle: "default",
  },
  icons: {
    apple: "/icon-512.png",
  },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: allowed } = await supabase
    .from("admin_users")
    .select("email")
    .eq("email", user.email)
    .maybeSingle();

  if (!allowed) {
    redirect("/admin/login");
  }

  const actingName = await getActingName();
  const staffNames = await getStaffNames();

  const [delP, delO, delC] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }).not("deleted_at", "is", null),
    supabase.from("orders").select("id", { count: "exact", head: true }).not("deleted_at", "is", null),
    supabase.from("custom_orders").select("id", { count: "exact", head: true }).not("deleted_at", "is", null),
  ]);
  const deletedCount = (delP.count ?? 0) + (delO.count ?? 0) + (delC.count ?? 0);

  return (
    <div
      className="flex h-dvh flex-col overflow-hidden md:h-auto md:min-h-screen md:flex-row md:overflow-visible"
      style={{ backgroundColor: "#FFF4E6" }}
    >
            <style>{`html, body { background-color: #FFF9F0 !important; }`}</style>
      <AdminNav email={user.email ?? ""} deletedCount={deletedCount} />
      <AdminNav email={user.email ?? ""} deletedCount={deletedCount} />
      <main className="min-h-0 flex-1 overflow-y-auto px-6 py-8 md:px-10 md:py-10">
        <ActingAs current={actingName} names={staffNames} />
        <EnablePush />
        {children}
      </main>
    </div>
  );
}