/**
 * PORTABLE MODULE (MOBILE PORTING READY)
 * Scheme Recommendation Engine.
 * Takes a pure JS object representing the user profile and evaluates eligibility.
 * 
 * Future Mobile App Implementation Note:
 * This class contains only pure JavaScript logic and is 100% portable.
 * It has zero browser-specific dependencies.
 * Can be copied directly to React Native or compiled to Dart for Flutter.
 */

import schemesData from '../data/schemes.json';

class SchemeService {
  getAllSchemes() {
    return schemesData;
  }

  /**
   * Evaluates eligibility of a single scheme against a profile
   * Profile format:
   * {
   *   isFarmer: boolean,
   *   isStudent: boolean,
   *   gender: 'Male'|'Female'|'Other',
   *   age: number,
   *   income: number, // annual household income
   *   ownsLand: boolean
   * }
   */
  checkEligibility(scheme, profile) {
    const rules = scheme.eligibility;
    const reasons = [];
    let isEligible = true;

    const annualIncome = Number(profile.income) || 0;
    const age = Number(profile.age) || 0;

    // 1. Farmer Status
    if (rules.isFarmer !== undefined) {
      if (rules.isFarmer && !profile.isFarmer) {
        isEligible = false;
      } else if (rules.isFarmer && profile.isFarmer) {
        reasons.push({
          type: 'success',
          text: {
            en: 'Registered as a Farmer',
            te: 'రైతుగా నమోదు చేయబడింది',
            hi: 'किसान के रूप में पंजीकृत'
          }
        });
      }
    }

    // 2. Land Ownership
    if (rules.ownsLand !== undefined) {
      if (rules.ownsLand && !profile.ownsLand) {
        isEligible = false;
      } else if (rules.ownsLand && profile.ownsLand) {
        reasons.push({
          type: 'success',
          text: {
            en: 'Owns agricultural land',
            te: 'వ్యవసాయ భూమి కలిగి ఉన్నారు',
            hi: 'कृषि भूमि के मालिक हैं'
          }
        });
      }
    }

    // 3. Student Status
    if (rules.isStudent !== undefined) {
      if (rules.isStudent !== profile.isStudent) {
        isEligible = false;
      } else if (rules.isStudent && profile.isStudent) {
        reasons.push({
          type: 'success',
          text: {
            en: 'Registered as a Student',
            te: 'విద్యార్థిగా నమోదు చేయబడింది',
            hi: 'छात्र के रूप में पंजीकृत'
          }
        });
      } else if (!rules.isStudent && !profile.isStudent) {
        reasons.push({
          type: 'success',
          text: {
            en: 'Non-student profile',
            te: 'విద్యార్థి కాని ప్రొఫైల్',
            hi: 'गैर-छात्र प्रोफ़ाइल'
          }
        });
      }
    }

    // 4. Annual Income Limits
    if (rules.maxIncome !== undefined) {
      if (annualIncome > rules.maxIncome) {
        isEligible = false;
      } else {
        reasons.push({
          type: 'success',
          text: {
            en: `Annual income (₹${annualIncome}) is within threshold (₹${rules.maxIncome})`,
            te: `వార్షిక ఆదాయం (₹${annualIncome}) పరిమితి (₹${rules.maxIncome}) లోపల ఉంది`,
            hi: `वार्षिक आय (₹${annualIncome}) सीमा (₹${rules.maxIncome}) के भीतर है`
          }
        });
      }
    }

    // 5. Gender constraints
    if (rules.gender !== undefined) {
      if (rules.gender !== profile.gender) {
        isEligible = false;
      } else {
        reasons.push({
          type: 'success',
          text: {
            en: `Matching gender criteria (${profile.gender})`,
            te: `లింగ అర్హత సరిపోయింది (${profile.gender === 'Female' ? 'స్త్రీ' : 'పురుషుడు'})`,
            hi: `लिंग मानदंड मेल खाता है (${profile.gender === 'Female' ? 'महिला' : 'पुरुष'})`
          }
        });
      }
    }

    // 6. Age limits
    if (rules.minAge !== undefined) {
      if (age < rules.minAge) {
        isEligible = false;
      }
    }
    if (rules.maxAge !== undefined) {
      if (age > rules.maxAge) {
        isEligible = false;
      }
    }
    if (isEligible && (rules.minAge !== undefined || rules.maxAge !== undefined)) {
      reasons.push({
        type: 'success',
        text: {
          en: `Age matches eligible age range (${rules.minAge || 0} to ${rules.maxAge || 'any'} years)`,
          te: `వయస్సు తగిన పరిధిలో ఉంది (${rules.minAge || 0} నుండి ${rules.maxAge || 'ఏదైనా'} సంవత్సరాలు)`,
          hi: `आयु पात्र सीमा के भीतर है (${rules.minAge || 0} से ${rules.maxAge || 'कोई भी'} वर्ष)`
        }
      });
    }

    return {
      isEligible,
      reasons
    };
  }

  /**
   * Filters and returns schemes that match the user's questionnaire responses and state.
   */
  getRecommendedSchemes(profile, userState) {
    const recommended = [];
    for (const scheme of schemesData) {
      // State filtering: include if scheme.state is "All" or matches userState
      if (scheme.state && scheme.state !== 'All' && scheme.state.toLowerCase() !== userState?.toLowerCase()) {
        continue;
      }

      const evalResult = this.checkEligibility(scheme, profile);
      if (evalResult.isEligible) {
        recommended.push({
          ...scheme,
          reasons: evalResult.reasons
        });
      }
    }
    return recommended;
  }
}

export const schemeService = new SchemeService();
export default schemeService;
