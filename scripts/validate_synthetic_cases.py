#!/usr/bin/env python3

import json
import sys
from pathlib import Path

from jsonschema import Draft202012Validator


REPO_ROOT = Path(__file__).resolve().parents[1]
SCHEMA_PATH = REPO_ROOT / "docs" / "synthetic-data-schema.json"
DATA_PATH = REPO_ROOT / "src" / "data" / "synthetic_cases.json"


def main() -> int:
    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))

    validator = Draft202012Validator(schema)
    errors = sorted(validator.iter_errors(data), key=lambda err: list(err.absolute_path))
    if errors:
        print("Synthetic case validation failed.", file=sys.stderr)
        for error in errors:
            path = "$"
            if error.absolute_path:
                path += "".join(f"[{part!r}]" for part in error.absolute_path)
            print(f"- {path}: {error.message}", file=sys.stderr)
        return 1

    print("Synthetic case validation passed.")
    print(f"Validated {DATA_PATH.relative_to(REPO_ROOT)} against {SCHEMA_PATH.relative_to(REPO_ROOT)}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
