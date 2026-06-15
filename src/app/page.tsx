import { ArrowUpRight, SquareDashed } from "lucide-react";
import Link from "next/link";

import { UserAvatar } from "@/components/user-avatar";
import { auth } from "@/lib/auth";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { headers } from "next/headers";

export default async function HomePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user ?? null;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <header className="border-b border-stone-200/70 bg-stone-50/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-2">
            <SquareDashed className="text-emerald-700" size={22} />
            <span className="text-lg font-semibold tracking-tight">{APP_NAME}</span>
          </Link>
          <div className="flex items-center gap-3">
            {user
              ? (
                  <Link
                    href="/app"
                    className="flex items-center gap-2 rounded-full border border-stone-200 bg-white py-1 pr-4 pl-1 text-sm font-medium text-stone-800 shadow-sm transition hover:border-stone-300 hover:bg-stone-50"
                  >
                    <UserAvatar image={user.image} name={user.name} size={28} />
                    Open app
                  </Link>
                )
              : (
                  <>
                    <Link href="/sign-in" className="text-sm text-stone-700 hover:text-stone-900">
                      Log in
                    </Link>
                    <Link
                      href="/sign-in"
                      className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
                    >
                      Get started
                    </Link>
                  </>
                )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-serif text-5xl leading-[1.05] font-normal tracking-tight text-stone-900 lg:text-6xl">
          Welcome to
          {" "}
          <em className="italic">{APP_NAME}</em>
          .
        </h1>
        <p className="mx-auto mt-6 max-w-md text-lg text-stone-600">
          {APP_TAGLINE}
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          {user
            ? (
                <Link
                  href="/app"
                  className="rounded-md bg-emerald-700 px-6 py-3 text-sm font-medium text-white hover:bg-emerald-800"
                >
                  Open app
                </Link>
              )
            : (
                <Link
                  href="/sign-in"
                  className="rounded-md bg-emerald-700 px-6 py-3 text-sm font-medium text-white hover:bg-emerald-800"
                >
                  Get started
                </Link>
              )}
          <a
            href="https://github.com/Jettonn/next-template"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-stone-700 hover:text-stone-900"
          >
            View source
            <ArrowUpRight size={16} />
          </a>
        </div>
      </main>

      <footer className="border-t border-stone-200 py-8">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 text-xs text-stone-500">
          <span className="flex items-center gap-2">
            <SquareDashed className="text-emerald-700" size={14} />
            {APP_NAME}
          </span>
          <span>
            ©
            {" "}
            {new Date().getFullYear()}
            {" "}
            {APP_NAME}
          </span>
        </div>
      </footer>
    </div>
  );
}
