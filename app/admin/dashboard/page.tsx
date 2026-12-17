import type { Metadata } from "next";
import { DashboardWelcome } from "@/components/dashboard-welcome";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default function AdminDashboardPage() {
  return <DashboardWelcome role="admin" />;
}
