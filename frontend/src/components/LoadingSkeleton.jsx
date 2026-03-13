import PropTypes from "prop-types";

function SkeletonBlock({ className }) {
  return <div className={`animate-pulse rounded-2xl bg-slate-800/90 ${className}`} aria-hidden="true" />;
}

SkeletonBlock.propTypes = {
  className: PropTypes.string.isRequired,
};

export function LibrarySkeleton() {
  return (
    <section className="space-y-5" aria-live="polite" aria-busy="true">
      <div className="panel p-8">
        <SkeletonBlock className="h-4 w-28" />
        <SkeletonBlock className="mt-4 h-4 w-full max-w-3xl" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={`library-skeleton-${index}`} className="panel p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3">
                <SkeletonBlock className="h-3 w-24" />
                <SkeletonBlock className="h-8 w-56" />
              </div>
              <SkeletonBlock className="h-8 w-28 rounded-full" />
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <SkeletonBlock className="h-24 w-full" />
              <SkeletonBlock className="h-24 w-full" />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <SkeletonBlock className="h-8 w-24 rounded-full" />
              <SkeletonBlock className="h-8 w-32 rounded-full" />
              <SkeletonBlock className="h-8 w-28 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function DetailSkeleton() {
  return (
    <section className="space-y-6" aria-live="polite" aria-busy="true">
      <div className="panel p-8">
        <SkeletonBlock className="h-4 w-32" />
        <SkeletonBlock className="mt-5 h-10 w-full max-w-xl" />
        <SkeletonBlock className="mt-4 h-4 w-full max-w-2xl" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <SkeletonBlock className="panel h-32 w-full" />
          <SkeletonBlock className="panel h-72 w-full" />
          <SkeletonBlock className="panel h-80 w-full" />
        </div>
        <div className="space-y-6">
          <SkeletonBlock className="panel h-64 w-full" />
          <SkeletonBlock className="panel h-80 w-full" />
        </div>
      </div>
    </section>
  );
}
