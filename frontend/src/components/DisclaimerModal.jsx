import PropTypes from "prop-types";

export default function DisclaimerModal({ open, onClose }) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 px-4 py-8 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="safety-disclaimer-title"
    >
      <div className="panel max-w-2xl border-rose-500/40 p-6 sm:p-8">
        <p className="section-title text-rose-300">Important Safety Disclaimers</p>
        <h2 id="safety-disclaimer-title" className="mt-3 text-2xl font-semibold text-white">
          Clinician education interface only
        </h2>
        <ul className="mt-5 space-y-3 text-sm leading-6 text-slate-200">
          <li className="rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3">
            This prototype is for clinician education and workflow demonstration only using synthetic cases.
          </li>
          <li className="rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3">
            It must not be used to diagnose, triage, or otherwise direct real patient care. It is not for medical decision-making.
          </li>
          <li className="rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3">
            Educational content is for discussion only, and the genomics display is exploratory only and not used for real-world care decisions.
          </li>
          <li className="rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3">
            Positive PHQ-9 item 9 responses require immediate clinician safety assessment and crisis workflow review.
          </li>
        </ul>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 inline-flex rounded-full border border-teal-400/40 bg-teal-950/40 px-5 py-2 text-sm font-semibold text-teal-100 transition hover:border-teal-300/60 hover:bg-teal-900/50"
        >
          Acknowledge safety boundaries
        </button>
      </div>
    </div>
  );
}

DisclaimerModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};
