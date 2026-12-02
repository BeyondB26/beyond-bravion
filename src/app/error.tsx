"use client";
export default function PageError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="bb-container py-16">
      <h1 className="font-heading text-3xl">
        This page is temporarily unavailable
      </h1>
      <p>Please try again in a moment.</p>
      <button className="bb-focus underline" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
