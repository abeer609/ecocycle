import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { AdminOperators } from "@/components/dashboard/admin-operators";

export const metadata: Metadata = {
  title: "Manage Operators",
};

export default function AdminOperatorsPage() {
  return (
    <AuthGuard role="admin">
      <AdminOperators />
    </AuthGuard>
  );
}
