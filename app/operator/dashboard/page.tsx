import type { Metadata } from "next";
import { DashboardWelcome } from "@/components/dashboard-welcome";

export const metadata: Metadata = {
  title: "Operator Dashboard",
};

export default function OperatorDashboardPage() {
  return <DashboardWelcome role="operator" />;
}
