"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Ornament } from "@/components/ui/ornament";

/** Mirrors registerSchema in src/lib/validation/register.ts. */
const MIN_PASSWORD_LENGTH = 8;

type FieldErrors = { email?: string; password?: string; name?: string };

export function RegisterForm() {
  const router = useRouter();
  const callbackUrl = useSearchParams().get("callbackUrl") ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);
    setIsSubmitting(true);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        // The schema marks name optional, which permits *missing*, not empty -
        // sending "" would fail validation with a confusing message.
        name: name.trim() || undefined,
      }),
    });

    if (!response.ok) {
      setIsSubmitting(false);
      const body = await response.json().catch(() => null);

      // 400 carries Zod's per-field issues; map them onto the inputs instead of
      // showing one generic message above the form.
      if (response.status === 400 && Array.isArray(body?.error?.issues)) {
        const next: FieldErrors = {};
        for (const issue of body.error.issues) {
          // Annotated as string on purpose: `body` is `any` off response.json(),
          // and comparing an `any` with === does not narrow it to a literal
          // union, so indexing FieldErrors below would be an implicit-any error.
          const key: string = String(issue?.path?.[0] ?? "");
          if (key === "email" || key === "password" || key === "name") {
            next[key] = String(issue?.message ?? "");
          }
        }
        setFieldErrors(next);
        if (Object.keys(next).length === 0) setFormError("Please check the details above.");
        return;
      }

      // 409 from EmailInUseError.
      if (response.status === 409) {
        setFieldErrors({ email: body?.error?.message ?? "Email already in use" });
        return;
      }

      setFormError(body?.error?.message ?? "Could not create the account. Please try again.");
      return;
    }

    // Registration does not create a session, so sign in with the same
    // credentials before sending the user on.
    const signInResult = await signIn("credentials", { email, password, redirect: false });
    setIsSubmitting(false);

    if (signInResult?.error) {
      // The account exists; only the automatic sign-in failed.
      router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
      return;
    }

    router.push(callbackUrl);
  }

  return (
    <>
      <div className="text-center">
        <h1 className="font-display text-3xl text-ink">Create an account</h1>
        <Ornament className="my-6" />
        <p className="text-sm text-ink-muted">It takes about a minute.</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <Field id="name" label="Name" hint="Optional">
          <Input
            id="name"
            autoComplete="name"
            invalid={Boolean(fieldErrors.name)}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>

        <Field id="email" label="Email" required error={fieldErrors.email}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            invalid={Boolean(fieldErrors.email)}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>

        <Field
          id="password"
          label="Password"
          hint={`At least ${MIN_PASSWORD_LENGTH} characters`}
          required
          error={fieldErrors.password}
        >
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            invalid={Boolean(fieldErrors.password)}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>

        {formError && (
          <p role="alert" className="text-sm text-danger">
            {formError}
          </p>
        )}

        <Button type="submit" loading={isSubmitting} className="w-full">
          {isSubmitting ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-ink-muted">
        Already have an account?{" "}
        <Link href="/login" className="rounded text-ink underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </>
  );
}
