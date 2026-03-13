import { useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../services/api";
import { LibrarySkeleton } from "./LoadingSkeleton";

function severityTone(level) {
  const palette = {
    none: "text-slate-300",
    mild: "text-emerald-300",
    moderate: "text-amber-300",
    severe: "text-rose-300",
  };

  return palette[level] ?? "text-slate-300";
}

function statusTone(crisis) {
  return crisis
    ? "border-rose-400/70 bg-rose-950/70 text-rose-100"
    : "border-emerald-400/50 bg-emerald-950/40 text-emerald-100";
}

export default function CaseLibrary({ cases, loading, error, onRetry }) {
  const cardRefs = useRef([]);
  const columnCount = useMemo(() => {
    if (typeof window === "undefined") {
      return 1;
    }

    return window.matchMedia("(min-width: 1024px)").matches ? 2 : 1;
  }, []);

  function handleCardKeyDown(event, index) {
    const movement = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: columnCount,
      ArrowUp: -columnCount,
      Home: -index,
      End: cases.length - 1 - index,
    };

    if (!(event.key in movement)) {
      return;
    }

    event.preventDefault();
    const nextIndex = Math.min(cases.length - 1, Math.max(0, index + movement[event.key]));
    cardRefs.current[nextIndex]?.focus();
  }

  if (loading && !cases.length) {
    return <LibrarySkeleton />;
  }

  if (error && !cases.length) {
    return (
      <section className="panel border-rose-500/60 p-8">
        <p className="section-title text-rose-300">Case Library Unavailable</p>
        <p className="mt-3 text-sm text-rose-100">{error}</p>
        <p className="mt-2 text-sm text-slate-300">
          Verify the FastAPI backend is running on <code>{API_BASE_URL}</code>.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex rounded-full border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-slate-400"
        >
          Retry case library
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <div className="panel p-8">
        <p className="section-title">Case Library</p>
        <div className="mt-4 flex flex-col gap-3 text-sm text-slate-300 lg:flex-row lg:items-center lg:justify-between">
          <p>Choose one curated synthetic case. This interface does not support patient self-service or real data entry.</p>
          <div className="flex flex-wrap gap-2">
            <p className="chip">Demo workflow only</p>
            <p className="chip">Keyboard navigation: arrows, Home, End</p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2" role="list" aria-label="Synthetic case library">
        {cases.map((item, index) => {
          const crisis = item.crisis_state?.crisis_triggered;

          return (
            <Link
              key={item.case_id}
              to={`/cases/${item.case_id}`}
              ref={(element) => {
                cardRefs.current[index] = element;
              }}
              onKeyDown={(event) => handleCardKeyDown(event, index)}
              className={`panel block p-6 transition duration-200 hover:-translate-y-1 hover:border-teal-400/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${
                crisis ? "border-rose-500/70 bg-gradient-to-br from-rose-950/70 via-slate-900 to-orange-950/60" : ""
              }`}
              role="listitem"
              aria-label={`${item.case_id} ${item.case_label} ${crisis ? "crisis review" : "routine review"}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-300">{item.case_id}</p>
                  <h2 className="mt-2 text-xl font-semibold text-white">{item.case_label}</h2>
                </div>
                <span className={`chip ${statusTone(crisis)}`}>
                  {crisis ? "Crisis review" : "Routine review"}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-xs uppercase tracking-[0.16em] text-slate-300">
                <span className={`chip ${statusTone(crisis)}`}>Status: {crisis ? "Urgent" : "Non-crisis"}</span>
                <span className="chip">PHQ-9 {item.phq9.total_score}</span>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-700/60 bg-slate-950/50 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Demographics</p>
                  <p className="mt-2 text-sm text-white">{item.demographics.age_range}</p>
                  <p className="text-sm text-slate-300">{item.demographics.life_stage}</p>
                </div>
                <div className="rounded-2xl border border-slate-700/60 bg-slate-950/50 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">PHQ-9</p>
                  <p className="mt-2 text-sm text-white">Total score {item.phq9.total_score}</p>
                  <p className={`text-sm ${item.phq9.item_9_positive ? "text-rose-200" : "text-slate-300"}`}>
                    Item 9 {item.phq9.item_9_positive ? "positive" : "not positive"}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {item.presenting_concerns.map((concern) => (
                  <span key={concern} className="chip">
                    {concern}
                  </span>
                ))}
              </div>

              <div className="mt-5 grid gap-3 text-sm text-slate-300 sm:grid-cols-3">
                <p>
                  Vasomotor: <span className={severityTone(item.symptom_summary.vasomotor_symptoms)}>{item.symptom_summary.vasomotor_symptoms}</span>
                </p>
                <p>
                  Sleep: <span className={severityTone(item.symptom_summary.sleep_issues)}>{item.symptom_summary.sleep_issues}</span>
                </p>
                <p>
                  Mood: <span className={severityTone(item.symptom_summary.mood_symptoms)}>{item.symptom_summary.mood_symptoms}</span>
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

CaseLibrary.propTypes = {
  cases: PropTypes.arrayOf(PropTypes.object).isRequired,
  loading: PropTypes.bool,
  error: PropTypes.string,
  onRetry: PropTypes.func,
};

CaseLibrary.defaultProps = {
  loading: false,
  error: "",
  onRetry: () => {},
};
