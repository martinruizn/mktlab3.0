"use client";

import Link from "next/link";
import { useActionState } from "react";

import { AuthField } from "@/components/marketlab/auth-field";
import { Button } from "@/components/ui/button";
import { signInAction } from "@/lib/auth-actions";
import { initialAuthFormState } from "@/lib/auth-form-state";

export function SignInForm() {
  const [state, formAction, pending] = useActionState(
    signInAction,
    initialAuthFormState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <AuthField
        label="Email"
        id="email"
        type="email"
        autoComplete="email"
        required
      />
      <AuthField
        label="Password"
        id="password"
        type="password"
        autoComplete="current-password"
        required
      />

      {state.status === "error" && state.message ? (
        <p
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          role="alert"
        >
          {state.message}
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Signing in..." : "Sign in"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        No account yet?{" "}
        <Link
          href="/sign-up"
          className="font-medium text-primary hover:underline"
        >
          Sign up
        </Link>
      </p>
    </form>
  );
}
