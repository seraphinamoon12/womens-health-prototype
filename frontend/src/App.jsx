import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import AppErrorBoundary from "./components/AppErrorBoundary";
import CaseDetail from "./components/CaseDetail";
import CaseLibrary from "./components/CaseLibrary";
import DisclaimerModal from "./components/DisclaimerModal";
import FooterDisclaimer from "./components/FooterDisclaimer";
import ResetDemo from "./components/ResetDemo";
import SafetyHeader from "./components/SafetyHeader";
import { useCases } from "./context/CaseContext";

function HomeScreen() {
  const { cases, loadingCases, casesError, retryCases, refreshDemo, isRefreshingDemo, refreshError } = useCases();

  return (
    <div className="space-y-5">
      <ResetDemo onReset={refreshDemo} loading={isRefreshingDemo} error={refreshError} />
      <CaseLibrary cases={cases} loading={loadingCases} error={casesError} onRetry={retryCases} />
    </div>
  );
}

function NotFoundScreen() {
  return (
    <section className="panel border-rose-500/60 p-8">
      <p className="section-title text-rose-300">Page Not Available</p>
      <p className="mt-3 text-sm text-slate-300">
        This synthetic-only prototype only supports the case library and case review routes and is not for medical decision-making.
      </p>
    </section>
  );
}

export default function App() {
  const { health, healthError, refreshDemo, isRefreshingDemo, refreshError } = useCases();
  const [showSafetyModal, setShowSafetyModal] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const acknowledged = window.localStorage.getItem("week4-safety-modal-acknowledged");

    if (!acknowledged) {
      setShowSafetyModal(true);
    }
  }, []);

  function handleCloseSafetyModal() {
    window.localStorage.setItem("week4-safety-modal-acknowledged", "true");
    setShowSafetyModal(false);
  }

  return (
    <div className="min-h-screen bg-transparent">
      <DisclaimerModal open={showSafetyModal} onClose={handleCloseSafetyModal} />
      <SafetyHeader
        healthStatus={health.status}
        healthError={healthError}
        resetControl={(
          <ResetDemo
            onReset={refreshDemo}
            loading={isRefreshingDemo}
            error={refreshError}
            compact
          />
        )}
      />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AppErrorBoundary key={location.pathname}>
          <div key={location.pathname} className="route-fade">
            <Routes>
              <Route path="/" element={<HomeScreen />} />
              <Route path="/cases/:caseId" element={<CaseDetail />} />
              <Route path="*" element={<NotFoundScreen />} />
            </Routes>
          </div>
        </AppErrorBoundary>
      </main>
      <FooterDisclaimer />
    </div>
  );
}
