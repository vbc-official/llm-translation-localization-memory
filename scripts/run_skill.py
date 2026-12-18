#!/usr/bin/env python3
"""Python runner and input validator for llm-translation-localization-memory."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "197",
  "slug": "llm-translation-localization-memory",
  "title": "Glossary-Locked Neural Translation and Localization Workflows",
  "description": "Executes production-grade LLM translation and software localization with terminology glossaries, translation memory matching, interpolation-token and ICU syntax preservation, and automated QA checks.",
  "category": "AI, LLM & Agent Engineering",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Source Content & Format",
      "detail": "JSON/YAML i18n keys, ICU MessageFormat, Markdown, or HTML with key context notes."
    },
    {
      "field": "Target Locales & Tone",
      "detail": "BCP-47 locale codes (e.g., `es-ES`, `ja-JP`, `vi-VN`) and formality register."
    },
    {
      "field": "Terminology Glossary",
      "detail": "Approved term mappings and explicit Do-Not-Translate (DNT) brand/product terms."
    },
    {
      "field": "Length & UI Constraints",
      "detail": "Character expansion limits for buttons, headers, or SMS templates."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Extract Template Variables and Match Translation Memory",
      "actions": [
        "Identify and mask/protect variables (`{count}`, `{{name}}`, `%s`), HTML tags, and markdown links.",
        "Look up exact matches in existing Translation Memory so unchanged strings are reused verbatim."
      ]
    },
    {
      "stepTitle": "Inject Context, Glossary, and Register Rules",
      "actions": [
        "Include only the glossary entries whose source terms actually appear in the current batch.",
        "Specify target locale conventions (date/currency formats, formal vs. informal address, gender-neutral phrasing)."
      ]
    },
    {
      "stepTitle": "Translate in Coherent Batches",
      "actions": [
        "Group related UI keys or adjacent document paragraphs together so the model resolves pronouns and UI context accurately.",
        "Output strict JSON mapping `key -> translated_text`."
      ]
    },
    {
      "stepTitle": "Run Deterministic Localization QA Checks",
      "actions": [
        "Verify 100% variable parity (every `{var}` and HTML tag in source appears identically in target, with no extra or broken tags).",
        "Verify Do-Not-Translate terms were preserved verbatim and character length fits any UI max-length constraint."
      ]
    },
    {
      "stepTitle": "Escalate Flagged Strings and Update TM",
      "actions": [
        "Re-run or flag strings failing variable-parity, glossary, or back-translation semantic checks for native reviewer sign-off.",
        "Commit approved translations back into Translation Memory."
      ]
    }
  ],
  "rules": [
    "Variable Parity Invariant: `extract_variables(source) === extract_variables(target)` (set and count equality) must hold for 100% of UI strings.",
    "DNT Preservation Rule: Every term in the Do-Not-Translate list must appear unmodified in the target string if present in source.",
    "UI Expansion Buffer: Budget ~30% to 40% character expansion when translating concise English UI labels into German, French, or Spanish."
  ],
  "pitfalls": [
    "Translating `{userName}` into `{nombreUsuario}`, which crashes the application's i18n runtime.",
    "Translating each UI string one-by-one without key descriptions (e.g., translating 'Save' as a noun vs. verb).",
    "Dumping a 2,000-term glossary into every prompt instead of filtering to terms present in the batch."
  ],
  "checklist": [
    "Locale style guide and filtered glossary / DNT injector.",
    "Translation Memory lookup and batching pipeline.",
    "Deterministic QA validator (template variables, tags, glossary, length).",
    "Localized output bundle with flagged exceptions for human review."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
