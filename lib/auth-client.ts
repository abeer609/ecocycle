"use client";

import { adminClient, inferAdditionalFields, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { ac, appRoles } from "@/lib/access-control";
import { setTokenProvider } from "@/lib/api";
import type { auth } from "@/lib/auth";

export const authClient = createAuthClient({
  plugins: [
    adminClient({ ac, roles: appRoles }),
    jwtClient(),
    inferAdditionalFields<typeof auth>(),
  ],
});

let cachedToken: { value: string; expiresAt: number } | null = null;
let pendingTokenRequest: Promise<string | null> | null = null;

export function clearAuthTokenCache(): void {
  cachedToken = null;
  pendingTokenRequest = null;
}

async function getAuthToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;

  if (!pendingTokenRequest) {
    pendingTokenRequest = fetch("/api/auth/token", {
      credentials: "include",
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) return null;
        const data = (await response.json()) as { token?: string };
        if (!data.token) return null;
        cachedToken = { value: data.token, expiresAt: Date.now() + 60_000 };
        return data.token;
      })
      .catch(() => null)
      .finally(() => {
        pendingTokenRequest = null;
      });
  }

  return pendingTokenRequest;
}

setTokenProvider(getAuthToken);
