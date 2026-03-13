import PropTypes from "prop-types";
import { Link } from "react-router-dom";

function statusTone(status) {
  if (status === "healthy") {
    return "bg-emerald-500";
  }

  if (status === "degraded") {
    return "bg-amber-500";
  }

  return "bg-slate-500";
}

export default function SafetyHeader({ healthStatus, healthError, resetControl }) {
  return (
    <header className="sticky top-0 z-50 border-b border-rose-500/40 bg-slate-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <Link to="/" className="text-xl font-semibold tracking-tight text-white">
              Women&apos;s Health Prototype
            </Link>
            <p className="mt-1 text-sm text-slate-300">
              Clinician review interface for synthetic menopause-related cases. Synthetic only and not for medical decision-making.
            </p>
          </div>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex items-center gap-3 rounded-full border border-slate-700 bg-slate-900/80 px-4 py-2 text-sm text-slate-200">
              <span className={`h-2.5 w-2.5 rounded-full ${statusTone(healthStatus)}`} />
              <span>Backend {healthStatus}</span>
              {healthError ? <span className="text-amber-300">Health check unavailable</span> : null}
            </div>
            <div className="min-w-0">{resetControl}</div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-100">
          <span className="chip border-rose-500/40 bg-rose-950/40 text-rose-100">Synthetic cases only</span>
          <span className="chip">Clinician-facing only</span>
          <span className="chip">Education-only prototype</span>
          <span className="chip">Not for medical decision-making</span>
          <span className="chip">No care directives or personalized output logic</span>
          <span className="chip">Education content for discussion only</span>
          <span className="chip">Genomics exploratory only</span>
        </div>
      </div>
    </header>
  );
}

SafetyHeader.propTypes = {
  healthStatus: PropTypes.string,
  healthError: PropTypes.string,
  resetControl: PropTypes.node,
};

SafetyHeader.defaultProps = {
  healthStatus: "unknown",
  healthError: "",
  resetControl: null,
};
