interface AuthClientErrorLike {
  message?: string | null;
  code?: string | null;
}

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Invalid email or password.",
  USER_ALREADY_EXISTS: "An account with this email already exists.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account with this email already exists.",
  PASSWORD_TOO_SHORT: "Password is too short. Use at least 8 characters.",
  PASSWORD_TOO_LONG: "Password is too long.",
  INVALID_EMAIL: "Enter a valid email address.",
  INVALID_PASSWORD: "Enter a valid password.",
  BANNED_USER: "Your account has been deactivated. Please contact an administrator.",
  EMAIL_NOT_VERIFIED: "Please verify your email before signing in.",
};

export function getAuthErrorMessage(error: AuthClientErrorLike | string | null | undefined): string {
  if (!error) return "Something went wrong. Please try again.";

  if (typeof error === "string") {
    return AUTH_ERROR_MESSAGES[error] ?? error;
  }

  if (error.code && AUTH_ERROR_MESSAGES[error.code]) {
    return AUTH_ERROR_MESSAGES[error.code]!;
  }

  if (error.message) {
    if (AUTH_ERROR_MESSAGES[error.message]) return AUTH_ERROR_MESSAGES[error.message]!;
    return error.message;
  }

  return "Something went wrong. Please try again.";
}
