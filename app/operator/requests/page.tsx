import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { OperatorRequestsList } from "@/components/dashboard/operator-requests-list";

export const metadata: Metadata = {
  title: "My Assigned Requests",
};

export default function OperatorRequestsPage() {
  return (
    <AuthGuard role="operator">
      <OperatorRequestsList />
    </AuthGuard>
  );
}
