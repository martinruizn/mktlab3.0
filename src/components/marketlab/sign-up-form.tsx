"use client";

import Link from "next/link";
import { useActionState } from "react";

import { AuthField } from "@/components/marketlab/auth-field";
import { Button } from "@/components/ui/button";
import { signUpAction } from "@/lib/auth-actions";
import { initialAuthFormState } from "@/lib/auth-form-state";

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(
    signUpAction,
    initialAuthFormState,
  );

  if (state.status === "confirm-email") {
    return (
      <div className="space-y-4">
        <div
          className="rounded-lg border border-border bg-muted/50 px-4 py-3 text-sm text-foreground"
          role="status"
        >
          <p className="font-medium">Check your email</p>
          <p className="mt-1 text-muted-foreground">
            {state.message ??
              "We sent a confirmation link. Confirm your email, then sign in."}
          </p>
        </div>
        <Button asChild className="w-full">
          <Link href="/sign-in">Go to sign in</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <AuthField
          label="First name"
          id="first_name"
          type="text"
          autoComplete="given-name"
          required
        />
        <AuthField
          label="Last name"
          id="last_name"
          type="text"
          autoComplete="family-name"
          required
        />
      </div>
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
        autoComplete="new-password"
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
        {pending ? "Creating account..." : "Sign up"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/sign-in"
          className="font-medium text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
