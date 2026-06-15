"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function useAuth() {
  const router = useRouter();
  const { data: session, isPending: loading } = authClient.useSession();

  const user = session?.user ?? null;

  async function signIn() {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/app",
      errorCallbackURL: "/?error=auth",
    });
  }

  async function sendOtp(email: string) {
    // Goes through our own endpoint instead of better-auth's, because
    // better-auth reports success even when the email fails to send.
    try {
      await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      }).then(async (res) => {
        if (!res.ok) {
          const data = await res.json() as { message?: string; error?: string };
          throw new Error(data.message ?? data.error ?? "Failed to send code. Please try again.");
        }
      });
    }
    catch (err) {
      if (err instanceof Error)
        throw err;
      throw new Error("Failed to send code. Please try again.");
    }
  }

  async function verifyOtp(email: string, otp: string) {
    const { error } = await authClient.signIn.emailOtp({ email, otp });
    if (error)
      throw new Error(error.message ?? "Invalid or expired code");
  }

  async function signOut() {
    await authClient.signOut();
    router.push("/");
  }

  return {
    user,
    loading,
    signIn,
    sendOtp,
    verifyOtp,
    signOut,
  };
}
