import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { CustomerRequestWizard } from "@/components/dashboard/customer-request-wizard";

export const metadata: Metadata = {
  title: "Request Pickup",
};

export default function CustomerRequestPickupPage() {
  return (
    <AuthGuard role="customer">
      <CustomerRequestWizard />
    </AuthGuard>
  );
}
