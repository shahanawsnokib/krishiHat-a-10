export default function Loading() {
  return <div className="site-container py-14" role="status">
    <p className="text-sm text-muted-foreground">Loading KrishiHaat…</p>
    <div className="mt-4 h-36 rounded-2xl bg-muted motion-safe:animate-pulse" aria-hidden="true" />
  </div>;
}
