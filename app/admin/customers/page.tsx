import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { AdminCustomers } from "@/components/dashboard/admin-customers";

export const metadata: Metadata = {
  title: "Customers",
};

export default function AdminCustomersPage() {
  return (
    <AuthGuard role="admin">
      <AdminCustomers />
    </AuthGuard>
  );
}
