import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  // Same reason as /login: the form reads useSearchParams(), which Next cannot
  // prerender without a Suspense boundary - it fails the production build.
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
