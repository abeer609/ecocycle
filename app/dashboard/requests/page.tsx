import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { CustomerRequestsList } from "@/components/dashboard/customer-requests-list";

export const metadata: Metadata = {
  title: "My Collection Requests",
};

export default function CustomerRequestsPage() {
  return (
    <AuthGuard role="customer">
      <CustomerRequestsList />
    </AuthGuard>
  );
}
