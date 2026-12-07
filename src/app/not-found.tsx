import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-16">
      <p className="eyebrow text-muted">404</p>
      <h1 className="mt-1 font-display text-3xl font-bold md:text-5xl">This page doesn&apos;t exist</h1>
      <p className="mt-2 text-lg">The link may be old, or the programme may have a new address.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/circle" className="btn btn-dark">Find your circle</Link>
        <Link href="/programmes" className="btn">All programmes</Link>
      </div>
    </div>
  );
}
