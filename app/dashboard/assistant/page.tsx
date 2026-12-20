import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { WasteAssistant } from "@/components/dashboard/waste-assistant";

export const metadata: Metadata = {
  title: "AI Assistant",
};

export default function WasteAssistantPage() {
  return (
    <AuthGuard role="customer">
      <WasteAssistant />
    </AuthGuard>
  );
}
