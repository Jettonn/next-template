"use client";

import { useState } from "react";

type Props = {
  image?: string | null;
  name?: string | null;
  size?: number;
};

const WHITESPACE_RE = /\s+/u;

const palette = [
  { bg: "bg-emerald-100", fg: "text-emerald-800" },
  { bg: "bg-amber-100", fg: "text-amber-800" },
  { bg: "bg-sky-100", fg: "text-sky-800" },
  { bg: "bg-rose-100", fg: "text-rose-800" },
  { bg: "bg-violet-100", fg: "text-violet-800" },
  { bg: "bg-teal-100", fg: "text-teal-800" },
];

function getInitials(name: string | null | undefined): string {
  const raw = (name ?? "").trim();
  if (!raw)
    return "?";
  const parts = raw.split(WHITESPACE_RE).filter(Boolean);
  if (parts.length === 1)
    return parts[0]!.charAt(0).toUpperCase();
  return (parts[0]!.charAt(0) + parts.at(-1)!.charAt(0)).toUpperCase();
}

// Deterministic palette from name → keeps the same color for the same user.
function getTone(name: string | null | undefined) {
  const raw = (name ?? "").trim() || "?";
  let hash = 0;
  for (let i = 0; i < raw.length; i++)
    hash = (hash * 31 + raw.charCodeAt(i)) >>> 0;
  return palette[hash % palette.length]!;
}

export function UserAvatar({ image, name, size = 32 }: Props) {
  const [errored, setErrored] = useState(false);
  const showImage = Boolean(image) && !errored;
  const initials = getInitials(name);
  const tone = getTone(name);
  const dimension = `${size}px`;
  const fontSize = `${Math.max(10, Math.round(size * 0.4))}px`;

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-stone-200 ${showImage ? "bg-white" : tone.bg}`}
      style={{ width: dimension, height: dimension }}
    >
      {showImage
        ? (
            <img
              src={image!}
              alt={name || "User avatar"}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              onError={() => setErrored(true)}
            />
          )
        : (
            <span
              className={`font-medium tracking-wide select-none ${tone.fg}`}
              style={{ fontSize }}
              aria-label={name || "User avatar"}
            >
              {initials}
            </span>
          )}
    </span>
  );
}
