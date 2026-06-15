import { headers } from "next/headers";
import Link from "next/link";
import { SquareDashed } from "lucide-react";

import { AppSignOut } from "@/components/app-sign-out";
import { UserAvatar } from "@/components/user-avatar";
import { auth } from "@/lib/auth";
import { APP_NAME } from "@/lib/constants";

export default async function AppPage() {
  // Middleware already guards this route — session is guaranteed here.
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session!.user;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/app" className="flex items-center gap-2">
            <SquareDashed className="text-emerald-700" size={22} />
            <span className="text-lg font-semibold tracking-tight">{APP_NAME}</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3">
              <UserAvatar image={user.image} name={user.name} />
              <div className="text-right text-sm leading-tight">
                <div className="font-medium text-stone-900">{user.name}</div>
                <div className="text-xs text-stone-500">{user.email}</div>
              </div>
            </div>
            <AppSignOut />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-16">
        <h1 className="font-serif text-3xl font-normal tracking-tight">
          Welcome
          {user.name ? `, ${user.name.split(" ")[0]}` : ""}
          .
        </h1>
        <p className="mt-2 max-w-xl text-stone-600">
          This is your protected area. Replace this page with the surface of your app.
        </p>

        <div className="mt-10 rounded-lg border border-stone-200 bg-white p-6">
          <h2 className="font-semibold">You&apos;re authenticated.</h2>
          <p className="mt-1 text-sm text-stone-500">
            Build features here. The auth session is available via{" "}
            <code className="rounded bg-stone-100 px-1 py-0.5 font-mono text-xs">useAuth()</code>{" "}
            in client components and{" "}
            <code className="rounded bg-stone-100 px-1 py-0.5 font-mono text-xs">
              auth.api.getSession()
            </code>{" "}
            in server components and route handlers (see{" "}
            <code className="rounded bg-stone-100 px-1 py-0.5 font-mono text-xs">
              src/lib/auth.ts
            </code>
            ).
          </p>
        </div>
      </main>
    </div>
  );
}
