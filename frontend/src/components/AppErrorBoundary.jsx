import React from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    // Keep console visibility in demo/dev without crashing the whole app.
    // eslint-disable-next-line no-console
    console.error("Prototype UI error boundary caught an exception.", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="panel border-rose-500/60 p-8">
          <p className="section-title text-rose-300">Demo Screen Recovered</p>
          <h2 className="mt-3 text-2xl font-semibold text-white">The interface hit an unexpected error.</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
            The prototype remains synthetic only, clinician-facing only, and not for medical decision-making. Use the controls below to return to the case library or reload the demo shell.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-full border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:border-slate-400"
            >
              Back to Cases
            </Link>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center rounded-full border border-teal-400/40 bg-teal-950/40 px-4 py-2 text-sm font-semibold text-teal-100 transition hover:border-teal-300/60 hover:bg-teal-900/50"
            >
              Reload Demo Shell
            </button>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}

AppErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
};
