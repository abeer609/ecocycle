import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { CustomerProfile } from "@/components/dashboard/customer-profile";

export const metadata: Metadata = {
  title: "Profile",
};

export default function CustomerProfilePage() {
  return (
    <AuthGuard role="customer">
      <CustomerProfile />
    </AuthGuard>
  );
}
