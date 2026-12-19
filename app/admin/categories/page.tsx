import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { AdminCategories } from "@/components/dashboard/admin-categories";

export const metadata: Metadata = {
  title: "Manage Waste Categories",
};

export default function AdminCategoriesPage() {
  return (
    <AuthGuard role="admin">
      <AdminCategories />
    </AuthGuard>
  );
}
