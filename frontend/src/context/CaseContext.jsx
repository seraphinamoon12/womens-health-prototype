import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { fetchCaseDetail, fetchCases, fetchHealth, reloadDemoData } from "../services/api";

const CaseContext = createContext(null);

function indexCasesById(caseList) {
  return caseList.reduce((accumulator, entry) => {
    accumulator[entry.case_id] = entry;
    return accumulator;
  }, {});
}

export function CaseProvider({ children }) {
  const [cases, setCases] = useState([]);
  const [caseMap, setCaseMap] = useState({});
  const [caseDetails, setCaseDetails] = useState({});
  const [loadingCases, setLoadingCases] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [loadingDetailCaseId, setLoadingDetailCaseId] = useState("");
  const [isRefreshingDemo, setIsRefreshingDemo] = useState(false);
  const [casesError, setCasesError] = useState("");
  const [detailError, setDetailError] = useState("");
  const [refreshError, setRefreshError] = useState("");
  const [health, setHealth] = useState({ status: "unknown" });
  const [healthError, setHealthError] = useState("");
  const [crisisAcknowledgements, setCrisisAcknowledgements] = useState({});
  const detailRequestRef = useRef(null);

  const loadDashboardData = useCallback(async (options = {}) => {
    const { cacheBust = "", preserveCurrentCases = false } = options;

    setLoadingCases(true);
    setCasesError("");
    setHealthError("");

    try {
      const [caseListResult, healthResult] = await Promise.allSettled([
        fetchCases({ cacheBust }),
        fetchHealth(),
      ]);

      if (caseListResult.status === "fulfilled") {
        startTransition(() => {
          setCases(caseListResult.value);
          setCaseMap(indexCasesById(caseListResult.value));
        });
      } else {
        const message =
          caseListResult.reason instanceof Error
            ? caseListResult.reason.message
            : "Unable to reach backend.";
        setCasesError(message);
        if (!preserveCurrentCases) {
          setCases([]);
          setCaseMap({});
        }
      }

      if (healthResult.status === "fulfilled") {
        setHealth(healthResult.value);
      } else {
        const message =
          healthResult.reason instanceof Error
            ? healthResult.reason.message
            : "Unable to complete backend health check.";
        setHealthError(message);
        setHealth((current) => ({
          ...current,
          status: "unknown",
        }));
      }
    } finally {
      setLoadingCases(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function runInitialLoad() {
      if (!isMounted) {
        return;
      }

      await loadDashboardData();
    }

    runInitialLoad();

    return () => {
      isMounted = false;
    };
  }, [loadDashboardData]);

  const loadCaseDetail = useCallback(
    async (caseId, options = {}) => {
      const { forceRefresh = false, cacheBust = "" } = options;

      if (!caseId) {
        return null;
      }

      if (!forceRefresh && caseDetails[caseId]) {
        return caseDetails[caseId];
      }

      detailRequestRef.current = caseId;
      setLoadingDetail(true);
      setLoadingDetailCaseId(caseId);
      setDetailError("");

      try {
        const detail = await fetchCaseDetail(caseId, { cacheBust });

        if (detailRequestRef.current !== caseId) {
          return null;
        }

        startTransition(() => {
          setCaseDetails((current) => ({
            ...current,
            [caseId]: detail,
          }));
        });

        return detail;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to load case detail.";
        setDetailError(message);
        return null;
      } finally {
        if (detailRequestRef.current === caseId) {
          setLoadingDetail(false);
          setLoadingDetailCaseId("");
        }
      }
    },
    [caseDetails],
  );

  const refreshDemo = useCallback(async () => {
    const refreshToken = String(Date.now());

    setIsRefreshingDemo(true);
    setRefreshError("");

    try {
      await reloadDemoData();
      startTransition(() => {
        setCaseDetails({});
        setCrisisAcknowledgements({});
      });
      await loadDashboardData({ cacheBust: refreshToken, preserveCurrentCases: true });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to refresh demo data.";
      setRefreshError(message);
      throw error;
    } finally {
      setIsRefreshingDemo(false);
    }
  }, [loadDashboardData]);

  const retryCases = useCallback(async () => {
    await loadDashboardData({ cacheBust: String(Date.now()), preserveCurrentCases: true });
  }, [loadDashboardData]);

  function acknowledgeCrisis(caseId) {
    setCrisisAcknowledgements((current) => ({
      ...current,
      [caseId]: true,
    }));
  }

  const value = useMemo(
    () => ({
      cases,
      caseMap,
      caseDetails,
      loadingCases,
      loadingDetail,
      loadingDetailCaseId,
      isRefreshingDemo,
      casesError,
      detailError,
      refreshError,
      health,
      healthError,
      crisisAcknowledgements,
      loadCaseDetail,
      acknowledgeCrisis,
      refreshDemo,
      retryCases,
    }),
    [
      cases,
      caseMap,
      caseDetails,
      loadingCases,
      loadingDetail,
      loadingDetailCaseId,
      isRefreshingDemo,
      casesError,
      detailError,
      refreshError,
      health,
      healthError,
      crisisAcknowledgements,
      loadCaseDetail,
      refreshDemo,
      retryCases,
    ],
  );

  return <CaseContext.Provider value={value}>{children}</CaseContext.Provider>;
}

CaseProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export function useCases() {
  const context = useContext(CaseContext);

  if (!context) {
    throw new Error("useCases must be used inside a CaseProvider.");
  }

  return context;
}
