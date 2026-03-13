#!/usr/bin/env python3
"""Reload canonical synthetic demo cases from JSON."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from urllib import error, request


REPO_ROOT = Path(__file__).resolve().parents[2]
BACKEND_ROOT = REPO_ROOT / "backend"
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.models.case import SyntheticCase  # noqa: E402


DEFAULT_TARGET = REPO_ROOT / "src" / "data" / "synthetic_cases.json"
DEFAULT_RELOAD_URL = "http://127.0.0.1:8000/cases/reload"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Validate synthetic cases from JSON, overwrite the canonical seed file, and optionally clear the backend case cache."
    )
    parser.add_argument(
        "--source",
        type=Path,
        default=DEFAULT_TARGET,
        help="Source JSON file containing curated synthetic cases.",
    )
    parser.add_argument(
        "--target",
        type=Path,
        default=DEFAULT_TARGET,
        help="Target path for the canonical synthetic case file.",
    )
    parser.add_argument(
        "--skip-reload",
        action="store_true",
        help="Do not call the running backend reload endpoint after writing the file.",
    )
    parser.add_argument(
        "--reload-url",
        default=DEFAULT_RELOAD_URL,
        help="POST endpoint used to clear the running backend cache after seeding.",
    )
    return parser.parse_args()


def load_cases(path: Path) -> list[dict]:
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError as exc:
        raise SystemExit(f"Source file not found: {path}") from exc
    except json.JSONDecodeError as exc:
        raise SystemExit(f"Source file is not valid JSON: {path}") from exc

    if not isinstance(payload, list):
        raise SystemExit("Synthetic case seed must be a JSON array.")

    validated = [SyntheticCase.model_validate(item).model_dump(mode="json") for item in payload]
    return validated


def write_cases(path: Path, cases: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(cases, indent=2) + "\n", encoding="utf-8")


def trigger_reload(reload_url: str) -> str:
    http_request = request.Request(reload_url, method="POST")
    try:
        with request.urlopen(http_request, timeout=5) as response:
            return response.read().decode("utf-8").strip()
    except error.URLError as exc:
        raise SystemExit(
            "Synthetic cases were written, but the backend cache reload failed. "
            f"Start the API and retry, or use --skip-reload. Detail: {exc}"
        ) from exc


def main() -> None:
    args = parse_args()
    validated_cases = load_cases(args.source.resolve())
    write_cases(args.target.resolve(), validated_cases)

    print(
        f"Wrote {len(validated_cases)} validated synthetic cases to {args.target.resolve()}."
    )
    print("Safety scope: synthetic only | clinician-facing only | not for medical decision-making.")

    if args.skip_reload:
        print("Skipped backend cache reload.")
        return

    response_body = trigger_reload(args.reload_url)
    print(f"Backend reload response: {response_body}")


if __name__ == "__main__":
    main()
