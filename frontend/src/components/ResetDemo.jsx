import PropTypes from "prop-types";

export default function ResetDemo({ onReset, loading, error, compact }) {
  return (
    <div className={`${compact ? "space-y-2" : "panel p-5"} ${compact ? "" : "border-teal-500/30 bg-teal-950/10"}`}>
      {!compact ? (
        <>
          <p className="section-title">Demo Reset</p>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Reload the six curated synthetic cases, clear cached case detail, and refresh the demo state. Synthetic only and not for medical decision-making.
          </p>
        </>
      ) : null}
      <div className={`flex ${compact ? "flex-col items-stretch gap-2 sm:flex-row sm:items-center" : "mt-4 flex-col gap-3 sm:flex-row sm:items-center"}`}>
        <button
          type="button"
          onClick={onReset}
          disabled={loading}
          className="inline-flex items-center justify-center rounded-full border border-teal-400/40 bg-teal-950/40 px-4 py-2 text-sm font-semibold text-teal-100 transition hover:border-teal-300/60 hover:bg-teal-900/50 disabled:cursor-wait disabled:opacity-70"
        >
          <span
            className={`mr-2 inline-block h-2.5 w-2.5 rounded-full bg-teal-300 ${loading ? "animate-pulse" : ""}`}
            aria-hidden="true"
          />
          {loading ? "Refreshing demo..." : "Reload synthetic demo data"}
        </button>
        <p className="text-xs uppercase tracking-[0.16em] text-slate-400" aria-live="polite">
          Cache clear + backend reload
        </p>
      </div>
      {error ? <p className="text-sm text-rose-200">{error}</p> : null}
    </div>
  );
}

ResetDemo.propTypes = {
  onReset: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  error: PropTypes.string,
  compact: PropTypes.bool,
};

ResetDemo.defaultProps = {
  loading: false,
  error: "",
  compact: false,
};
