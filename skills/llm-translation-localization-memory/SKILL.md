---
name: llm-translation-localization-memory
description: >-
  Use when: Localizing UI strings, help centers, marketing pages, or product docs into multiple target languages. Executes production-grade LLM translation and software localization with terminology glossaries, translation memory matching, interpolation-token and ICU syntax preservation, and automated QA checks. Produces: Locale style guide and filtered glossary / DNT injector. | Kích hoạt khi cần: Quy trình dịch thuật và bản địa hóa khóa thuật ngữ với bộ nhớ dịch - Thực thi dịch thuật LLM và bản địa hóa phần mềm cấp production với bảng thuật ngữ khóa cứng, đối khớp translation memory, bảo toàn biến nội suy/ICU và kiểm tra QA tự động..
---

# Glossary-Locked Neural Translation and Localization Workflows (Quy trình dịch thuật và bản địa hóa khóa thuật ngữ với bộ nhớ dịch)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** AI, LLM & Agent Engineering | **Repository:** `vbc-official/llm-translation-localization-memory`
> **VI Summary:** Thực thi dịch thuật LLM và bản địa hóa phần mềm cấp production với bảng thuật ngữ khóa cứng, đối khớp translation memory, bảo toàn biến nội suy/ICU và kiểm tra QA tự động.

## 1. When to Use / Khi nào kích hoạt
- Localizing UI strings, help centers, marketing pages, or product docs into multiple target languages.
- Preventing LLMs from translating brand names, code tokens, `{variables}`, or ICU pluralization syntax.
- Maintaining consistent domain terminology across hundreds of pages and multiple releases.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Never translate UI or technical strings in isolation without domain context, glossary terms, and style/register rules.
- Protect non-translatable tokens (template variables, HTML/Markdown tags, URLs, code spans) deterministically before and after LLM calls.
- Leverage Translation Memory (TM) for exact/fuzzy matches first to guarantee consistency and cut token costs.
- Run automated post-translation QA (variable parity, length limits, glossary adherence) before merging.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Source Content & Format** | JSON/YAML i18n keys, ICU MessageFormat, Markdown, or HTML with key context notes. |
| **Target Locales & Tone** | BCP-47 locale codes (e.g., `es-ES`, `ja-JP`, `vi-VN`) and formality register. |
| **Terminology Glossary** | Approved term mappings and explicit Do-Not-Translate (DNT) brand/product terms. |
| **Length & UI Constraints** | Character expansion limits for buttons, headers, or SMS templates. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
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

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Variable Parity Invariant: `extract_variables(source) === extract_variables(target)` (set and count equality) must hold for 100% of UI strings.
- DNT Preservation Rule: Every term in the Do-Not-Translate list must appear unmodified in the target string if present in source.
- UI Expansion Buffer: Budget ~30% to 40% character expansion when translating concise English UI labels into German, French, or Spanish.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Translating `{userName}` into `{nombreUsuario}`, which crashes the application's i18n runtime.
- [!] Translating each UI string one-by-one without key descriptions (e.g., translating 'Save' as a noun vs. verb).
- [!] Dumping a 2,000-term glossary into every prompt instead of filtering to terms present in the batch.

### Verification Checklist
- [ ] Locale style guide and filtered glossary / DNT injector.
- [ ] Translation Memory lookup and batching pipeline.
- [ ] Deterministic QA validator (template variables, tags, glossary, length).
- [ ] Localized output bundle with flagged exceptions for human review.
