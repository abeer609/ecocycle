import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { CustomerPayments } from "@/components/dashboard/customer-payments";

export const metadata: Metadata = {
  title: "Payment History",
};

export default function CustomerPaymentsPage() {
  return (
    <AuthGuard role="customer">
      <CustomerPayments />
    </AuthGuard>
  );
}
