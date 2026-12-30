"use server";

import { AuthError } from "next-auth";
import { isGoogleAuthConfigured, signIn, signOut } from "@/lib/auth";
import { sanitizeRedirectPath } from "@/lib/domain/auth";
import { adminLoginSchema } from "@/lib/validations/auth";

export interface AuthActionState {
  error?: string;
}

export async function loginAdminAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = adminLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Email atau password tidak valid.",
    };
  }

  const rawCallbackUrl = formData.get("callbackUrl");
  const redirectTo = sanitizeRedirectPath(
    typeof rawCallbackUrl === "string" ? rawCallbackUrl : null,
    "/admin"
  );

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo,
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        error: "Email atau password admin tidak sesuai.",
      };
    }
    throw error;
  }
}

export async function loginCustomerGoogleAction(): Promise<void> {
  if (!isGoogleAuthConfigured()) {
    return;
  }
  await signIn("google", { redirectTo: "/akun" });
}

export async function signOutToHomeAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}

export async function signOutToAdminLoginAction(): Promise<void> {
  await signOut({ redirectTo: "/admin/login" });
}
