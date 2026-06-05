import type { Metadata } from "next";

import { SignUpForm } from "@/components/marketlab/sign-up-form";

export const metadata: Metadata = {
  title: "Sign up",
  description:
    "Create a MarketLab account with fake money to trade on markets.",
};

export default function SignUpPage() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-16">
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Sign up
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Create an account to get your workshop fake-money balance.
        </p>
        <div className="mt-6">
          <SignUpForm />
        </div>
      </div>
    </div>
  );
}
