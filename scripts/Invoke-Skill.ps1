<#
.SYNOPSIS
PowerShell runner for standalone skill repository llm-translation-localization-memory.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/llm-translation-localization-memory'
)

$ErrorActionPreference = 'Stop'
$SkillId = '197'
$SkillSlug = 'llm-translation-localization-memory'
$RepoUrl = 'https://github.com/vbc-official/llm-translation-localization-memory.git'

$RequiredInputs = @(
    @{ Field = 'Source Content & Format'; Detail = 'JSON/YAML i18n keys, ICU MessageFormat, Markdown, or HTML with key context notes.' },
    @{ Field = 'Target Locales & Tone'; Detail = 'BCP-47 locale codes (e.g., `es-ES`, `ja-JP`, `vi-VN`) and formality register.' },
    @{ Field = 'Terminology Glossary'; Detail = 'Approved term mappings and explicit Do-Not-Translate (DNT) brand/product terms.' },
    @{ Field = 'Length & UI Constraints'; Detail = 'Character expansion limits for buttons, headers, or SMS templates.' }
)
$Checklist = @(
    'Locale style guide and filtered glossary / DNT injector.',
    'Translation Memory lookup and batching pipeline.',
    'Deterministic QA validator (template variables, tags, glossary, length).',
    'Localized output bundle with flagged exceptions for human review.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Glossary-Locked Neural Translation and Localization Workflows'
            Category = 'AI, LLM & Agent Engineering'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
