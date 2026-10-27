const RouteFallback = () => (
  <div role="status" aria-live="polite" className="flex min-h-screen items-center justify-center bg-background">
    <div className="flex flex-col items-center gap-3">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary motion-reduce:animate-none" aria-hidden="true" />
      <span className="text-sm text-muted-foreground">Loading page…</span>
    </div>
  </div>
);

export default RouteFallback;
