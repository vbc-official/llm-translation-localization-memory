import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
