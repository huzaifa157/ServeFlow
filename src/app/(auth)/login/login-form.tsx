"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Ornament } from "@/components/ui/ornament";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setIsSubmitting(false);

    if (result?.error) {
      // Deliberately vague: naming which half was wrong would let someone
      // enumerate registered email addresses.
      setError("Invalid email or password");
      return;
    }

    router.push(callbackUrl);
  }

  return (
    <>
      <div className="text-center">
        <h1 className="font-display text-3xl text-ink">Welcome back</h1>
        <Ornament className="my-6" />
        <p className="text-sm text-ink-muted">Sign in to manage the counter.</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <Field id="email" label="Email" required>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            invalid={Boolean(error)}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>

        <Field id="password" label="Password" required>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            invalid={Boolean(error)}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <Button type="submit" loading={isSubmitting} className="w-full">
          {isSubmitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs tracking-wide text-ink-muted uppercase">or</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <Button
        variant="secondary"
        className="w-full"
        onClick={() => signIn("google", { redirectTo: callbackUrl })}
      >
        Continue with Google
      </Button>

      <p className="mt-8 text-center text-sm text-ink-muted">
        No account yet?{" "}
        <Link href="/register" className="rounded text-ink underline underline-offset-4">
          Create one
        </Link>
      </p>
    </>
  );
}
