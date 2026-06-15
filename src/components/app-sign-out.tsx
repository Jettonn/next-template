"use client";

import { useAuth } from "@/hooks/use-auth";

export function AppSignOut() {
  const { signOut } = useAuth();

  return (
    <button
      type="button"
      className="rounded-md border border-stone-200 px-3 py-2 text-sm text-stone-700 hover:bg-stone-100"
      onClick={signOut}
    >
      Sign out
    </button>
  );
}
