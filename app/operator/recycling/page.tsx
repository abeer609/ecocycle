import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { OperatorRecyclingList } from "@/components/dashboard/operator-recycling-list";

export const metadata: Metadata = {
  title: "Recycling Processing",
};

export default function OperatorRecyclingPage() {
  return (
    <AuthGuard role="operator">
      <OperatorRecyclingList />
    </AuthGuard>
  );
}
