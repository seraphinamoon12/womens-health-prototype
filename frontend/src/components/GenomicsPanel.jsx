import PropTypes from "prop-types";

export default function GenomicsPanel({ panel, isValid }) {
  if (!isValid) {
    return (
      <section className="panel border-amber-500/50 bg-amber-950/20 p-6">
        <p className="section-title text-amber-300">Exploratory Genomics Locked</p>
        <p className="mt-3 text-sm leading-6 text-amber-50">
          The genomics display was withheld because it did not satisfy the exploratory-only safety checks.
        </p>
      </section>
    );
  }

  return (
    <section className="panel p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="section-title">Exploratory Genomics</p>
          <p className="mt-2 text-sm text-slate-300">{panel.disclaimer}</p>
          <p className="mt-2 text-sm text-slate-400">
            Mock SNP display with genotype only. No phenotype conversion, care linkage, or personalized scoring is shown.
          </p>
        </div>
        <span className="chip">Exploratory only</span>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {panel.markers.map((marker) => (
          <article key={`${marker.gene}-${marker.variant}`} className="rounded-2xl border border-slate-700 bg-slate-950/60 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{marker.gene}</p>
            <h3 className="mt-2 text-lg font-semibold text-white">{marker.variant}</h3>
            <p className="mt-2 text-sm text-slate-200">Genotype {marker.genotype}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

GenomicsPanel.propTypes = {
  isValid: PropTypes.bool.isRequired,
  panel: PropTypes.shape({
    disclaimer: PropTypes.string.isRequired,
    markers: PropTypes.arrayOf(
      PropTypes.shape({
        gene: PropTypes.string.isRequired,
        variant: PropTypes.string.isRequired,
        genotype: PropTypes.string.isRequired,
      }),
    ).isRequired,
  }).isRequired,
};
