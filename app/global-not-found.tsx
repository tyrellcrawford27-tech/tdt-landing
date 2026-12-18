import type { Metadata } from "next";
import Link from "next/link";
import RootDocument from "@/components/RootDocument";
import "./globals.css";

export const metadata: Metadata = {
  title: "Page not found — Think Different Training",
};

// Any URL outside app/(site) and app/(apply). Black, like home.
export default function GlobalNotFound() {
  return (
    <RootDocument chromeBg="#000000">
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center text-white">
        <h1 className="text-2xl font-medium">This page doesn&apos;t exist.</h1>
        <Link href="/" className="text-white/70 underline underline-offset-4">Back to the home page</Link>
      </main>
    </RootDocument>
  );
}
