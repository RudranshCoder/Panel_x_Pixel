"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <main className="loading-screen"><div><h1>Couldn’t open this page</h1><p>Please try loading it again.</p><button className="button button-primary" onClick={reset}>Try again</button></div></main>;
}
