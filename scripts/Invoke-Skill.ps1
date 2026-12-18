<#
.SYNOPSIS
PowerShell runner for standalone skill repository mob-appstore-playstore-review-prep.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/mob-appstore-playstore-review-prep'
)

$ErrorActionPreference = 'Stop'
$SkillId = '087'
$SkillSlug = 'mob-appstore-playstore-review-prep'
$RepoUrl = 'https://github.com/vbc-official/mob-appstore-playstore-review-prep.git'

$RequiredInputs = @(
    @{ Field = 'App Capabilities'; Detail = 'Auth methods, IAP/payments, UGC, background location, health, or kids/age rating.' },
    @{ Field = 'SDK Inventory'; Detail = 'All analytics, crash, ads, and payment SDKs bundled in the binary.' },
    @{ Field = 'Store Metadata'; Detail = 'Screenshots, privacy policy URL, support URL, and reviewer demo account.' },
    @{ Field = 'Target Release Track'; Detail = 'Production, phased rollout %, TestFlight external, or Play Closed/Open testing.' }
)
$Checklist = @(
    'Audited PrivacyInfo.xcprivacy and Google Play Data Safety matrix.',
    'Verified account deletion, Sign in with Apple, and IAP compliance checks.',
    'Complete App Store Connect and Play Console review notes with active demo credentials.',
    'Signed release AAB/IPA tested on physical devices prior to staged rollout.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'App Store and Google Play Store Submission and Rejection Prevention'
            Category = 'Mobile, Desktop & Extensions'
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
