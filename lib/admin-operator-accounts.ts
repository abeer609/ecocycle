import { authClient } from "@/lib/auth-client";

export interface CreateOperatorAccountInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

function authErrorMessage(error: { message?: string } | null | undefined, fallback: string): string {
  return error?.message?.trim() || fallback;
}

export async function createOperatorAccount(input: CreateOperatorAccountInput): Promise<void> {
  const { error } = await authClient.admin.createUser({
    email: input.email,
    password: input.password,
    name: input.name,
    role: "operator",
    data: { phone: input.phone },
  });
  if (error) {
    throw new Error(authErrorMessage(error, "Unable to create the operator account."));
  }
}

export async function updateOperatorAccount(
  userId: string,
  input: { name: string; phone: string },
): Promise<void> {
  const { error } = await authClient.admin.updateUser({
    userId,
    data: { name: input.name, phone: input.phone },
  });
  if (error) {
    throw new Error(authErrorMessage(error, "Unable to update the operator account."));
  }
}

export async function deactivateOperatorAccount(userId: string): Promise<void> {
  const { error } = await authClient.admin.banUser({
    userId,
    banReason: "Deactivated by administrator",
  });
  if (error) {
    throw new Error(authErrorMessage(error, "Unable to deactivate the operator account."));
  }
}

export async function activateOperatorAccount(userId: string): Promise<void> {
  const { error } = await authClient.admin.unbanUser({ userId });
  if (error) {
    throw new Error(authErrorMessage(error, "Unable to activate the operator account."));
  }
}

export async function deleteOperatorAccount(userId: string): Promise<void> {
  const { error } = await authClient.admin.removeUser({ userId });
  if (error) {
    throw new Error(authErrorMessage(error, "Unable to delete the operator account."));
  }
}
