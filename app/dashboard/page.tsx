import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { CustomerOverview } from "@/components/dashboard/customer-overview";

export const metadata: Metadata = {
  title: "Customer Dashboard",
};

export default function CustomerDashboardPage() {
  return (
    <AuthGuard role="customer">
      <CustomerOverview />
    </AuthGuard>
  );
}
