# App Store and Google Play Store Submission and Rejection Prevention (Chuẩn bị Phát hành App Store và Google Play Store Tránh Bị Từ chối)

> **Category / Danh mục:** Mobile, Desktop & Extensions | **Repository:** `vbc-official/mob-appstore-playstore-review-prep` | **License:** MIT

- **EN:** Prepares iOS App Store and Google Play Store releases to pass automated checks, privacy disclosures, permission audits, and human review without rejections.
- **VI:** **Chuẩn bị Phát hành App Store và Google Play Store Tránh Bị Từ chối** - Chuẩn bị bản phát hành iOS App Store và Google Play Store vượt qua kiểm tra tự động, minh bạch quyền riêng tư, kiểm toán quyền truy cập và xét duyệt thủ công.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **App Store and Google Play Store Submission and Rejection Prevention** (**Chuẩn bị Phát hành App Store và Google Play Store Tránh Bị Từ chối**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Preparing a first-time submission or major release to Apple App Store Connect and Google Play Console.
- Resolving App Store Review or Google Play Policy rejections.
- Auditing privacy manifests, Data Safety forms, and account-deletion requirements.

**Sample Prompts (EN / VI):**
- *"Use `mob-appstore-playstore-review-prep` to execute App Store and Google Play Store Submission and Rejection Prevention for my current project."*
- *"Áp dụng skill `mob-appstore-playstore-review-prep` (Chuẩn bị Phát hành App Store và Google Play Store Tránh Bị Từ chối) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for App Store and Google Play Store Submission and Rejection Prevention."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Every requested permission and third-party SDK must match declared PrivacyInfo.xcprivacy and Play Data Safety entries.
- Apps offering account creation must provide an in-app account deletion flow.
- Provide working demo reviewer credentials and clear review notes for any gated or hardware-dependent features.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **App Capabilities** | Auth methods, IAP/payments, UGC, background location, health, or kids/age rating. |
| **SDK Inventory** | All analytics, crash, ads, and payment SDKs bundled in the binary. |
| **Store Metadata** | Screenshots, privacy policy URL, support URL, and reviewer demo account. |
| **Target Release Track** | Production, phased rollout %, TestFlight external, or Play Closed/Open testing. |

**Sample JSON Payload (`input.json`):**
```json
{
  "App Capabilities": "<Auth methods, IAP/payments, UGC, background loca>",
  "SDK Inventory": "<All analytics, crash, ads, and payment SDKs bund>",
  "Store Metadata": "<Screenshots, privacy policy URL, support URL, an>",
  "Target Release Track": "<Production, phased rollout %, TestFlight externa>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Audit Privacy Manifests and Data Safety
  - Verify iOS PrivacyInfo.xcprivacy declares Required Reason APIs (UserDefaults, file timestamps, disk space).
  - Align Google Play Data Safety declarations with actual SDK data collection and encryption-in-transit.

### Step 2: Verify Account, Auth, and Monetization Rules
  - Confirm Sign in with Apple is offered if any third-party social login is present on iOS.
  - Verify in-app account deletion is accessible without forcing support email/phone calls, and digital goods use IAP.

### Step 3: Audit Sensitive Permissions and API Levels
  - Verify Android targetSdkVersion meets current Google Play API level requirements.
  - Confirm iOS Info.plist usage descriptions explain concrete user benefit (no generic boilerplate text).

### Step 4: Prepare Reviewer Notes and Demo Environment
  - Provide non-expiring demo credentials, 2FA bypass instructions, and test video links if hardware is required.
  - Remove any hidden debug menus, beta badges, or test payment endpoints from release builds.

### Step 5: Execute Pre-Submission Smoke and Staged Rollout
  - Install the signed release artifact (IPA/AAB) on clean devices with IPv6-only/restricted network checks.
  - Submit with phased rollout (10% -> 50% -> 100%) and monitor crashlytics during the first 24 hours.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Guideline 4.8: Third-party login on iOS requires Sign in with Apple with equivalent prominence.
- Guideline 5.1.1(v): Account creation in-app requires in-app account deletion initiation.
- Never reference Android/Google Play in iOS screenshots/metadata or Apple/iOS in Play Store metadata.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Using vague NSLocationWhenInUseUsageDescription or NSCameraUsageDescription strings.
- [!] Requesting MANAGE_EXTERNAL_STORAGE, QUERY_ALL_PACKAGES, or background location without Play Store declaration approval.
- [!] Reviewer encountering an empty screen or login wall because demo credentials expired or required SMS OTP.

### Verification Checklist
- [ ] Audited PrivacyInfo.xcprivacy and Google Play Data Safety matrix.
- [ ] Verified account deletion, Sign in with Apple, and IAP compliance checks.
- [ ] Complete App Store Connect and Play Console review notes with active demo credentials.
- [ ] Signed release AAB/IPA tested on physical devices prior to staged rollout.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/mob-appstore-playstore-review-prep.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\mob-appstore-playstore-review-prep` (Windows) or `~/.gemini/config/plugins/mob-appstore-playstore-review-prep` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/mob-appstore-playstore-review-prep/` into `.agents/skills/mob-appstore-playstore-review-prep` or `.claude/skills/mob-appstore-playstore-review-prep`.

### Repository Layout / Cấu trúc tệp
```text
mob-appstore-playstore-review-prep/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/mob-appstore-playstore-review-prep/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
