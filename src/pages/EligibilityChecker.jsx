import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import benefitsData from '../data/benefits.json';
import ResultsView from '../components/ResultsView';
import { track } from '../utils/track';
import { statusesOf } from '../utils/employment';
import { QUICK_STEPS, StepAboutYou, StepWork, StepFamily, StepNeeds } from '../components/QuickSteps';

// Auto-save key for localStorage
const DRAFT_STORAGE_KEY = 'eligibility-checker-draft';
const DRAFT_STEP_KEY = 'eligibility-checker-step';
const RESULTS_STORAGE_KEY = 'eligibility-checker-results';
import { ArrowRight, Home, School } from 'lucide-react';

const EligibilityChecker = () => {
  const navigate = useNavigate();
  const { setEligibleBenefits, setAllBenefitResults, fillDemoData } = useApp();
  const isFreshStart = localStorage.getItem('loginMode') === 'fresh';

  // Load saved step from localStorage or default to 1
  const [step, setStep] = useState(() => {
    const savedStep = localStorage.getItem(DRAFT_STEP_KEY);
    const saved = savedStep ? parseInt(savedStep, 10) : 1;
    // The results step (8) only makes sense if results are actually saved.
    if (saved === 8) return localStorage.getItem(RESULTS_STORAGE_KEY) ? 8 : 1;
    return saved >= 1 && saved <= QUICK_STEPS.length ? saved : 1;
  });

  // State for showing the draft recovery prompt
  // A draft "counts" if it has meaningful data; an unreadable one is cleared.
  const [hasDraft, setHasDraft] = useState(() => {
    const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!savedDraft) return false;
    try {
      const draft = JSON.parse(savedDraft);
      return !!(draft && (draft.firstName || draft.birthDate || draft.barangay));
    } catch {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      localStorage.removeItem(DRAFT_STEP_KEY);
      return false;
    }
  });
  // Only ask "Ituloy kung saan ka huminto?" mid-check, never over saved results
  // (e.g. coming back from a benefit's detail page).
  const [showDraftRecovery, setShowDraftRecovery] = useState(hasDraft && step !== 8);

  const [formData, setFormData] = useState({
    // Personal Info
    firstName: '',
    lastName: '',
    middleName: '',
    suffix: '',
    birthDate: '',
    gender: '',
    civilStatus: '',
    // Location - Naga City specific
    barangay: '',
    city: 'Naga City',
    province: 'Camarines Sur',
    yearsInNaga: '',
    isRegisteredVoter: false,
    // Employment & Income - More detailed
    employmentStatus: '',
    employmentStatuses: [], // multi-select; see utils/employment.js
    employmentType: '', // regular, contractual, casual, project-based
    occupation: '',
    monthlyIncome: '',
    incomeSource: '', // salary, business, remittance, pension, none
    hasOtherIncome: false,
    otherIncomeSource: '',
    otherIncomeAmount: '',
    // Household - More detailed
    householdSize: 1,
    hasChildren: false,
    numberOfChildren: 0,
    childrenAges: '',
    hasChildrenInSchool: false,
    schoolLevelOfChildren: [], // elementary, highschool, college
    hasDependentSenior: false,
    hasDependentPWD: false,
    // Housing situation
    housingType: '', // owned, rented, informal-settler, living-with-relatives
    housingMaterial: '', // concrete, semi-concrete, light-materials, makeshift
    hasElectricity: true,
    hasWaterConnection: true,
    hasToilet: true,
    // Special Categories - Enhanced
    isSenior: false,
    hasOSCAId: false,
    isPWD: false,
    hasPWDId: false,
    pwdType: '',
    pwdCause: '',
    isSoloParent: false,
    hasSoloParentId: false,
    soloParentReason: '',
    isStudent: false,
    studentLevel: '',
    schoolType: '', // public, private, suc
    isScholar: false,
    scholarshipType: '',
    isPregnant: false,
    pregnancyMonth: '',
    isLactating: false,
    isIndigenous: false,
    indigenousTribe: '',
    isOFWDependent: false,
    // OFW/OWWA - New fields for OFW benefits
    isOFW: false,
    ofwCountry: '',
    ofwSalaryRange: '', // <400, 400-800, 800-1500, >1500 USD
    hasOWWA: false,
    owwaStatus: '', // active, expired, none
    isDisplacedOFW: false,
    displacementReason: '', // war, policy, illegal-recruitment, pandemic
    // SSS - New fields for SSS benefits
    hasSSS: false,
    sssContributions: 0,
    isInvoluntarilySeparated: false,
    // GSIS - New fields for government employees
    hasGSIS: false,
    isGovernmentEmployee: false,
    gsisYearsService: 0,
    isGSISPensioner: false,
    // Pag-IBIG - New fields for Pag-IBIG benefits
    hasPagibig: false,
    pagibigContributions: 0,
    isFirstTimeHomebuyer: true,
    wantsToBuyHome: false,
    // Special categories for other benefits
    isVeteran: false,
    isPNPDependent: false,
    // Health - More detailed
    hasMedicalNeed: false,
    medicalNeedType: '', // hospitalization, medication, dialysis, chemotherapy, surgery
    estimatedMedicalCost: '',
    hasChronicIllness: false,
    chronicIllnessType: [], // diabetes, hypertension, cancer, kidney, heart, tb, etc
    needsMedication: false,
    monthlyMedicationCost: '',
    hasDisability: false,
    disabilityType: '',
    // Crisis situations
    isDisasterAffected: false,
    disasterType: '',
    disasterDate: '',
    damageLevel: '', // totally, partially, minor
    isEvacuated: false,
    needsBurial: false,
    burialRelationship: '',
    dateOfDeath: '',
    isVictimOfViolence: false,
    isHomeless: false,
    isInHazardZone: false,
    // Livelihood needs
    needsLivelihood: false,
    hasExistingBusiness: false,
    businessType: '',
    skillsTraining: [], // sewing, food-processing, welding, automotive, etc
    wantedSkillsTraining: '',
    // Government IDs & Programs - Enhanced
    hasPhilHealth: false,
    philhealthCategory: '', // indigent, sponsored, self-employed, employed
    isIn4Ps: false,
    fourPsGrant: '', // education, health, rice
    isInListahanan: false,
    listahananCategory: '', // poor, non-poor
    hasSSSorGSIS: false,
    pensionType: '',
    pensionAmount: '',
    hasOtherAssistance: false,
    otherAssistancePrograms: [],
    // Additional for accuracy
    hasValidId: false,
    validIdTypes: [],
    hasBankAccount: false,
    hasGcashMaya: false,
  });

  const [results, setResults] = useState(() => {
    const savedResults = localStorage.getItem(RESULTS_STORAGE_KEY);
    if (savedResults) {
      try {
        return JSON.parse(savedResults);
      } catch {
        return null;
      }
    }
    return null;
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const totalSteps = QUICK_STEPS.length;

  // Step names for the progress indicator
  const stepNames = QUICK_STEPS;

  // Auto-save formData to localStorage when it changes
  useEffect(() => {
    // Save form data and step (including results step)
    if (step <= 8 && (formData.firstName || formData.birthDate || formData.barangay)) {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(formData));
      localStorage.setItem(DRAFT_STEP_KEY, String(step));
    }
  }, [formData, step]);

  // Save results to localStorage when they change
  useEffect(() => {
    if (results) {
      localStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(results));
    }
  }, [results]);

  // Load saved draft
  const loadDraft = () => {
    const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
    const savedStep = localStorage.getItem(DRAFT_STEP_KEY);
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        setFormData(draft);
        if (savedStep) {
          const saved = parseInt(savedStep, 10);
          setStep(saved === 8 || (saved >= 1 && saved <= QUICK_STEPS.length) ? saved : 1);
        }
      } catch {
        // Invalid draft
      }
    }
    setShowDraftRecovery(false);
  };

  // Clear saved draft and start fresh
  const clearDraft = () => {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    localStorage.removeItem(DRAFT_STEP_KEY);
    localStorage.removeItem(RESULTS_STORAGE_KEY);
    setStep(1);
    setResults(null);
    setShowDraftRecovery(false);
    setHasDraft(false);
  };

  // Calculate age from birthDate
  const calculateAge = (birthDate) => {
    if (!birthDate) return 0;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  // Enhanced eligibility checking with real program requirements
  const checkEligibility = () => {
    setIsAnalyzing(true);

    setTimeout(() => {
      const age = calculateAge(formData.birthDate);
      const income = parseInt(formData.monthlyIncome) || 0;
      // Work status is multi-select (e.g. working AND studying).
      const jobs = statusesOf(formData);
      const hasJob = (st) => jobs.includes(st);
      const eligibleBenefits = [];

      // Define eligibility rules for each benefit
      const checkBenefitEligibility = (benefit) => {
        let isEligible = true;
        const reasons = [];
        const matchedCriteria = [];
        let priorityScore = 0;

        // Check based on benefit ID for specific requirements
        switch (benefit.id) {
          case '4ps':
            // 4Ps - Conditional Cash Transfer
            // Already a 4Ps beneficiary - no need to apply
            if (formData.isIn4Ps) {
              isEligible = false;
              reasons.push('Already enrolled in 4Ps program');
              matchedCriteria.push('Current 4Ps beneficiary');
              priorityScore += 100; // High score to show they're already covered
              break;
            }
            if (income > 12000) {
              isEligible = false;
              reasons.push('Monthly income must be below ₱12,000');
            } else {
              matchedCriteria.push('Income below poverty threshold (₱12,000)');
              priorityScore += 20;
            }
            if (!formData.hasChildren && !formData.isPregnant) {
              isEligible = false;
              reasons.push('Must have children 0-18 years old or be pregnant');
            } else {
              if (formData.isPregnant) matchedCriteria.push('Pregnant (eligible for health grant)');
              if (formData.hasChildren) matchedCriteria.push('Has children (eligible for education grants)');
              priorityScore += 30;
            }
            if (!formData.isInListahanan) {
              isEligible = false;
              reasons.push('Must be in Listahanan database (DSWD assessment required)');
            } else {
              matchedCriteria.push('In Listahanan database');
              priorityScore += 20;
            }
            // Additional poverty indicators boost priority
            if (formData.housingMaterial === 'makeshift' || formData.housingMaterial === 'light-materials') {
              matchedCriteria.push('Housing indicates poverty');
              priorityScore += 10;
            }
            if (!formData.hasElectricity || !formData.hasWaterConnection) {
              matchedCriteria.push('Lacks basic utilities');
              priorityScore += 10;
            }
            break;

          case 'aics-medical':
            // AICS Medical Assistance
            if (!formData.hasMedicalNeed && !formData.hasChronicIllness) {
              isEligible = false;
              reasons.push('Must have current medical need or chronic illness');
            } else {
              if (formData.hasMedicalNeed) matchedCriteria.push('Has immediate medical need');
              if (formData.hasChronicIllness) matchedCriteria.push('Has chronic illness requiring treatment');
              priorityScore += 30;
            }
            // Since 2026 AICS is open to anyone in crisis, regardless of income
            if (income <= 15000) {
              matchedCriteria.push('Low income (higher priority)');
              priorityScore += 20;
            }
            // PhilHealth status affects assistance amount
            if (!formData.hasPhilHealth) {
              matchedCriteria.push('No PhilHealth (higher assistance priority)');
              priorityScore += 15;
            } else {
              matchedCriteria.push('Has PhilHealth (can cover partial costs)');
              priorityScore += 5;
            }
            // Listahanan members get priority
            if (formData.isInListahanan) {
              matchedCriteria.push('Listahanan member (priority)');
              priorityScore += 10;
            }
            break;

          case 'aics-burial':
            // AICS Burial Assistance
            if (!formData.needsBurial) {
              isEligible = false;
              reasons.push('Must have recent death in family (within 30 days)');
            } else {
              matchedCriteria.push('Has recent death in family requiring burial assistance');
              priorityScore += 40;
            }
            // Since 2026 AICS is open to anyone in crisis, regardless of income
            if (income <= 15000) {
              matchedCriteria.push('Low income (higher priority)');
              priorityScore += 20;
            }
            // Listahanan/4Ps members get priority
            if (formData.isInListahanan || formData.isIn4Ps) {
              matchedCriteria.push('Listahanan/4Ps member (priority)');
              priorityScore += 10;
            }
            break;

          case 'aics-educational':
            // AICS Educational Assistance
            if (!formData.isStudent && !formData.hasChildrenInSchool && !formData.hasChildren) {
              isEligible = false;
              reasons.push('Must be a student or have school-age children');
            } else {
              if (formData.isStudent) matchedCriteria.push('Currently enrolled student');
              if (formData.hasChildrenInSchool) matchedCriteria.push('Has children enrolled in school');
              else if (formData.hasChildren) matchedCriteria.push('Has children who may need school assistance');
              priorityScore += 25;
            }
            // Since 2026 AICS is open to anyone in crisis, regardless of income
            if (income <= 15000) {
              matchedCriteria.push('Low income (higher priority)');
              priorityScore += 20;
            }
            // Listahanan/4Ps members get priority
            if (formData.isInListahanan || formData.isIn4Ps) {
              matchedCriteria.push('Listahanan/4Ps member (priority)');
              priorityScore += 10;
            }
            break;

          case 'social-pension':
            // Social Pension for Indigent Seniors (RA 11916)
            if (age < 60) {
              isEligible = false;
              reasons.push('Must be 60 years old or above');
            } else {
              matchedCriteria.push(`Senior citizen (age ${age})`);
              priorityScore += 30;
              // Additional points for older seniors
              if (age >= 80) priorityScore += 10;
            }
            if (income > 10000) {
              isEligible = false;
              reasons.push('Must be indigent with monthly income below ₱10,000');
            } else {
              matchedCriteria.push('Income qualifies as indigent');
              priorityScore += 20;
            }
            if (formData.hasSSSorGSIS) {
              isEligible = false;
              reasons.push('Must not be receiving SSS/GSIS/PVAO pension');
            } else {
              matchedCriteria.push('No existing government pension');
              priorityScore += 20;
            }
            // 4Ps beneficiaries are not eligible for social pension
            if (formData.isIn4Ps) {
              isEligible = false;
              reasons.push('4Ps beneficiaries receive separate grants');
            }
            // Housing condition factors for indigency verification
            if (formData.housingMaterial === 'makeshift' || formData.housingMaterial === 'light-materials') {
              matchedCriteria.push('Housing condition indicates indigency');
              priorityScore += 10;
            }
            if (formData.housingType === 'informal') {
              matchedCriteria.push('Informal settler (priority)');
              priorityScore += 10;
            }
            // OSCA ID holder
            if (formData.hasOSCAId) {
              matchedCriteria.push('Has Senior Citizen (OSCA) ID');
              priorityScore += 5;
            }
            break;

          case 'slp':
            // Sustainable Livelihood Program
            if (income > 15000) {
              isEligible = false;
              reasons.push('Must be from poor household');
            } else {
              matchedCriteria.push('Income-eligible for livelihood support');
              priorityScore += 25;
            }
            if (hasJob('employed')) {
              reasons.push('Priority for unemployed/underemployed');
            } else {
              matchedCriteria.push('Needs livelihood assistance');
              priorityScore += 20;
            }
            if (formData.needsLivelihood) {
              matchedCriteria.push('Expressed need for livelihood help');
              priorityScore += 15;
            }
            break;

          case 'tupad':
            // TUPAD Emergency Employment
            if (age < 18) {
              isEligible = false;
              reasons.push('Must be 18 years old or above');
            } else {
              matchedCriteria.push('Age eligible (18+)');
              priorityScore += 15;
            }
            if (hasJob('employed')) {
              isEligible = false;
              reasons.push('Must be displaced, unemployed, or underemployed');
            } else {
              matchedCriteria.push('Employment status qualifies');
              priorityScore += 30;
            }
            if (formData.isDisasterAffected) {
              matchedCriteria.push('Disaster-affected (priority)');
              priorityScore += 20;
            }
            if (formData.needsLivelihood) {
              matchedCriteria.push('Needs livelihood assistance');
              priorityScore += 10;
            }
            break;

          case 'dilp':
            // DOLE Integrated Livelihood Program
            if (age < 18) {
              isEligible = false;
              reasons.push('Must be 18 years old or above');
            } else {
              matchedCriteria.push('Age eligible');
              priorityScore += 15;
            }
            if (!hasJob('self-employed') && !hasJob('unemployed')) {
              reasons.push('Ideal for self-employed or those wanting to start business');
            } else {
              matchedCriteria.push('Suitable for livelihood grant');
              priorityScore += 25;
            }
            if (formData.needsLivelihood) {
              matchedCriteria.push('Expressed need for livelihood assistance');
              priorityScore += 15;
            }
            if (formData.hasExistingBusiness) {
              matchedCriteria.push('Has existing business to expand');
              priorityScore += 10;
            }
            break;

          case 'spes':
            // Special Program for Employment of Students
            if (!formData.isStudent) {
              isEligible = false;
              reasons.push('Must be currently enrolled student');
            } else {
              matchedCriteria.push('Currently a student');
              priorityScore += 30;
            }
            if (age < 15 || age > 30) {
              isEligible = false;
              reasons.push('Must be 15-30 years old');
            } else {
              matchedCriteria.push('Age within 15-30');
              priorityScore += 15;
            }
            if (income > 15000) {
              isEligible = false;
              reasons.push('Family must be low-income');
            } else {
              matchedCriteria.push('Income-eligible');
              priorityScore += 20;
            }
            break;

          case 'gip':
            // Government Internship Program
            if (age < 18 || age > 30) {
              isEligible = false;
              reasons.push('Must be 18-30 years old');
            } else {
              matchedCriteria.push('Age within 18-30');
              priorityScore += 20;
            }
            if (hasJob('employed')) {
              isEligible = false;
              reasons.push('Must be new graduate or out-of-school youth');
            } else {
              matchedCriteria.push('Employment status qualifies');
              priorityScore += 25;
            }
            break;

          case 'pwd-discount':
            // PWD Benefits (RA 7277, RA 10754)
            if (!formData.isPWD) {
              isEligible = false;
              reasons.push('Must be a Person with Disability (PWD)');
            } else {
              matchedCriteria.push('Person with Disability');
              priorityScore += 40;
            }
            // PWD ID status for availing discounts
            if (formData.hasPWDId) {
              matchedCriteria.push('Has PWD ID (can avail 20% discount + VAT exemption)');
              priorityScore += 25;
            } else if (formData.isPWD) {
              reasons.push('PWD ID needed to avail discounts - apply at CSWD');
              priorityScore += 10;
            }
            break;

          case 'senior-discount':
            // Senior Citizen Benefits (RA 9994)
            if (age < 60) {
              isEligible = false;
              reasons.push('Must be 60 years old or above');
            } else {
              matchedCriteria.push(`Senior citizen (age ${age})`);
              priorityScore += 40;
            }
            // OSCA ID status for availing discounts
            if (formData.hasOSCAId) {
              matchedCriteria.push('Has Senior Citizen (OSCA) ID - can avail 20% discount');
              priorityScore += 25;
            } else if (age >= 60) {
              reasons.push('OSCA ID needed to avail discounts - apply at OSCA office');
              priorityScore += 10;
            }
            break;

          case 'centenarian-gift':
            // Centenarian/Milestone Gift (RA 11982)
            if (age < 80) {
              isEligible = false;
              reasons.push('Must be 80+ for milestone gift (₱10,000 at 80, 85, 90, 95; ₱100,000 at 100)');
            } else {
              // Determine which milestone they qualify for
              if (age >= 100) {
                matchedCriteria.push(`Age ${age} - Centenarian! Qualifies for ₱100,000 gift`);
                priorityScore += 100;
              } else if (age >= 95) {
                matchedCriteria.push(`Age ${age} - Qualifies for ₱10,000 milestone gift (95+)`);
                priorityScore += 70;
              } else if (age >= 90) {
                matchedCriteria.push(`Age ${age} - Qualifies for ₱10,000 milestone gift (90+)`);
                priorityScore += 60;
              } else if (age >= 85) {
                matchedCriteria.push(`Age ${age} - Qualifies for ₱10,000 milestone gift (85+)`);
                priorityScore += 55;
              } else {
                matchedCriteria.push(`Age ${age} - Qualifies for ₱10,000 milestone gift (80+)`);
                priorityScore += 50;
              }
            }
            // OSCA registration required
            if (formData.hasOSCAId) {
              matchedCriteria.push('Registered with OSCA');
              priorityScore += 10;
            } else if (age >= 80) {
              reasons.push('Must be registered with OSCA to receive gift');
            }
            break;

          case 'philhealth-indigent':
            // PhilHealth Indigent/Sponsored Program
            // Already has PhilHealth - different handling
            if (formData.hasPhilHealth) {
              if (formData.isIn4Ps || formData.isInListahanan) {
                // Auto-enrolled - mark as covered
                isEligible = false;
                reasons.push('Already auto-enrolled through 4Ps/Listahanan');
                matchedCriteria.push('Currently covered as indigent member');
                priorityScore += 50;
              } else {
                isEligible = false;
                reasons.push('Already has PhilHealth membership');
                matchedCriteria.push('Current PhilHealth member');
                priorityScore += 30;
              }
              break;
            }
            if (income > 12000) {
              isEligible = false;
              reasons.push('Monthly income must be below ₱12,000 for indigent program');
            } else {
              matchedCriteria.push('Income qualifies for indigent program');
              priorityScore += 25;
            }
            if (formData.isInListahanan) {
              matchedCriteria.push('In Listahanan (auto-enrollment eligible)');
              priorityScore += 25;
            }
            if (formData.isIn4Ps) {
              matchedCriteria.push('4Ps member (auto-enrollment eligible)');
              priorityScore += 25;
            }
            break;

          case 'philhealth-konsulta':
            // Konsulta Package - available to all PhilHealth members
            matchedCriteria.push('Available to all PhilHealth members');
            priorityScore += 20;
            if (!formData.hasPhilHealth) {
              reasons.push('Must be PhilHealth member (can apply)');
            } else {
              priorityScore += 30;
            }
            break;

          case 'tes':
            // Tertiary Education Subsidy (RA 10931)
            if (!formData.isStudent) {
              isEligible = false;
              reasons.push('Must be currently enrolled in college/university');
            } else {
              matchedCriteria.push('Currently enrolled student');
              priorityScore += 25;
            }
            if (formData.studentLevel !== 'college' && formData.studentLevel !== 'vocational') {
              isEligible = false;
              reasons.push('Must be enrolled in college or TESDA vocational program');
            } else {
              matchedCriteria.push('Tertiary/vocational level student');
              priorityScore += 20;
            }
            // Must be from poor family - Listahanan is primary requirement
            if (!formData.isInListahanan && !formData.isIn4Ps) {
              if (income > 15000) {
                isEligible = false;
                reasons.push('Must be in Listahanan/4Ps or have income below ₱15,000');
              } else {
                matchedCriteria.push('Low-income (may qualify with indigency certificate)');
                priorityScore += 15;
              }
            } else {
              matchedCriteria.push('Listahanan/4Ps member (priority)');
              priorityScore += 25;
            }
            // School type matters - different amounts for SUC/LUC vs Private
            if (formData.schoolType === 'public' || formData.schoolType === 'suc') {
              matchedCriteria.push('Public SUC/LUC student (₱20,000/year)');
              priorityScore += 10;
            } else if (formData.schoolType === 'private') {
              matchedCriteria.push('Private HEI student (₱20,000/year)');
              priorityScore += 10;
            }
            break;

          case 'free-higher-ed':
            // Free Higher Education (RA 10931)
            if (!formData.isStudent) {
              isEligible = false;
              reasons.push('Must be currently enrolled student');
            } else {
              matchedCriteria.push('Currently enrolled student');
              priorityScore += 20;
            }
            if (formData.studentLevel !== 'college') {
              isEligible = false;
              reasons.push('Must be enrolled in college/university level');
            } else {
              matchedCriteria.push('College level student');
              priorityScore += 20;
            }
            // Must be in public SUC or LUC
            if (formData.schoolType === 'private') {
              isEligible = false;
              reasons.push('Only for students in State Universities (SUCs) or Local Colleges (LUCs)');
            } else if (formData.schoolType === 'public' || formData.schoolType === 'suc') {
              matchedCriteria.push('Enrolled in public SUC/LUC (automatic free tuition)');
              priorityScore += 30;
            } else {
              // School type not specified
              reasons.push('Must be enrolled in public SUC or LUC');
            }
            break;

          case 'tesda-scholarship':
            // TESDA TVET Scholarship
            if (age < 15) {
              isEligible = false;
              reasons.push('Must be at least 15 years old');
            } else {
              matchedCriteria.push('Age eligible (15+)');
              priorityScore += 15;
            }
            // Open to all Filipinos - very accessible program
            matchedCriteria.push('Open to all Filipinos');
            priorityScore += 15;
            // Priority for unemployed and those needing skills
            if (hasJob('unemployed') || hasJob('displaced')) {
              matchedCriteria.push('Unemployed/displaced (priority for skills training)');
              priorityScore += 20;
            }
            if (formData.needsLivelihood) {
              matchedCriteria.push('Needs livelihood assistance');
              priorityScore += 15;
            }
            // Students looking for vocational path
            if (formData.isStudent && formData.studentLevel === 'vocational') {
              matchedCriteria.push('Vocational student (ideal for TESDA programs)');
              priorityScore += 20;
            }
            // High school graduate requirement for most programs
            if (formData.studentLevel === 'highschool' || formData.studentLevel === 'senior-high') {
              matchedCriteria.push('High school level (many programs available)');
              priorityScore += 10;
            }
            break;

          case 'solo-parent':
            // Solo Parent Benefits (RA 11861)
            if (!formData.isSoloParent) {
              isEligible = false;
              reasons.push('Must be a solo parent raising children alone');
            } else {
              matchedCriteria.push('Solo parent status');
              priorityScore += 40;
            }
            // Must have children
            if (!formData.hasChildren) {
              isEligible = false;
              reasons.push('Must have dependent children');
            } else {
              matchedCriteria.push('Has dependent children');
              priorityScore += 20;
            }
            // Solo Parent ID status
            if (formData.hasSoloParentId) {
              matchedCriteria.push('Has Solo Parent ID (can avail benefits)');
              priorityScore += 15;
            } else {
              reasons.push('Solo Parent ID needed to avail benefits');
            }
            break;

          case 'disaster-relief':
            // Disaster Relief Assistance
            if (!formData.isDisasterAffected) {
              isEligible = false;
              reasons.push('Must be affected by recent disaster (typhoon, flood, fire, earthquake)');
            } else {
              matchedCriteria.push('Disaster-affected household');
              priorityScore += 40;
            }
            // Additional priority factors
            if (formData.isEvacuated) {
              matchedCriteria.push('Currently evacuated (priority for relief)');
              priorityScore += 20;
            }
            if (formData.isInHazardZone) {
              matchedCriteria.push('Residing in hazard zone');
              priorityScore += 10;
            }
            // Vulnerable members increase priority
            if (formData.hasChildren || formData.isPregnant) {
              matchedCriteria.push('Has children/pregnant (priority)');
              priorityScore += 10;
            }
            if (age >= 60 || formData.isPWD) {
              matchedCriteria.push('Has senior/PWD member (priority)');
              priorityScore += 10;
            }
            break;

          // ============ OWWA BENEFITS ============
          case 'owwa-membership':
            if (!formData.isOFW) {
              isEligible = false;
              reasons.push('Must be an Overseas Filipino Worker (OFW)');
            } else {
              matchedCriteria.push('OFW status');
              priorityScore += 40;
            }
            if (formData.hasOWWA && formData.owwaStatus === 'active') {
              matchedCriteria.push('Already has active OWWA membership');
              priorityScore += 20;
            }
            break;

          case 'owwa-edsp':
            if (!formData.isOFWDependent) {
              isEligible = false;
              reasons.push('Must be a dependent of an OFW');
            } else {
              matchedCriteria.push('OFW dependent');
              priorityScore += 30;
            }
            if (!formData.hasOWWA || formData.owwaStatus !== 'active') {
              isEligible = false;
              reasons.push('Parent must have active OWWA membership');
            } else {
              matchedCriteria.push('Parent has active OWWA');
              priorityScore += 20;
            }
            if (!formData.isStudent) {
              isEligible = false;
              reasons.push('Must be a college freshman');
            } else {
              matchedCriteria.push('Student status');
              priorityScore += 15;
            }
            break;

          case 'owwa-odsp':
            if (!formData.isOFWDependent) {
              isEligible = false;
              reasons.push('Must be a dependent of an OFW');
            } else {
              matchedCriteria.push('OFW dependent');
              priorityScore += 30;
            }
            if (!formData.hasOWWA || formData.owwaStatus !== 'active') {
              isEligible = false;
              reasons.push('Parent must have active OWWA membership');
            } else {
              matchedCriteria.push('Parent has active OWWA');
              priorityScore += 20;
            }
            if (formData.ofwSalaryRange !== '<=600') {
              reasons.push('OFW parent salary should be US$600/month or less');
            } else {
              matchedCriteria.push('OFW parent earns US$600/month or less');
              priorityScore += 20;
            }
            break;

          case 'owwa-sesp':
            if (!formData.isOFW && !formData.isOFWDependent) {
              isEligible = false;
              reasons.push('Must be an OFW or OFW dependent');
            } else {
              matchedCriteria.push('OFW/OFW dependent');
              priorityScore += 30;
            }
            if (!formData.hasOWWA || formData.owwaStatus !== 'active') {
              isEligible = false;
              reasons.push('Must have active OWWA membership');
            } else {
              matchedCriteria.push('Active OWWA member');
              priorityScore += 20;
            }
            break;

          case 'owwa-bpbh':
            if (!formData.isOFW) {
              isEligible = false;
              reasons.push('Must be an OFW');
            } else {
              matchedCriteria.push('OFW status');
              priorityScore += 25;
            }
            if (!formData.isDisplacedOFW) {
              isEligible = false;
              reasons.push('Must be displaced/returning OFW');
            } else {
              matchedCriteria.push('Displaced OFW');
              priorityScore += 35;
            }
            break;

          case 'owwa-medplus':
            if (!formData.isOFW && !formData.isOFWDependent) {
              isEligible = false;
              reasons.push('Must be an OFW or OFW dependent');
            } else {
              matchedCriteria.push('OFW/OFW dependent');
              priorityScore += 20;
            }
            if (!formData.hasOWWA || formData.owwaStatus !== 'active') {
              isEligible = false;
              reasons.push('Must have active OWWA membership');
            } else {
              matchedCriteria.push('Active OWWA member');
              priorityScore += 20;
            }
            if (!formData.hasPhilHealth) {
              isEligible = false;
              reasons.push('Must have PhilHealth membership');
            } else {
              matchedCriteria.push('Has PhilHealth');
              priorityScore += 10;
            }
            if (formData.hasMedicalNeed || formData.hasChronicIllness) {
              matchedCriteria.push('Has medical need');
              priorityScore += 20;
            }
            break;

          case 'owwa-death':
            if (!formData.isOFWDependent) {
              isEligible = false;
              reasons.push('For beneficiaries of deceased OFW');
            } else {
              matchedCriteria.push('OFW beneficiary');
              priorityScore += 40;
            }
            if (!formData.hasOWWA) {
              reasons.push('Deceased OFW must have had active OWWA');
            }
            break;

          case 'owwa-disability':
            if (!formData.isOFW) {
              isEligible = false;
              reasons.push('Must be an OFW');
            } else {
              matchedCriteria.push('OFW status');
              priorityScore += 25;
            }
            if (!formData.hasOWWA || formData.owwaStatus !== 'active') {
              isEligible = false;
              reasons.push('Must have active OWWA membership');
            } else {
              matchedCriteria.push('Active OWWA member');
              priorityScore += 20;
            }
            if (!formData.isPWD) {
              isEligible = false;
              reasons.push('Must have work-related disability');
            } else {
              matchedCriteria.push('Has disability');
              priorityScore += 30;
            }
            break;

          // ============ SSS BENEFITS ============
          case 'sss-retirement':
            if (!formData.hasSSS) {
              isEligible = false;
              reasons.push('Must be an SSS member');
            } else {
              matchedCriteria.push('SSS member');
              priorityScore += 20;
            }
            if (age < 60) {
              isEligible = false;
              reasons.push('Must be 60 years old or above');
            } else {
              matchedCriteria.push(`Age ${age} (retirement eligible)`);
              priorityScore += 30;
            }
            if (formData.sssContributions < 120) {
              isEligible = false;
              reasons.push('Must have at least 120 monthly contributions');
            } else {
              matchedCriteria.push('Has 120+ SSS contributions');
              priorityScore += 30;
            }
            break;

          case 'sss-disability':
            if (!formData.hasSSS) {
              isEligible = false;
              reasons.push('Must be an SSS member');
            } else {
              matchedCriteria.push('SSS member');
              priorityScore += 20;
            }
            if (formData.sssContributions < 36) {
              isEligible = false;
              reasons.push('Must have at least 36 monthly contributions');
            } else {
              matchedCriteria.push('Has 36+ SSS contributions');
              priorityScore += 20;
            }
            if (!formData.isPWD) {
              isEligible = false;
              reasons.push('Must have permanent disability');
            } else {
              matchedCriteria.push('Has permanent disability');
              priorityScore += 35;
            }
            break;

          case 'sss-sickness':
            if (!formData.hasSSS) {
              isEligible = false;
              reasons.push('Must be an SSS member');
            } else {
              matchedCriteria.push('SSS member');
              priorityScore += 25;
            }
            if (formData.sssContributions < 3) {
              isEligible = false;
              reasons.push('Must have at least 3 contributions in 12 months');
            } else {
              matchedCriteria.push('Has sufficient SSS contributions');
              priorityScore += 20;
            }
            if (formData.hasMedicalNeed || formData.hasChronicIllness) {
              matchedCriteria.push('Has medical need');
              priorityScore += 25;
            }
            break;

          case 'sss-maternity':
            if (!formData.hasSSS) {
              isEligible = false;
              reasons.push('Must be a female SSS member');
            } else {
              matchedCriteria.push('SSS member');
              priorityScore += 20;
            }
            if (formData.gender !== 'Female') {
              isEligible = false;
              reasons.push('Must be female');
            } else {
              matchedCriteria.push('Female member');
              priorityScore += 15;
            }
            if (formData.sssContributions < 3) {
              isEligible = false;
              reasons.push('Must have at least 3 contributions in 12 months');
            } else {
              matchedCriteria.push('Has sufficient SSS contributions');
              priorityScore += 15;
            }
            if (formData.isPregnant) {
              matchedCriteria.push('Currently pregnant');
              priorityScore += 30;
            }
            break;

          case 'sss-salary-loan':
            if (!formData.hasSSS) {
              isEligible = false;
              reasons.push('Must be an SSS member');
            } else {
              matchedCriteria.push('SSS member');
              priorityScore += 25;
            }
            if (formData.sssContributions < 36) {
              isEligible = false;
              reasons.push('Must have at least 36 posted contributions (6 in the last 12 months)');
            } else {
              matchedCriteria.push('Has 36+ SSS contributions');
              priorityScore += 25;
            }
            if (!hasJob('employed') && !hasJob('self-employed')) {
              reasons.push('Should be currently employed');
            } else {
              matchedCriteria.push('Currently employed');
              priorityScore += 20;
            }
            break;

          case 'sss-unemployment':
            if (!formData.hasSSS) {
              isEligible = false;
              reasons.push('Must be an SSS member');
            } else {
              matchedCriteria.push('SSS member');
              priorityScore += 20;
            }
            if (formData.sssContributions < 36) {
              isEligible = false;
              reasons.push('Must have at least 36 monthly contributions');
            } else {
              matchedCriteria.push('Has 36+ SSS contributions');
              priorityScore += 25;
            }
            if (!formData.isInvoluntarilySeparated) {
              isEligible = false;
              reasons.push('Must be involuntarily separated (laid off, retrenched)');
            } else {
              matchedCriteria.push('Involuntarily separated from employment');
              priorityScore += 35;
            }
            break;

          // ============ GSIS BENEFITS ============
          case 'gsis-retirement':
            if (!formData.hasGSIS) {
              isEligible = false;
              reasons.push('Must be a GSIS member');
            } else {
              matchedCriteria.push('GSIS member');
              priorityScore += 20;
            }
            if (!formData.isGovernmentEmployee) {
              isEligible = false;
              reasons.push('Must be a government employee');
            } else {
              matchedCriteria.push('Government employee');
              priorityScore += 15;
            }
            if (formData.gsisYearsService < 15) {
              isEligible = false;
              reasons.push('Must have at least 15 years of service');
            } else {
              matchedCriteria.push('Has 15+ years government service');
              priorityScore += 25;
            }
            if (age < 60) {
              isEligible = false;
              reasons.push('Must be 60 years old or above');
            } else {
              matchedCriteria.push(`Age ${age} (retirement eligible)`);
              priorityScore += 25;
            }
            break;

          case 'gsis-life-insurance':
            if (!formData.hasGSIS) {
              isEligible = false;
              reasons.push('Must be a GSIS member');
            } else {
              matchedCriteria.push('GSIS member');
              priorityScore += 30;
            }
            if (!formData.isGovernmentEmployee) {
              isEligible = false;
              reasons.push('Must be a government employee');
            } else {
              matchedCriteria.push('Government employee');
              priorityScore += 25;
            }
            break;

          case 'gsis-emergency-loan':
            if (!formData.hasGSIS) {
              isEligible = false;
              reasons.push('Must be a GSIS member');
            } else {
              matchedCriteria.push('GSIS member');
              priorityScore += 25;
            }
            if (!formData.isGovernmentEmployee) {
              isEligible = false;
              reasons.push('Must be a government employee');
            } else {
              matchedCriteria.push('Government employee');
              priorityScore += 20;
            }
            if (!formData.isDisasterAffected) {
              isEligible = false;
              reasons.push('Only opens for members in a declared calamity area');
            } else {
              matchedCriteria.push('Affected by a calamity');
              priorityScore += 25;
            }
            break;

          case 'gsis-milestone':
            if (!formData.isGSISPensioner) {
              isEligible = false;
              reasons.push('Must be a GSIS pensioner');
            } else {
              matchedCriteria.push('GSIS pensioner');
              priorityScore += 30;
            }
            if (age < 90) {
              isEligible = false;
              reasons.push('Must be at least 90 years old');
            } else {
              if (age >= 100) {
                matchedCriteria.push(`Age ${age} - Centenarian! (₱50,000)`);
                priorityScore += 50;
              } else if (age >= 95) {
                matchedCriteria.push(`Age ${age} - Qualifies for ₱30,000`);
                priorityScore += 40;
              } else {
                matchedCriteria.push(`Age ${age} - Qualifies for ₱20,000`);
                priorityScore += 35;
              }
            }
            break;

          // ============ PAG-IBIG BENEFITS ============
          case 'pagibig-housing':
            if (!formData.hasPagibig) {
              isEligible = false;
              reasons.push('Must be a Pag-IBIG member');
            } else {
              matchedCriteria.push('Pag-IBIG member');
              priorityScore += 20;
            }
            if (formData.pagibigContributions < 24) {
              isEligible = false;
              reasons.push('Must have at least 24 monthly contributions');
            } else {
              matchedCriteria.push('Has 24+ Pag-IBIG contributions');
              priorityScore += 25;
            }
            if (age > 65) {
              isEligible = false;
              reasons.push('Must not be over 65 years old');
            } else {
              matchedCriteria.push('Age eligible (under 65)');
              priorityScore += 15;
            }
            if (formData.wantsToBuyHome) {
              matchedCriteria.push('Looking to buy/build home');
              priorityScore += 20;
            }
            break;

          case 'pagibig-affordable':
            if (!formData.hasPagibig) {
              isEligible = false;
              reasons.push('Must be a Pag-IBIG member');
            } else {
              matchedCriteria.push('Pag-IBIG member');
              priorityScore += 20;
            }
            if (formData.pagibigContributions < 24) {
              isEligible = false;
              reasons.push('Must have at least 24 monthly contributions');
            } else {
              matchedCriteria.push('Has 24+ Pag-IBIG contributions');
              priorityScore += 20;
            }
            if (income > 34686) {
              isEligible = false;
              reasons.push('Income must be ₱34,686/month or less (outside NCR)');
            } else {
              matchedCriteria.push('Low-income earner');
              priorityScore += 25;
            }
            if (!formData.isFirstTimeHomebuyer) {
              isEligible = false;
              reasons.push('Must be a first-time homebuyer');
            } else {
              matchedCriteria.push('First-time homebuyer');
              priorityScore += 20;
            }
            break;

          case 'pagibig-mp2':
            if (!formData.hasPagibig) {
              isEligible = false;
              reasons.push('Must be a Pag-IBIG member');
            } else {
              matchedCriteria.push('Pag-IBIG member');
              priorityScore += 40;
              matchedCriteria.push('Eligible for MP2 savings program');
              priorityScore += 30;
            }
            break;

          case 'pagibig-calamity':
            if (!formData.hasPagibig) {
              isEligible = false;
              reasons.push('Must be a Pag-IBIG member');
            } else {
              matchedCriteria.push('Pag-IBIG member');
              priorityScore += 20;
            }
            if (formData.pagibigContributions < 24) {
              isEligible = false;
              reasons.push('Must have at least 24 monthly contributions');
            } else {
              matchedCriteria.push('Has 24+ Pag-IBIG contributions');
              priorityScore += 20;
            }
            if (!formData.isDisasterAffected) {
              isEligible = false;
              reasons.push('Must be affected by declared calamity');
            } else {
              matchedCriteria.push('Disaster-affected');
              priorityScore += 35;
            }
            break;

          case 'pagibig-mpl':
            if (!formData.hasPagibig) {
              isEligible = false;
              reasons.push('Must be a Pag-IBIG member');
            } else {
              matchedCriteria.push('Pag-IBIG member');
              priorityScore += 25;
            }
            if (formData.pagibigContributions < 24) {
              isEligible = false;
              reasons.push('Must have at least 24 monthly contributions');
            } else {
              matchedCriteria.push('Has 24+ Pag-IBIG contributions');
              priorityScore += 30;
              matchedCriteria.push('Eligible for Multi-Purpose Loan');
              priorityScore += 20;
            }
            break;

          // ============ OTHER BENEFITS ============
          case 'dole-akap':
            if (!formData.isOFW) {
              isEligible = false;
              reasons.push('Must be an OFW');
            } else {
              matchedCriteria.push('OFW status');
              priorityScore += 25;
            }
            if (!formData.isDisplacedOFW) {
              isEligible = false;
              reasons.push('Must be displaced OFW due to crisis');
            } else {
              matchedCriteria.push('Displaced OFW');
              priorityScore += 40;
            }
            break;

          case 'pcso-medical':
            if (!formData.hasMedicalNeed && !formData.hasChronicIllness) {
              isEligible = false;
              reasons.push('Must have medical need (hospitalization)');
            } else {
              matchedCriteria.push('Has medical need');
              priorityScore += 35;
            }
            if (income > 15000) {
              isEligible = false;
              reasons.push('Must be indigent');
            } else {
              matchedCriteria.push('Income qualifies as indigent');
              priorityScore += 25;
            }
            break;

          case 'pnp-scholarship':
            if (!formData.isPNPDependent) {
              isEligible = false;
              reasons.push('Must be dependent of PNP officer killed/disabled in line of duty');
            } else {
              matchedCriteria.push('PNP/AFP dependent');
              priorityScore += 50;
            }
            if (formData.isStudent) {
              matchedCriteria.push('Currently a student');
              priorityScore += 20;
            }
            break;

          case 'veterans-pension':
            if (!formData.isVeteran) {
              isEligible = false;
              reasons.push('Must be a war veteran');
            } else {
              matchedCriteria.push('War veteran');
              priorityScore += 60;
            }
            break;

          // ===== Programs added Dec 2026 =====
          case 'sss-loanlite':
            if (!formData.hasSSS) {
              isEligible = false;
              reasons.push('Must be an SSS member');
            } else if (formData.sssContributions < 12) {
              isEligible = false;
              reasons.push('Must have at least 12 posted SSS contributions');
            } else {
              matchedCriteria.push(`SSS member with ${formData.sssContributions} contributions`);
              if (formData.sssContributions >= 36) matchedCriteria.push('36+ contributions: up to ₱20,000');
              priorityScore += 35;
            }
            if (age < 18) {
              isEligible = false;
              reasons.push('Must be 18 or older');
            }
            break;

          case 'sss-emergency-loan':
            if (!formData.hasSSS) {
              isEligible = false;
              reasons.push('Must be an SSS member');
            } else if (formData.sssContributions < 18) {
              isEligible = false;
              reasons.push('Must have at least 18 posted SSS contributions');
            } else {
              matchedCriteria.push('SSS member with 18+ contributions');
              priorityScore += 30;
            }
            if (formData.isDisasterAffected || formData.hasMedicalNeed) {
              matchedCriteria.push('Has an emergency need');
              priorityScore += 15;
            }
            break;

          case 'sss-pension-loan':
            if (!formData.hasSSS || age < 60 || formData.sssContributions < 120) {
              isEligible = false;
              reasons.push('For SSS retiree or survivor pensioners (60+ with 120 contributions)');
            } else {
              matchedCriteria.push('Likely SSS retirement pensioner');
              priorityScore += 30;
            }
            break;

          case 'gsis-ginhawa-go':
            if (!formData.hasGSIS || !formData.isGovernmentEmployee) {
              isEligible = false;
              reasons.push('For active GSIS members (government employees)');
            } else {
              matchedCriteria.push('Active GSIS member');
              priorityScore += 30;
            }
            break;

          case 'dmw-aksyon-fund':
            if (!formData.isOFW && !formData.isOFWDependent) {
              isEligible = false;
              reasons.push('For OFWs or their families');
            } else if (!formData.isDisplacedOFW) {
              isEligible = false;
              reasons.push('For distressed OFWs (death, illness, job loss, abuse, war or calamity)');
            } else {
              matchedCriteria.push('Distressed / displaced OFW');
              priorityScore += 50;
            }
            break;

          case 'ofw-negosyo-fund':
            if (!formData.isOFW && !formData.isDisplacedOFW) {
              isEligible = false;
              reasons.push('For returning OFWs');
            } else if (!formData.needsLivelihood && !formData.hasExistingBusiness) {
              isEligible = false;
              reasons.push('For OFWs starting or growing a business');
            } else {
              matchedCriteria.push('Returning OFW with a business plan');
              priorityScore += 35;
            }
            break;

          case 'zero-balance-billing':
            matchedCriteria.push('All Filipinos: no bill in basic/ward rooms of DOH hospitals');
            priorityScore += (formData.hasMedicalNeed || formData.hasChronicIllness) ? 60 : 15;
            break;

          case 'doh-maifip':
            if (!formData.hasMedicalNeed && !formData.hasChronicIllness) {
              isEligible = false;
              reasons.push('Must have a current medical need or chronic illness');
            } else {
              matchedCriteria.push('Has a medical need');
              priorityScore += 35;
              if (income <= 15000) {
                matchedCriteria.push('Low income (assessed by hospital social worker)');
                priorityScore += 15;
              }
            }
            break;

          case 'walang-gutom':
            if (income > 9000) {
              isEligible = false;
              reasons.push('For food-poor households (about ₱9,000/month or less)');
            } else {
              matchedCriteria.push('Household income ₱9,000/month or less');
              matchedCriteria.push('No direct application: DSWD identifies households');
              priorityScore += 30;
            }
            break;

          case 'benteng-bigas': {
            const sectorJob = /farm|magsasaka|fisher|mangingisda|driver|tricycle|jeep/i.test(formData.occupation || '');
            const sectors = [];
            if (age >= 60 || formData.isSenior) sectors.push('Senior citizen');
            if (formData.isPWD) sectors.push('PWD');
            if (formData.isSoloParent) sectors.push('Solo parent');
            if (formData.isIn4Ps) sectors.push('4Ps member');
            if (sectorJob) sectors.push('Farmer / fisherfolk / driver');
            if (hasJob('employed') && income > 0 && income <= 12480) sectors.push('Minimum-wage earner (10 kg/month)');
            if (sectors.length === 0) {
              isEligible = false;
              reasons.push('For seniors, PWDs, solo parents, 4Ps, farmers, fisherfolk, drivers and minimum-wage earners');
            } else {
              matchedCriteria.push(...sectors);
              priorityScore += 25;
            }
            break;
          }

          case 'tulong-dunong':
            if (!formData.isStudent || formData.studentLevel !== 'college') {
              isEligible = false;
              reasons.push('Must be a college student (first undergraduate degree)');
            } else {
              matchedCriteria.push('College student');
              priorityScore += 25;
            }
            if (income * 12 > 400000) {
              isEligible = false;
              reasons.push('Household income must be ₱400,000/year or less');
            } else {
              matchedCriteria.push('Household income within ₱400,000/year');
              priorityScore += 15;
            }
            break;

          case 'tara-basa':
            if (!formData.isStudent || formData.studentLevel !== 'college') {
              isEligible = false;
              reasons.push('For 2nd–4th year college students');
            } else if (income > 20000) {
              isEligible = false;
              reasons.push('For students from low-income families');
            } else {
              matchedCriteria.push('College student from a low-income family');
              priorityScore += 25;
            }
            break;

          case 'rcef-rffa':
            if (!/farm|magsasaka|palay|rice/i.test(formData.occupation || '')) {
              isEligible = false;
              reasons.push('For RSBSA-registered rice farmers (2 hectares or less)');
            } else {
              matchedCriteria.push('Farmer (must be RSBSA-registered, 2 ha or less of rice land)');
              priorityScore += 40;
            }
            break;

          case 'student-fare-discount':
            if (!formData.isStudent) {
              isEligible = false;
              reasons.push('Must be an enrolled student');
            } else {
              matchedCriteria.push('Enrolled student');
              priorityScore += 20;
            }
            break;

          // ===== Naga City / Camarines Sur programs (Dec 2026) =====
          case 'naga-solo-parent-benefits':
            if (!formData.isSoloParent) {
              isEligible = false;
              reasons.push('Must be a registered solo parent');
            } else if (income > 8690) {
              isEligible = false;
              reasons.push('The ₱1,000/month subsidy is for solo parents earning ₱8,690/month or less');
            } else {
              matchedCriteria.push('Solo parent earning minimum wage or less');
              if (!formData.hasSoloParentId) matchedCriteria.push('Get a Solo Parent ID first (subsidy starts 1 year after approval)');
              priorityScore += 45;
            }
            break;

          case 'naga-ntsp':
            if (!formData.isStudent || !['college', 'highschool', 'senior-high'].includes(formData.studentLevel)) {
              isEligible = false;
              reasons.push('For incoming or current college students');
            } else {
              matchedCriteria.push('Student going to / in college');
              priorityScore += 25;
            }
            if (age > 25) {
              isEligible = false;
              reasons.push('Must be 25 years old or younger');
            }
            if (income * 12 > 220000) {
              isEligible = false;
              reasons.push("Parents' income must be about ₱220,000/year or less");
            } else {
              matchedCriteria.push('Family income within the limit');
              priorityScore += 15;
            }
            break;

          case 'naga-sanggawadan':
            if (!formData.hasChildren || (parseInt(formData.numberOfChildren) || 0) < 3) {
              isEligible = false;
              reasons.push('Family must have at least 3 children');
            } else if (!formData.hasChildrenInSchool) {
              isEligible = false;
              reasons.push('Must have a child in public school (kinder to Senior High)');
            } else {
              matchedCriteria.push('3+ children with a child in school');
              priorityScore += 25;
            }
            if (income > 9140) {
              isEligible = false;
              reasons.push('Family income must be ₱9,140/month or less');
            } else {
              matchedCriteria.push('Family income ₱9,140/month or less');
              priorityScore += 20;
            }
            if (!formData.isRegisteredVoter) {
              isEligible = false;
              reasons.push('Parent must be a registered Naga voter');
            }
            break;

          case 'naga-osca-senior-citizen':
            if (age < 60) {
              isEligible = false;
              reasons.push('Must be 60 years old or older');
            } else {
              matchedCriteria.push('Senior citizen (60+)');
              priorityScore += 40;
            }
            if ((parseInt(formData.yearsInNaga) || 0) < 1) {
              isEligible = false;
              reasons.push('Must have lived in Naga for at least 1 year');
            }
            if (!formData.isRegisteredVoter) {
              reasons.push('Must be a registered Naga voter (bedridden seniors exempt)');
            }
            break;

          case 'naga-social-pension-local':
            if (age < 60) {
              isEligible = false;
              reasons.push('Must be 60 years old or older');
            } else if (income > 10000 || formData.isGSISPensioner) {
              isEligible = false;
              reasons.push('For indigent seniors with no pension or regular income');
            } else {
              matchedCriteria.push('Indigent senior citizen');
              priorityScore += 40;
            }
            break;

          case 'naga-pwd-assistive-device':
          case 'naga-pwd-code-benefits':
            if (!formData.isPWD) {
              isEligible = false;
              reasons.push('Must be a person with disability (PWD)');
            } else {
              matchedCriteria.push('Person with disability');
              if (!formData.hasPWDId) matchedCriteria.push('Get a PWD ID from PDAO first');
              priorityScore += 40;
            }
            break;

          case 'naga-libreng-gamot':
            if (!formData.hasMedicalNeed && !formData.hasChronicIllness) {
              isEligible = false;
              reasons.push('For residents who need prescribed medicines');
            } else {
              matchedCriteria.push('Needs medicines (free after a City Health Office consult)');
              priorityScore += 35;
            }
            break;

          case 'naga-vawc-support':
            // Not something to "qualify" for: always available when needed
            isEligible = false;
            reasons.push("Available anytime to women and children experiencing violence. Call CSWDO or PNP Women's Desk (166)");
            break;

          case 'naga-burial-assistance':
            if (!formData.needsBurial) {
              isEligible = false;
              reasons.push('For families with a recent death needing burial help');
            } else {
              matchedCriteria.push('Recent death in the family');
              priorityScore += 40;
            }
            break;

          case 'naga-calamity-assistance':
            if (!formData.isDisasterAffected) {
              isEligible = false;
              reasons.push('For families whose homes were hit by fire, demolition or typhoon');
            } else {
              matchedCriteria.push('Home affected by a disaster');
              priorityScore += 40;
            }
            break;

          case 'naga-educational-assistance':
            if (!formData.isStudent && !formData.hasChildrenInSchool) {
              isEligible = false;
              reasons.push('Must be a student or have a child in school');
            } else if (income > 15000) {
              isEligible = false;
              reasons.push('For indigent families');
            } else {
              matchedCriteria.push('Low-income family with a student');
              priorityScore += 25;
            }
            break;

          case 'naga-livelihood':
            if (age < 18) {
              isEligible = false;
              reasons.push('Must be 18 or older');
            } else if (!formData.needsLivelihood && !formData.hasExistingBusiness) {
              isEligible = false;
              reasons.push('For residents starting or growing a small business (this is a loan)');
            } else {
              matchedCriteria.push('Starting or growing a small business');
              priorityScore += 25;
            }
            break;

          case 'naga-balik-eskwela': {
            const years = parseInt(formData.yearsInNaga) || 0;
            if (age > 25) {
              isEligible = false;
              reasons.push('Must be 25 years old or younger');
            }
            if (years < 3) {
              isEligible = false;
              reasons.push('Must have lived in Naga for at least 3 years');
            }
            if (formData.isStudent) {
              isEligible = false;
              reasons.push('For youth who stopped college or tech-voc because of unpaid fees');
            }
            if (income > 15000) {
              isEligible = false;
              reasons.push('For indigent families');
            }
            if (isEligible) {
              matchedCriteria.push('Out-of-school youth in Naga (if you stopped because of unpaid fees)');
              priorityScore += 30;
            }
            break;
          }

          case 'naga-doktor-para-sa-naga':
            if (!formData.isStudent || formData.studentLevel !== 'college') {
              isEligible = false;
              reasons.push('For pre-med graduates entering medical school');
            } else {
              matchedCriteria.push('College student (qualifies once you finish pre-med with GWA 2.25+)');
              priorityScore += 10;
            }
            break;

          case 'naga-near-centenarian':
            if (age < 95 || age > 99) {
              isEligible = false;
              reasons.push('For seniors turning 96 to 99');
            } else if ((parseInt(formData.yearsInNaga) || 0) < 5) {
              isEligible = false;
              reasons.push('Must have lived in Naga for at least 5 years');
            } else {
              matchedCriteria.push(`Age ${age}: ₱10,000 on each birthday from 96 to 99`);
              priorityScore += 60;
            }
            break;

          case 'naga-centenarian':
            if (age < 99) {
              isEligible = false;
              reasons.push('For Naga residents turning 100');
            } else if ((parseInt(formData.yearsInNaga) || 0) < 10) {
              isEligible = false;
              reasons.push('Must have lived in Naga for at least 10 years');
            } else {
              matchedCriteria.push('Turning 100: ₱100,000 from the city');
              priorityScore += 70;
            }
            break;

          case 'naga-kaantabay-housing':
            if (formData.housingType === 'owned') {
              isEligible = false;
              reasons.push('For landless families (you own a house)');
            } else if (income >= 15000) {
              isEligible = false;
              reasons.push('Family income must be below ₱15,000/month');
            } else {
              matchedCriteria.push('Landless low-income family');
              if (formData.housingType === 'informal') {
                matchedCriteria.push('Informal settler (priority)');
                priorityScore += 15;
              }
              priorityScore += 30;
            }
            break;

          case 'naga-yep':
            if (age < 15 || age > 30) {
              isEligible = false;
              reasons.push('For youth aged 15–30');
            } else if (!formData.isStudent && !hasJob('unemployed') && !hasJob('student')) {
              isEligible = false;
              reasons.push('For students and out-of-school youth');
            } else {
              matchedCriteria.push(formData.isStudent ? 'Student' : 'Out-of-school / unemployed youth');
              priorityScore += 25;
            }
            break;

          case 'camsur-scholarship':
            if (!formData.isStudent) {
              isEligible = false;
              reasons.push('Must be an enrolled student');
            } else {
              matchedCriteria.push('Enrolled student (confirm if Naga residents can apply)');
              priorityScore += 15;
            }
            break;

          default:
            // Generic eligibility check
            if (benefit.eligibility?.incomeThreshold && income > benefit.eligibility.incomeThreshold) {
              isEligible = false;
              reasons.push(`Income must be below ₱${benefit.eligibility.incomeThreshold.toLocaleString()}`);
            }
            if (benefit.eligibility?.ageMin && age < benefit.eligibility.ageMin) {
              isEligible = false;
              reasons.push(`Must be at least ${benefit.eligibility.ageMin} years old`);
            }
            break;
        }

        // Calculate match score
        const matchScore = isEligible ? 100 : Math.min(75, priorityScore);

        return {
          ...benefit,
          isEligible,
          reasons: isEligible ? matchedCriteria : reasons,
          matchedCriteria: isEligible ? matchedCriteria : [],
          matchScore,
          priorityScore
        };
      };

      // Check each benefit
      benefitsData.benefits.forEach(benefit => {
        const result = checkBenefitEligibility(benefit);
        eligibleBenefits.push(result);
      });

      // Sort by eligibility, then by priority score
      eligibleBenefits.sort((a, b) => {
        if (a.isEligible && !b.isEligible) return -1;
        if (!a.isEligible && b.isEligible) return 1;
        return b.priorityScore - a.priorityScore;
      });

      const eligibleCount = eligibleBenefits.filter(b => b.isEligible).length;
      track('check_done', { n: eligibleCount }); // the number only, never the answers

      setResults({
        benefits: eligibleBenefits,
        profile: {
          age,
          income,
          ...formData
        },
        eligibleCount,
        checkedAt: new Date().toISOString(),
        totalCount: eligibleBenefits.length,
        potentialBenefits: eligibleBenefits.filter(b => !b.isEligible && b.matchScore >= 50).length
      });

      setEligibleBenefits(eligibleBenefits.filter(b => b.isEligible));
      setAllBenefitResults(eligibleBenefits); // Store all results including ineligible with reasons
      setIsAnalyzing(false);
      setStep(8); // Results step
    }, 2000);
  };

  const handleAutoFill = () => {
    fillDemoData();
    setFormData({
      firstName: 'Maria',
      lastName: 'Borja',
      middleName: 'Peñafrancia',
      suffix: '',
      birthDate: '1965-05-15',
      gender: 'Female',
      civilStatus: 'Widowed',
      barangay: 'Concepcion Pequeña',
      city: 'Naga City',
      province: 'Camarines Sur',
      yearsInNaga: '30',
      isRegisteredVoter: true,
      employmentStatus: 'unemployed',
      employmentStatuses: ['unemployed'],
      employmentType: '',
      occupation: 'Former Vendor',
      monthlyIncome: '8000',
      incomeSource: 'remittance',
      hasOtherIncome: false,
      otherIncomeSource: '',
      otherIncomeAmount: '',
      householdSize: 4,
      hasChildren: true,
      numberOfChildren: 3,
      childrenAges: '18, 15, 12',
      hasChildrenInSchool: true,
      schoolLevelOfChildren: ['highschool', 'elementary'],
      hasDependentSenior: false,
      hasDependentPWD: false,
      housingType: 'owned',
      housingMaterial: 'light-materials',
      hasElectricity: true,
      hasWaterConnection: true,
      hasToilet: true,
      isSenior: false,
      hasOSCAId: false,
      isPWD: false,
      hasPWDId: false,
      pwdType: '',
      pwdCause: '',
      isSoloParent: true,
      hasSoloParentId: false,
      soloParentReason: 'widowed',
      isStudent: false,
      studentLevel: '',
      schoolType: '',
      isScholar: false,
      scholarshipType: '',
      isPregnant: false,
      pregnancyMonth: '',
      isLactating: false,
      isIndigenous: false,
      indigenousTribe: '',
      isOFWDependent: false,
      hasMedicalNeed: false,
      medicalNeedType: '',
      estimatedMedicalCost: '',
      hasChronicIllness: true,
      chronicIllnessType: ['hypertension'],
      needsMedication: true,
      monthlyMedicationCost: '1500',
      hasDisability: false,
      disabilityType: '',
      isDisasterAffected: false,
      disasterType: '',
      disasterDate: '',
      damageLevel: '',
      isEvacuated: false,
      needsBurial: false,
      burialRelationship: '',
      dateOfDeath: '',
      isVictimOfViolence: false,
      isHomeless: false,
      isInHazardZone: false,
      needsLivelihood: true,
      hasExistingBusiness: false,
      businessType: '',
      skillsTraining: [],
      wantedSkillsTraining: 'food-processing',
      hasPhilHealth: true,
      philhealthCategory: 'indigent',
      isIn4Ps: false,
      fourPsGrant: '',
      isInListahanan: true,
      listahananCategory: 'poor',
      hasSSSorGSIS: false,
      pensionType: '',
      pensionAmount: '',
      hasOtherAssistance: false,
      otherAssistancePrograms: [],
      hasValidId: true,
      validIdTypes: ['philid', 'voters'],
      hasBankAccount: false,
      hasGcashMaya: true,
    });
  };

  // Merge answers into the form (functional update so quick taps never drop a change)
  const set = (patch) => setFormData((prev) => ({ ...prev, ...patch }));
  const canContinue = step !== 1 || !!formData.birthDate;

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <>
            <StepAboutYou formData={formData} set={set} />
            {!isFreshStart && (
              <button
                onClick={handleAutoFill}
                className="mt-4 mx-auto flex items-center gap-1.5 text-sm text-muted hover:text-primary-600 underline underline-offset-4 decoration-line"
              >
                Gusto mo lang subukan? Gamitin ang sample na sagot
              </button>
            )}
          </>
        );
      case 2:
        return <StepWork formData={formData} set={set} />;
      case 3:
        return <StepFamily formData={formData} set={set} />;
      case 4:
        return <StepNeeds formData={formData} set={set} />;

      case 8:
        return results ? (
          <ResultsView
            results={results}
            onRestart={() => {
              track('check_start');
              setStep(1);
              setResults(null);
              localStorage.removeItem(RESULTS_STORAGE_KEY);
              window.scrollTo(0, 0);
            }}
          />
        ) : null;

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-surface p-4 pb-8 max-w-2xl mx-auto">
      {/* Draft Recovery Modal */}
      {showDraftRecovery && hasDraft && (
        <div className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl border border-line animate-fade-in">
            <h3 className="text-lg font-bold text-foreground">Ituloy kung saan ka huminto?</h3>
            <p className="text-sm text-muted mt-1.5 leading-relaxed">
              May naka-save kang sagot sa device na ito. Puwede mo itong ituloy o magsimula ulit.
            </p>
            <div className="flex gap-2 mt-5">
              <button
                onClick={clearDraft}
                className="flex-1 px-4 py-3 bg-white border border-line text-foreground font-semibold rounded-xl hover:bg-surface transition-colors"
              >
                Magsimula ulit
              </button>
              <button
                onClick={loadDraft}
                className="flex-1 px-4 py-3 bg-primary-500 text-white font-semibold rounded-xl hover:bg-primary-600 transition-colors"
              >
                Ituloy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step header */}
      {step <= totalSteps && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigate('/')}
              aria-label="Home"
              className="flex items-center gap-2 text-sm font-medium text-muted hover:text-foreground"
            >
              <Home className="w-4 h-4" />
              Home
            </button>
            <span className="text-xs text-muted">
              {hasDraft && step > 1 ? 'Naka-save · ' : ''}Hakbang {step} ng {totalSteps}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {stepNames.map((s) => (
              <div key={s.num}>
                <div className={`h-1 rounded-full transition-colors duration-300 ${s.num <= step ? 'bg-primary-500' : 'bg-line'}`} />
                <span className={`block mt-1.5 text-[11px] font-medium ${s.num === step ? 'text-primary-600' : s.num < step ? 'text-foreground' : 'text-muted-light'}`}>
                  {s.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Analyzing */}
      {isAnalyzing && (
        <div className="fixed inset-0 bg-surface/90 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="text-center px-6">
            <div className="w-10 h-10 mx-auto rounded-full border-[3px] border-primary-100 border-t-primary-500 animate-spin" />
            <h3 className="mt-5 font-semibold text-foreground">Tinitingnan ang mga programa…</h3>
            <p className="text-sm text-muted mt-1">Sandali lang.</p>
          </div>
        </div>
      )}

      {/* Form Content */}
      {renderStep()}

      {/* Navigation (sticky, thumb-reachable) */}
      {step <= totalSteps && (
        <div className="sticky bottom-0 -mx-4 mt-8 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] bg-gradient-to-t from-surface via-surface to-surface/0 flex gap-2">
          {step > 1 && (
            <button
              onClick={() => { setStep(step - 1); window.scrollTo(0, 0); }}
              className="px-5 py-4 bg-white text-foreground font-semibold rounded-xl border border-line active:scale-[0.98] transition-all hover:bg-surface"
            >
              Bumalik
            </button>
          )}
          {step < totalSteps ? (
            <button
              onClick={() => { setStep(step + 1); window.scrollTo(0, 0); }}
              disabled={!canContinue}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-4 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl shadow-sm active:scale-[0.98] transition-all disabled:bg-primary-200 disabled:pointer-events-none"
            >
              {canContinue ? 'Susunod' : 'Ilagay muna ang edad'}
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={checkEligibility}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-4 bg-primary-500 hover:bg-primary-600 text-white font-semibold rounded-xl shadow-sm active:scale-[0.98] transition-all"
            >
              Tingnan ang Resulta
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default EligibilityChecker;
