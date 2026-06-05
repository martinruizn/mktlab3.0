import type { Metadata } from "next";

import { SignInForm } from "@/components/marketlab/sign-in-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to MarketLab with your email and password.",
};

export default function SignInPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-16">
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Sign in
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Use your email and password to access your fake-money balance.
        </p>
        <div className="mt-6">
          <SignInForm />
        </div>
      </div>
    </div>
  );
}
