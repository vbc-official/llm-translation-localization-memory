# Glossary-Locked Neural Translation and Localization Workflows (Quy trình dịch thuật và bản địa hóa khóa thuật ngữ với bộ nhớ dịch)

> **Category / Danh mục:** AI, LLM & Agent Engineering | **Repository:** `vbc-official/llm-translation-localization-memory` | **License:** MIT

- **EN:** Executes production-grade LLM translation and software localization with terminology glossaries, translation memory matching, interpolation-token and ICU syntax preservation, and automated QA checks.
- **VI:** **Quy trình dịch thuật và bản địa hóa khóa thuật ngữ với bộ nhớ dịch** - Thực thi dịch thuật LLM và bản địa hóa phần mềm cấp production với bảng thuật ngữ khóa cứng, đối khớp translation memory, bảo toàn biến nội suy/ICU và kiểm tra QA tự động.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Glossary-Locked Neural Translation and Localization Workflows** (**Quy trình dịch thuật và bản địa hóa khóa thuật ngữ với bộ nhớ dịch**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Localizing UI strings, help centers, marketing pages, or product docs into multiple target languages.
- Preventing LLMs from translating brand names, code tokens, `{variables}`, or ICU pluralization syntax.
- Maintaining consistent domain terminology across hundreds of pages and multiple releases.

**Sample Prompts (EN / VI):**
- *"Use `llm-translation-localization-memory` to execute Glossary-Locked Neural Translation and Localization Workflows for my current project."*
- *"Áp dụng skill `llm-translation-localization-memory` (Quy trình dịch thuật và bản địa hóa khóa thuật ngữ với bộ nhớ dịch) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Glossary-Locked Neural Translation and Localization Workflows."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Never translate UI or technical strings in isolation without domain context, glossary terms, and style/register rules.
- Protect non-translatable tokens (template variables, HTML/Markdown tags, URLs, code spans) deterministically before and after LLM calls.
- Leverage Translation Memory (TM) for exact/fuzzy matches first to guarantee consistency and cut token costs.
- Run automated post-translation QA (variable parity, length limits, glossary adherence) before merging.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Source Content & Format** | JSON/YAML i18n keys, ICU MessageFormat, Markdown, or HTML with key context notes. |
| **Target Locales & Tone** | BCP-47 locale codes (e.g., `es-ES`, `ja-JP`, `vi-VN`) and formality register. |
| **Terminology Glossary** | Approved term mappings and explicit Do-Not-Translate (DNT) brand/product terms. |
| **Length & UI Constraints** | Character expansion limits for buttons, headers, or SMS templates. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Source Content & Format": "<JSON/YAML i18n keys, ICU MessageFormat, Markdown>",
  "Target Locales & Tone": "<BCP-47 locale codes (e.g., `es-ES`, `ja-JP`, `vi>",
  "Terminology Glossary": "<Approved term mappings and explicit Do-Not-Trans>",
  "Length & UI Constraints": "<Character expansion limits for buttons, headers,>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Extract Template Variables and Match Translation Memory
  - Identify and mask/protect variables (`{count}`, `{{name}}`, `%s`), HTML tags, and markdown links.
  - Look up exact matches in existing Translation Memory so unchanged strings are reused verbatim.

### Step 2: Inject Context, Glossary, and Register Rules
  - Include only the glossary entries whose source terms actually appear in the current batch.
  - Specify target locale conventions (date/currency formats, formal vs. informal address, gender-neutral phrasing).

### Step 3: Translate in Coherent Batches
  - Group related UI keys or adjacent document paragraphs together so the model resolves pronouns and UI context accurately.
  - Output strict JSON mapping `key -> translated_text`.

### Step 4: Run Deterministic Localization QA Checks
  - Verify 100% variable parity (every `{var}` and HTML tag in source appears identically in target, with no extra or broken tags).
  - Verify Do-Not-Translate terms were preserved verbatim and character length fits any UI max-length constraint.

### Step 5: Escalate Flagged Strings and Update TM
  - Re-run or flag strings failing variable-parity, glossary, or back-translation semantic checks for native reviewer sign-off.
  - Commit approved translations back into Translation Memory.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Variable Parity Invariant: `extract_variables(source) === extract_variables(target)` (set and count equality) must hold for 100% of UI strings.
- DNT Preservation Rule: Every term in the Do-Not-Translate list must appear unmodified in the target string if present in source.
- UI Expansion Buffer: Budget ~30% to 40% character expansion when translating concise English UI labels into German, French, or Spanish.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Translating `{userName}` into `{nombreUsuario}`, which crashes the application's i18n runtime.
- [!] Translating each UI string one-by-one without key descriptions (e.g., translating 'Save' as a noun vs. verb).
- [!] Dumping a 2,000-term glossary into every prompt instead of filtering to terms present in the batch.

### Verification Checklist
- [ ] Locale style guide and filtered glossary / DNT injector.
- [ ] Translation Memory lookup and batching pipeline.
- [ ] Deterministic QA validator (template variables, tags, glossary, length).
- [ ] Localized output bundle with flagged exceptions for human review.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/llm-translation-localization-memory.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\llm-translation-localization-memory` (Windows) or `~/.gemini/config/plugins/llm-translation-localization-memory` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/llm-translation-localization-memory/` into `.agents/skills/llm-translation-localization-memory` or `.claude/skills/llm-translation-localization-memory`.

### Repository Layout / Cấu trúc tệp
```text
llm-translation-localization-memory/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/llm-translation-localization-memory/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
