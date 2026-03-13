import PropTypes from "prop-types";

function responseTone(score, itemNumber) {
  if (itemNumber === 9 && score > 0) {
    return "border-rose-400 bg-rose-950/70 text-rose-100";
  }

  if (score >= 2) {
    return "border-amber-400/50 bg-amber-950/40 text-amber-100";
  }

  return "border-slate-700 bg-slate-950/60 text-slate-200";
}

export default function PHQ9Display({ phq9, responses }) {
  const itemScores = responses ?? [];

  return (
    <section className="panel p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="section-title">PHQ-9 Results</p>
          <p className="mt-2 text-sm text-slate-300">
            PHQ-9 is a screening instrument only and does not establish a diagnosis.
          </p>
        </div>
        <span className={`chip ${phq9.item_9_positive ? "border-rose-400/60 bg-rose-950/70 text-rose-100" : ""}`}>
          {phq9.item_9_positive ? "Item 9 positive" : "Routine review"}
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-700 bg-slate-950/60 p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Total score</p>
          <p className="mt-2 text-3xl font-semibold text-white">{phq9.total_score}</p>
        </div>
        <div className="rounded-2xl border border-slate-700 bg-slate-950/60 p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Severity band</p>
          <p className="mt-2 text-lg font-semibold capitalize text-white">{phq9.severity_band}</p>
        </div>
        <div className={`rounded-2xl border p-4 ${phq9.item_9_positive ? "border-rose-400 bg-rose-950/50" : "border-slate-700 bg-slate-950/60"}`}>
          <p className="text-xs uppercase tracking-[0.18em] text-slate-300">Item 9 status</p>
          <p className="mt-2 text-lg font-semibold text-white">{phq9.item_9_positive ? `Positive (${phq9.item_9_score})` : "Not positive"}</p>
        </div>
      </div>

      {itemScores.length === 9 ? (
        <div className="mt-6">
          <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Item responses</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {itemScores.map((score, index) => (
              <div key={`${index + 1}-${score}`} className={`rounded-2xl border p-4 ${responseTone(score, index + 1)}`}>
                <p className="text-xs uppercase tracking-[0.18em]">Item {index + 1}</p>
                <p className="mt-2 text-2xl font-semibold">{score}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

PHQ9Display.propTypes = {
  phq9: PropTypes.shape({
    total_score: PropTypes.number.isRequired,
    severity_band: PropTypes.string.isRequired,
    item_9_score: PropTypes.number.isRequired,
    item_9_positive: PropTypes.bool.isRequired,
  }).isRequired,
  responses: PropTypes.arrayOf(PropTypes.number),
};

PHQ9Display.defaultProps = {
  responses: [],
};
