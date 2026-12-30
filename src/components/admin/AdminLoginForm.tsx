"use client";

import * as React from "react";
import { AlertCircle, Lock } from "lucide-react";
import { loginAdminAction, type AuthActionState } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface AdminLoginFormProps {
  callbackUrl?: string;
}

const INITIAL_STATE: AuthActionState = {};

export function AdminLoginForm({ callbackUrl = "/admin" }: AdminLoginFormProps) {
  const [state, formAction, isPending] = React.useActionState(
    loginAdminAction,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      {state.error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2]/60 px-3.5 py-3 text-sm text-[#991B1B]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{state.error}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="admin-email"
          className="block text-[13px] font-medium text-[#0F172A]"
        >
          Email Admin
        </label>
        <Input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="admin@nanostore.id"
          disabled={isPending}
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="admin-password"
          className="block text-[13px] font-medium text-[#0F172A]"
        >
          Password
        </label>
        <Input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          placeholder="Minimal 8 karakter"
          disabled={isPending}
        />
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        className="w-full"
        disabled={isPending}
      >
        <Lock className="h-4 w-4" strokeWidth={1.75} />
        <span>{isPending ? "Memverifikasi..." : "Masuk ke Panel Admin"}</span>
      </Button>
    </form>
  );
}
