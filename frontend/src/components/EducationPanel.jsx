import PropTypes from "prop-types";

function EducationCard({ title, summary, bullets, discussionOnlyLabel }) {
  return (
    <article className="rounded-3xl border border-slate-700 bg-slate-950/50 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <span className="chip border-teal-500/40 bg-teal-950/30 text-teal-100">{discussionOnlyLabel}</span>
      </div>
      <p className="mt-3 text-sm leading-6 text-slate-200">{summary}</p>
      <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-300">
        {bullets.map((bullet) => (
          <li key={bullet} className="rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3">
            {bullet}
          </li>
        ))}
      </ul>
    </article>
  );
}

EducationCard.propTypes = {
  title: PropTypes.string.isRequired,
  summary: PropTypes.string.isRequired,
  bullets: PropTypes.arrayOf(PropTypes.string).isRequired,
  discussionOnlyLabel: PropTypes.string.isRequired,
};

export default function EducationPanel({ sections, isValid }) {
  if (!isValid) {
    return (
      <section className="panel border-amber-500/50 bg-amber-950/20 p-6">
        <p className="section-title text-amber-300">Education Content Locked</p>
        <p className="mt-3 text-sm leading-6 text-amber-50">
          Education content was withheld because the current payload did not satisfy the discussion-only safety checks.
        </p>
      </section>
    );
  }

  return (
    <section className="panel p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="section-title">Menopause Education</p>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
            General clinician discussion content only. No care directives, stepwise instructions, or automated care logic are shown.
          </p>
        </div>
        <span className="chip border-teal-500/40 bg-teal-950/30 text-teal-100">For educational discussion only</span>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        {sections.map((section) => (
          <EducationCard key={section.id} {...section} />
        ))}
      </div>
    </section>
  );
}

EducationPanel.propTypes = {
  sections: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      title: PropTypes.string.isRequired,
      summary: PropTypes.string.isRequired,
      bullets: PropTypes.arrayOf(PropTypes.string).isRequired,
      discussionOnlyLabel: PropTypes.string.isRequired,
    }),
  ).isRequired,
  isValid: PropTypes.bool.isRequired,
};
