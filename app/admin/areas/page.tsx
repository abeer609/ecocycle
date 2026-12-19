import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { AdminAreas } from "@/components/dashboard/admin-areas";

export const metadata: Metadata = {
  title: "Manage Service Areas",
};

export default function AdminAreasPage() {
  return (
    <AuthGuard role="admin">
      <AdminAreas />
    </AuthGuard>
  );
}
