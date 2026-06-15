"use client";

import { ArrowLeft, Loader2 } from "lucide-react";
import { useRef, useState } from "react";

import { useAuth } from "@/hooks/use-auth";
import { APP_NAME } from "@/lib/constants";
import { useRouter } from "next/navigation";

type Step = "email" | "code";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+$/;
const NON_DIGIT = /\D/g;

function emailLooksValid(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export function SignInForm() {
  const router = useRouter();
  const { sendOtp, verifyOtp, signIn } = useAuth();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [resent, setResent] = useState(false);

  const codeRef = useRef<HTMLInputElement>(null);

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    if (!emailLooksValid(email)) {
      setErrorMessage("Enter a valid email.");
      return;
    }
    setSending(true);
    try {
      await sendOtp(email.trim());
      setStep("code");
      setResent(false);
      setTimeout(() => codeRef.current?.focus(), 0);
    }
    catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to send code.");
    }
    finally {
      setSending(false);
    }
  }

  async function handleResend() {
    setErrorMessage("");
    setSending(true);
    try {
      await sendOtp(email.trim());
      setResent(true);
    }
    catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to resend code.");
    }
    finally {
      setSending(false);
    }
  }

  async function handleVerify(e?: React.FormEvent) {
    e?.preventDefault();
    setErrorMessage("");
    const code = otp.trim();
    if (code.length !== 6) {
      setErrorMessage("Enter the 6-digit code.");
      return;
    }
    setVerifying(true);
    try {
      await verifyOtp(email.trim(), code);
      router.push("/app");
    }
    catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Invalid or expired code.");
    }
    finally {
      setVerifying(false);
    }
  }

  function backToEmail() {
    setStep("email");
    setOtp("");
    setErrorMessage("");
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    try {
      await signIn();
    }
    finally {
      setGoogleLoading(false);
    }
  }

  function onOtpInput(e: React.FormEvent<HTMLInputElement>) {
    const value = e.currentTarget.value.replace(NON_DIGIT, "").slice(0, 6);
    setOtp(value);
    if (value.length === 6) {
      void handleVerify();
    }
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm sm:p-10">
      <h1 className="text-center font-serif text-3xl font-normal tracking-tight text-stone-900">
        {step === "email" ? `Welcome to ${APP_NAME}` : "Check your email"}
      </h1>
      <p className="mt-3 text-center text-sm text-stone-500">
        {step === "email"
          ? "Enter your email and we'll send you a 6-digit code."
          : (
              <>
                We sent a code to{" "}
                <span className="font-medium text-stone-900">{email}</span>
                .
              </>
            )}
      </p>

      {step === "email"
        ? (
            <form className="mt-8 flex flex-col gap-3" onSubmit={handleSendCode}>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-stone-700">Email</span>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  disabled={sending}
                  placeholder="you@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-50"
                />
              </label>

              <button
                type="submit"
                disabled={sending || !email}
                className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {sending && <Loader2 size={16} className="animate-spin" />}
                {sending ? "Sending…" : "Send code"}
              </button>
            </form>
          )
        : (
            <form className="mt-8 flex flex-col gap-3" onSubmit={handleVerify}>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-stone-700">6-digit code</span>
                <input
                  ref={codeRef}
                  value={otp}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  disabled={verifying}
                  placeholder="••••••"
                  className="rounded-lg border border-stone-200 bg-white px-3 py-3 text-center font-mono text-xl tracking-[0.5em] text-stone-900 outline-none transition placeholder:text-stone-300 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-50"
                  onInput={onOtpInput}
                />
              </label>

              <button
                type="submit"
                disabled={verifying || otp.length !== 6}
                className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {verifying && <Loader2 size={16} className="animate-spin" />}
                {verifying ? "Verifying…" : "Verify and sign in"}
              </button>

              <div className="mt-1 flex items-center justify-between text-xs text-stone-500">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 transition hover:text-stone-900"
                  onClick={backToEmail}
                >
                  <ArrowLeft size={12} />
                  Use a different email
                </button>
                <button
                  type="button"
                  disabled={sending}
                  className="transition hover:text-stone-900 disabled:opacity-50"
                  onClick={handleResend}
                >
                  {resent ? "Code resent" : "Resend code"}
                </button>
              </div>
            </form>
          )}

      {errorMessage && (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      {step === "email" && (
        <>
          <div className="mt-8 flex items-center gap-3 text-xs text-stone-500">
            <span className="h-px flex-1 bg-stone-200" />
            <span className="tracking-wide uppercase">Or</span>
            <span className="h-px flex-1 bg-stone-200" />
          </div>

          <button
            type="button"
            disabled={googleLoading}
            className="mt-6 inline-flex w-full items-center justify-center gap-3 rounded-lg border border-stone-200 bg-white px-4 py-3 text-sm font-medium text-stone-800 shadow-sm transition hover:border-stone-300 hover:bg-stone-50 disabled:opacity-50"
            onClick={handleGoogle}
          >
            <svg viewBox="0 0 48 48" width={20} height={20} aria-hidden="true">
              <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
              <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
              <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
              <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z" />
            </svg>
            Continue with Google
          </button>
        </>
      )}

      <div className="mt-8 border-t border-stone-100 pt-6 text-center text-xs text-stone-500">
        By continuing, you agree to our{" "}
        <a href="#" className="text-emerald-700 hover:underline">Terms of Service</a>
        {" "}and{" "}
        <a href="#" className="text-emerald-700 hover:underline">Privacy Policy</a>
        .
      </div>
    </div>
  );
}
