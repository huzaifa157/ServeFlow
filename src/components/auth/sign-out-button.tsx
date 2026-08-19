"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { Button, type ButtonVariant } from "@/components/ui/button";

/**
 * `signOut` is exported from src/auth.ts but has to be called from the client,
 * so this is the one interactive island in an otherwise server-rendered header.
 */
export function SignOutButton({
  variant = "ghost",
  className,
  label = "Sign out",
  iconOnly = false,
}: {
  variant?: ButtonVariant;
  className?: string;
  label?: string;
  /** Drops the text but keeps an accessible name, for tight bars. */
  iconOnly?: boolean;
}) {
  return (
    <Button
      variant={variant}
      size="sm"
      className={className}
      aria-label={iconOnly ? label : undefined}
      onClick={() => signOut({ redirectTo: "/" })}
    >
      <LogOut aria-hidden className="size-4" />
      {!iconOnly && label}
    </Button>
  );
}
