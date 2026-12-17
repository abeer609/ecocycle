import type { Metadata } from "next";
import { DashboardWelcome } from "@/components/dashboard-welcome";

export const metadata: Metadata = {
  title: "Customer Dashboard",
};

export default function CustomerDashboardPage() {
  return <DashboardWelcome role="customer" />;
}
