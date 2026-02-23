import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-6">
      <h1 className="text-4xl font-black text-slate-900 mb-2">404</h1>
      <p className="text-slate-600 font-medium mb-6">Page not found</p>
      <Link
        href="/"
        className="px-6 py-3 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
}
