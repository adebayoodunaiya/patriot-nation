import Link from "next/link";
import { PatriotSeal } from "@/components/PatriotSeal";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-forest-dark text-cream px-6 text-center">
      <PatriotSeal size={56} />
      <h1 className="font-display text-2xl">This page isn&apos;t on the public record.</h1>
      <p className="text-sm text-cream/60 max-w-sm">
        The page you&apos;re looking for doesn&apos;t exist, or has moved.
      </p>
      <Link href="/dashboard" className="rounded-full bg-green text-white px-5 py-2 text-sm font-semibold mt-2">
        Back to the Dashboard
      </Link>
    </div>
  );
}
