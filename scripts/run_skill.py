#!/usr/bin/env python3
"""Python runner and input validator for mob-appstore-playstore-review-prep."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "087",
  "slug": "mob-appstore-playstore-review-prep",
  "title": "App Store and Google Play Store Submission and Rejection Prevention",
  "description": "Prepares iOS App Store and Google Play Store releases to pass automated checks, privacy disclosures, permission audits, and human review without rejections.",
  "category": "Mobile, Desktop & Extensions",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "App Capabilities",
      "detail": "Auth methods, IAP/payments, UGC, background location, health, or kids/age rating."
    },
    {
      "field": "SDK Inventory",
      "detail": "All analytics, crash, ads, and payment SDKs bundled in the binary."
    },
    {
      "field": "Store Metadata",
      "detail": "Screenshots, privacy policy URL, support URL, and reviewer demo account."
    },
    {
      "field": "Target Release Track",
      "detail": "Production, phased rollout %, TestFlight external, or Play Closed/Open testing."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Audit Privacy Manifests and Data Safety",
      "actions": [
        "Verify iOS PrivacyInfo.xcprivacy declares Required Reason APIs (UserDefaults, file timestamps, disk space).",
        "Align Google Play Data Safety declarations with actual SDK data collection and encryption-in-transit."
      ]
    },
    {
      "stepTitle": "Verify Account, Auth, and Monetization Rules",
      "actions": [
        "Confirm Sign in with Apple is offered if any third-party social login is present on iOS.",
        "Verify in-app account deletion is accessible without forcing support email/phone calls, and digital goods use IAP."
      ]
    },
    {
      "stepTitle": "Audit Sensitive Permissions and API Levels",
      "actions": [
        "Verify Android targetSdkVersion meets current Google Play API level requirements.",
        "Confirm iOS Info.plist usage descriptions explain concrete user benefit (no generic boilerplate text)."
      ]
    },
    {
      "stepTitle": "Prepare Reviewer Notes and Demo Environment",
      "actions": [
        "Provide non-expiring demo credentials, 2FA bypass instructions, and test video links if hardware is required.",
        "Remove any hidden debug menus, beta badges, or test payment endpoints from release builds."
      ]
    },
    {
      "stepTitle": "Execute Pre-Submission Smoke and Staged Rollout",
      "actions": [
        "Install the signed release artifact (IPA/AAB) on clean devices with IPv6-only/restricted network checks.",
        "Submit with phased rollout (10% -> 50% -> 100%) and monitor crashlytics during the first 24 hours."
      ]
    }
  ],
  "rules": [
    "Guideline 4.8: Third-party login on iOS requires Sign in with Apple with equivalent prominence.",
    "Guideline 5.1.1(v): Account creation in-app requires in-app account deletion initiation.",
    "Never reference Android/Google Play in iOS screenshots/metadata or Apple/iOS in Play Store metadata."
  ],
  "pitfalls": [
    "Using vague NSLocationWhenInUseUsageDescription or NSCameraUsageDescription strings.",
    "Requesting MANAGE_EXTERNAL_STORAGE, QUERY_ALL_PACKAGES, or background location without Play Store declaration approval.",
    "Reviewer encountering an empty screen or login wall because demo credentials expired or required SMS OTP."
  ],
  "checklist": [
    "Audited PrivacyInfo.xcprivacy and Google Play Data Safety matrix.",
    "Verified account deletion, Sign in with Apple, and IAP compliance checks.",
    "Complete App Store Connect and Play Console review notes with active demo credentials.",
    "Signed release AAB/IPA tested on physical devices prior to staged rollout."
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
