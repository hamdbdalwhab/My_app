export default function AppLoading() {
  return (
    <div className="space-y-7" aria-busy="true" aria-live="polite">
      <div className="space-y-3">
        <div className="h-4 w-40 animate-pulse rounded-full bg-surface-2" />
        <div className="h-10 w-2/3 animate-pulse rounded-2xl bg-surface-2" />
        <div className="h-4 w-1/2 animate-pulse rounded-full bg-surface-2" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl border border-border bg-surface"
          />
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="h-80 animate-pulse rounded-2xl border border-border bg-surface lg:col-span-2" />
        <div className="h-80 animate-pulse rounded-2xl border border-border bg-surface" />
      </div>
      <div className="h-64 animate-pulse rounded-2xl border border-border bg-surface" />
      <span className="sr-only">جارٍ تحميل مساحتك...</span>
    </div>
  );
}
