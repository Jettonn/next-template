import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { SignInForm } from "@/components/sign-in-form";
import { auth } from "@/lib/auth";
import { APP_NAME } from "@/lib/constants";
import { SquareDashed } from "lucide-react";
import Link from "next/link";

export default async function SignInPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session?.user) {
    redirect("/app");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2">
          <SquareDashed className="text-emerald-700" size={22} />
          <span className="text-lg font-semibold tracking-tight text-stone-900">{APP_NAME}</span>
        </Link>

        <SignInForm />

        <p className="mt-8 text-center text-xs text-stone-400">
          ©
          {" "}
          {new Date().getFullYear()}
          {" "}
          {APP_NAME}
        </p>
      </div>
    </main>
  );
}
