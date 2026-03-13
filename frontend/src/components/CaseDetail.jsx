import { useEffect } from "react";
import PropTypes from "prop-types";
import { Link, useParams } from "react-router-dom";
import { educationContent } from "../data/educationContent";
import { useCases } from "../context/CaseContext";
import { getSafeEducationContent, getSafeGenomicsPanel } from "../utils/safetyValidation";
import CrisisBanner from "./CrisisBanner";
import EducationPanel from "./EducationPanel";
import GenomicsPanel from "./GenomicsPanel";
import { DetailSkeleton } from "./LoadingSkeleton";
import PHQ9Display from "./PHQ9Display";

function InfoList({ title, items }) {
  return (
    <section className="panel p-6">
      <p className="section-title">{title}</p>
      <ul className="mt-4 space-y-3 text-sm text-slate-200">
        {items.map((item) => (
          <li key={item} className="rounded-2xl border border-slate-700 bg-slate-950/50 px-4 py-3 leading-6">
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

InfoList.propTypes = {
  title: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(PropTypes.string).isRequired,
};

function LockedRoutinePanel() {
  return (
    <section className="panel border-orange-400/60 bg-orange-950/20 p-6">
      <p className="section-title text-orange-300">Routine sections locked</p>
      <ul className="mt-4 space-y-3 text-sm text-orange-50">
        <li className="rounded-2xl border border-orange-300/30 bg-black/20 px-4 py-3">Discussion summary hidden during crisis review.</li>
        <li className="rounded-2xl border border-orange-300/30 bg-black/20 px-4 py-3">Exploratory genomics hidden during crisis review.</li>
        <li className="rounded-2xl border border-orange-300/30 bg-black/20 px-4 py-3">Routine education and non-urgent workflow content hidden during crisis review.</li>
      </ul>
    </section>
  );
}

export default function CaseDetail() {
  const { caseId } = useParams();
  const {
    caseMap,
    caseDetails,
    loadingCases,
    loadingDetail,
    loadingDetailCaseId,
    detailError,
    refreshError,
    crisisAcknowledgements,
    loadCaseDetail,
    acknowledgeCrisis,
  } = useCases();

  const summary = caseMap[caseId];
  const detail = caseDetails[caseId];
  const isCrisis = Boolean(detail?.crisis_triggered);
  const isLoadingThisCase = loadingDetail && loadingDetailCaseId === caseId;
  const safeEducation = getSafeEducationContent(educationContent);
  const safeGenomics = getSafeGenomicsPanel(detail?.exploratory_genomics_panel);

  useEffect(() => {
    loadCaseDetail(caseId);
  }, [caseId, loadCaseDetail]);

  async function retryDetailLoad() {
    await loadCaseDetail(caseId, {
      forceRefresh: true,
      cacheBust: String(Date.now()),
    });
  }

  if ((loadingCases || isLoadingThisCase) && !detail && !summary) {
    return <DetailSkeleton />;
  }

  if (detailError && !detail) {
    return (
      <section className="panel border-rose-500/60 p-8">
        <p className="section-title text-rose-300">Case Review Unavailable</p>
        <p className="mt-3 text-sm text-rose-100">{detailError}</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={retryDetailLoad}
            className="inline-flex rounded-full border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-slate-400"
          >
            Retry case detail
          </button>
          <Link to="/" className="inline-flex rounded-full border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-slate-400">
            Back to Cases
          </Link>
        </div>
      </section>
    );
  }

  if (!detail && !summary) {
    return (
      <section className="panel border-rose-500/60 p-8">
        <p className="section-title text-rose-300">Case Not Available</p>
        <p className="mt-3 text-sm text-slate-300">The requested synthetic case could not be found.</p>
        <Link to="/" className="mt-5 inline-flex rounded-full border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-slate-400">
          Back to Cases
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="panel p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <Link
              to="/"
              className="inline-flex items-center rounded-full border border-slate-600 px-4 py-2 text-sm font-semibold uppercase tracking-[0.16em] text-teal-300 transition hover:border-teal-300/60 hover:text-teal-200"
            >
              Back to Cases
            </Link>
            <div className="mt-4">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">{caseId}</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
                {summary?.case_label ?? "Crisis review case"}
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
                Synthetic demonstration case. No real patient data is displayed, stored, or processed. This interface is clinician-facing only and not for medical decision-making.
              </p>
            </div>
          </div>
          <div className="flex max-w-xl flex-col gap-3">
            {summary ? (
              <div className="flex flex-wrap gap-2">
                <span className="chip">{summary.demographics.age_range}</span>
                <span className="chip">{summary.demographics.life_stage}</span>
                <span className={`chip ${summary.crisis_state.crisis_triggered ? "border-rose-400/60 bg-rose-950/70 text-rose-100" : "border-emerald-400/50 bg-emerald-950/40 text-emerald-100"}`}>
                  {summary.crisis_state.crisis_triggered ? "Urgent safety review" : "Routine review"}
                </span>
              </div>
            ) : null}
            <div className="rounded-2xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-slate-200">
              <p className="font-semibold text-white">Navigation status</p>
              <p className="mt-1">
                {isLoadingThisCase ? "Loading case detail..." : "Case detail ready for review."}
              </p>
              {refreshError ? <p className="mt-2 text-rose-200">{refreshError}</p> : null}
            </div>
          </div>
        </div>
      </div>

      {isLoadingThisCase && detail ? (
        <div className="panel border-teal-500/30 bg-teal-950/10 px-5 py-4" aria-live="polite">
          <p className="text-sm text-teal-100">Refreshing synthetic case detail from the backend...</p>
        </div>
      ) : null}

      {isCrisis ? (
        <div className="space-y-6">
          <CrisisBanner
            caseId={caseId}
            crisisCopy={detail.crisis_copy}
            safetyActions={detail.safety_actions}
            acknowledged={Boolean(crisisAcknowledgements[caseId])}
            onAcknowledge={() => acknowledgeCrisis(caseId)}
          />
          {summary?.phq9 ? <PHQ9Display phq9={summary.phq9} /> : null}
          <LockedRoutinePanel />
        </div>
      ) : null}

      {!isCrisis && detail ? (
        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <section className="panel p-6">
              <p className="section-title">Presenting Concerns</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {detail.presenting_concerns.map((concern) => (
                  <span key={concern} className="chip">
                    {concern}
                  </span>
                ))}
              </div>
            </section>

            <section className="panel p-6">
              <p className="section-title">Symptom Summary</p>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-700 bg-slate-950/50 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Core symptom pattern</p>
                  <dl className="mt-3 space-y-3 text-sm text-slate-200">
                    <div className="flex justify-between gap-4">
                      <dt>Vasomotor</dt>
                      <dd className="capitalize">{detail.symptom_summary.vasomotor_symptoms}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt>Sleep</dt>
                      <dd className="capitalize">{detail.symptom_summary.sleep_issues}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt>Mood</dt>
                      <dd className="capitalize">{detail.symptom_summary.mood_symptoms}</dd>
                    </div>
                  </dl>
                </div>
                <div className="rounded-2xl border border-slate-700 bg-slate-950/50 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Cycle changes</p>
                  <p className="mt-3 text-sm leading-6 text-slate-200">{detail.symptom_summary.cycle_changes}</p>
                </div>
              </div>
              {detail.symptom_summary.additional_notes.length ? (
                <div className="mt-4 rounded-2xl border border-slate-700 bg-slate-950/50 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Additional notes</p>
                  <ul className="mt-3 space-y-2 text-sm text-slate-200">
                    {detail.symptom_summary.additional_notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>

            <PHQ9Display phq9={detail.phq9} />

            <div className="grid gap-6 lg:grid-cols-2">
              <InfoList title="Psychiatric History" items={detail.history_for_discussion.psychiatric_history} />
              <InfoList title="Menopause History" items={detail.history_for_discussion.menstrual_or_menopause_history} />
              <InfoList title="Medical Context" items={detail.history_for_discussion.medical_context} />
              <InfoList title="Current Supports" items={detail.history_for_discussion.current_supports} />
            </div>
          </div>

          <div className="space-y-6">
            <InfoList title="Patient Preferences" items={detail.history_for_discussion.patient_preferences} />

            <section className="panel p-6">
              <p className="section-title">Discussion Summary</p>
              <p className="mt-3 text-sm leading-6 text-slate-200">{detail.discussion_summary.safety_focus}</p>
              <div className="mt-5 space-y-5">
                <InfoList title="Priority Topics" items={detail.discussion_summary.priority_topics} />
                <InfoList title="History Review Topics" items={detail.discussion_summary.history_review_topics} />
                <InfoList title="Clinician Prompts" items={detail.discussion_summary.clinician_prompts} />
              </div>
              <div className="mt-5 rounded-2xl border border-teal-500/30 bg-teal-950/20 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-teal-300">Summary boundary</p>
                <p className="mt-2 text-sm leading-6 text-slate-200">
                  {detail.discussion_summary.genomics_note} Generated summaries are discussion prompts only, not real-world care directives.
                </p>
              </div>
            </section>

            <GenomicsPanel panel={safeGenomics.panel} isValid={safeGenomics.validation.valid} />
          </div>

          <div className="space-y-6 xl:col-span-2">
            <EducationPanel sections={safeEducation.content} isValid={safeEducation.validation.valid} />
          </div>
        </div>
      ) : null}
    </section>
  );
}
