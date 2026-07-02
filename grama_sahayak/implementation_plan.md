# Grama Sahayak Scheme Details & State-Specific Database Implementation Plan

This updated plan integrates the final schema specifications for Central and State government schemes, including 23 detailed profiles across Telangana, Andhra Pradesh, and India.

## User Review Required

> [!IMPORTANT]
> **Data Model Updates**:
> We will restructure `schemes.json` to store:
> - `state`: `"All" | "Telangana" | "Andhra Pradesh"`
> - `schemeType`: `"Central" | "State"`
> - `officialWebsite`: string
> - `helplineNumber`: string
> - `applicationScreenshots`: array of image paths
> - `translations`: localized content for `name`, `description`, `benefit`, `requiredDocuments`, and `stepsToApply`.
>
> **Eligibility Verification**:
> We will write generic logic in `schemeService.js` to:
> 1. Filter by `state === "All"` OR `state === userProfile.state`.
> 2. Evaluate eligibility criteria (income, occupation, gender, age, landownership).

---

## Proposed Changes

### 1. Unified Schemes Database

#### [MODIFY] [schemes.json](file:///e:/grama_sahayak-20260628T095619Z-3-001/grama_sahayak/src/data/schemes.json)
Populated with:
- **10 Central Schemes**: PM-Kisan, Ayushman Bharat, PM Awas Yojana, Sukanya Samriddhi, PM Mudra, PM Ujjwala Yojana, Atal Pension Yojana, Jan Dhan Yojana, PM Vishwakarma, National Scholarship Schemes.
- **8 Telangana Schemes**: Rythu Bandhu, Rythu Bima, Kalyana Lakshmi, Shaadi Mubarak, Gruha Lakshmi, Aasara Pensions, Indiramma Housing, Rajiv Yuva Vikasam.
- **5 Andhra Pradesh Schemes**: Amma Vodi, YSR Rythu Bharosa, YSR Cheyutha, Jagananna Vidya Deevena, YSR Pension Kanuka.

---

### 2. Services & Logical Layers

#### [MODIFY] [schemeService.js](file:///e:/grama_sahayak-20260628T095619Z-3-001/grama_sahayak/src/services/schemeService.js)
Updates the eligibility recommendation engine:
- Extracts user's selected state from the profile.
- Filters schemes: includes if `scheme.state === "All"` OR `scheme.state.toLowerCase() === selectedState.toLowerCase()`.
- Runs eligibility criteria rules against the filtered list.

---

### 3. Components & Pages

#### [NEW] [SchemeDetails.jsx](file:///e:/grama_sahayak-20260628T095619Z-3-001/grama_sahayak/src/pages/SchemeDetails.jsx)
Full details view rendering:
- Scheme Name, description, benefit box.
- Interactive list of required documents.
- Process timeline of application steps (`stepsToApply`).
- Image Carousel with Next/Previous navigation showing application mocks.
- Websites, helplines, and read-aloud system.

#### [MODIFY] [SchemeCard.jsx](file:///e:/grama_sahayak-20260628T095619Z-3-001/grama_sahayak/src/components/SchemeCard.jsx)
Renders a custom badge at the top:
- e.g. "Central Scheme" (grey/blue outline) or "Telangana Scheme" / "Andhra Pradesh Scheme" (green outline) based on `schemeType` and `state`.
- Clicking the card calls `onClick(scheme)` to open the Details screen.

#### [MODIFY] [App.jsx](file:///e:/grama_sahayak-20260628T095619Z-3-001/grama_sahayak/src/App.jsx)
Renders the `details` view using state-based routing.

---

## Verification Plan

### Automated Tests
- Running `npm run build` to verify standard build compilation.

### Manual Verification
- Selecting "Telangana" as the state, checking that Rythu Bandhu, Rythu Bima, Kalyana Lakshmi, etc. appear along with Central schemes.
- Selecting "Andhra Pradesh" as the state, checking that AP schemes appear.
- Clicking any scheme, verifying the details render with website links, helplines, and a functioning screenshots carousel.
