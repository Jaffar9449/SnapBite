export function SnapSkeleton() {
  return (
    <div
      aria-label="Analyzing food nutrition"
      className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-6 space-y-6 animate-fade-up"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2.5 flex-1">
          <div className="h-6 w-48 rounded-lg skeleton-shimmer" />
          <div className="h-4 w-32 rounded-lg skeleton-shimmer" />
        </div>
        <div className="h-12 w-20 rounded-xl skeleton-shimmer" />
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
        <div className="h-10 w-28 rounded-lg skeleton-shimmer" />
        <div className="h-8 w-24 rounded-full skeleton-shimmer" />
      </div>

      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((item) => (
          <div key={item} className="space-y-2">
            <div className="flex justify-between">
              <div className="h-4 w-20 rounded skeleton-shimmer" />
              <div className="h-4 w-12 rounded skeleton-shimmer" />
            </div>
            <div className="h-2.5 w-full rounded-full skeleton-shimmer" />
          </div>
        ))}
      </div>

      <div className="h-14 w-full rounded-xl skeleton-shimmer" />
    </div>
  );
}

export function CookSkeleton() {
  return (
    <div aria-label="Generating recipe ideas" className="space-y-3 animate-fade-up">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 space-y-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 flex-1">
              <div className="h-5 w-52 max-w-full rounded-lg skeleton-shimmer" />
              <div className="flex gap-2">
                <div className="h-4 w-16 rounded-full skeleton-shimmer" />
                <div className="h-4 w-16 rounded-full skeleton-shimmer" />
                <div className="h-4 w-20 rounded-full skeleton-shimmer" />
              </div>
            </div>
            <div className="h-6 w-6 rounded-full skeleton-shimmer" />
          </div>
          <div className="flex gap-2 pt-1">
            <div className="h-6 w-20 rounded-full skeleton-shimmer" />
            <div className="h-6 w-24 rounded-full skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}
