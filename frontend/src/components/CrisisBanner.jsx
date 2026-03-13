import PropTypes from "prop-types";

export default function CrisisBanner({ caseId, crisisCopy, safetyActions, acknowledged, onAcknowledge }) {
  return (
    <section className="rounded-[2rem] border-2 border-rose-400 bg-gradient-to-br from-rose-900 via-red-950 to-orange-900 p-8 text-rose-50 shadow-[0_24px_80px_rgba(127,29,29,0.45)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-orange-200">Urgent safety review required</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Routine review is locked for this case.</h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-rose-50/95">{crisisCopy}</p>
        </div>
        <div className="rounded-3xl border border-orange-200/40 bg-black/20 px-5 py-4 text-sm">
          <p className="font-semibold uppercase tracking-[0.18em] text-orange-200">Case</p>
          <p className="mt-2 text-lg text-white">{caseId}</p>
          <p className="mt-2 text-rose-100">PHQ-9 item 9 positive. Follow immediate clinician safety assessment workflow.</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="rounded-3xl border border-rose-200/30 bg-black/20 p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-200">Safety actions</p>
          <ol className="mt-4 space-y-3 text-sm leading-6 text-rose-50">
            {safetyActions.map((action) => (
              <li key={action} className="rounded-2xl border border-rose-200/20 bg-white/5 px-4 py-3">
                {action}
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-3xl border border-orange-200/35 bg-black/20 p-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-200">Acknowledgement</p>
          <p className="mt-3 text-sm leading-6 text-rose-50">
            Crisis mode remains active for the full review. Routine education, genomics, and discussion summary content stay hidden.
          </p>
          <button
            type="button"
            onClick={onAcknowledge}
            className={`mt-5 w-full rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
              acknowledged
                ? "border-emerald-300 bg-emerald-500/20 text-emerald-100"
                : "border-orange-200 bg-orange-500/20 text-orange-50 hover:bg-orange-500/30"
            }`}
          >
            {acknowledged ? "Crisis review acknowledged" : "Acknowledge crisis review mode"}
          </button>
          <p className="mt-3 text-xs uppercase tracking-[0.18em] text-orange-100/90">
            Synthetic workflow only. Use 988 or emergency services if acute self-harm concern is present.
          </p>
        </div>
      </div>
    </section>
  );
}

CrisisBanner.propTypes = {
  caseId: PropTypes.string.isRequired,
  crisisCopy: PropTypes.string.isRequired,
  safetyActions: PropTypes.arrayOf(PropTypes.string).isRequired,
  acknowledged: PropTypes.bool,
  onAcknowledge: PropTypes.func.isRequired,
};

CrisisBanner.defaultProps = {
  acknowledged: false,
};
