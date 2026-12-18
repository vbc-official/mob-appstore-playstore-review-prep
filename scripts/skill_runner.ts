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
