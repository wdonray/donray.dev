import Link from "next/link";
import "./globals.css";

/**
 * Root 404 for paths outside every locale segment. Self-contained because
 * the locale layout (html/body, header, footer) does not render here.
 */
export default function RootNotFound() {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center px-6 py-16 lg:px-8">
          <p className="font-mono text-xs tracking-[0.24em] text-khaki uppercase">
            404
          </p>
          <h1 className="mt-4 font-display text-5xl leading-tight font-medium tracking-[-0.03em]">
            Page not found
          </h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
            The page you are looking for does not exist or may have moved.
          </p>
          <nav
            aria-label="Page not found"
            className="mt-8 flex flex-wrap gap-x-6 gap-y-2"
          >
            <Link
              className="inline-flex min-h-11 items-center font-medium underline decoration-khaki/60 underline-offset-8"
              href="/"
            >
              Go to homepage
            </Link>
            <Link
              className="inline-flex min-h-11 items-center font-medium underline decoration-khaki/60 underline-offset-8"
              href="/#projects"
            >
              View projects
            </Link>
            <Link
              className="inline-flex min-h-11 items-center font-medium underline decoration-khaki/60 underline-offset-8"
              href="/blog"
            >
              Read the blog
            </Link>
          </nav>
        </main>
      </body>
    </html>
  );
}
