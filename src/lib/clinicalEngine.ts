import {
  ActionableNextSteps,
  CLINICAL_DISCLAIMER_TEXT,
  ClinicalIntakeData,
  ClinicalReport,
  DifferentialPossibility,
  FactorTraceability,
  FollowUpAnswer,
  FollowUpQuestion,
  MedicalHistoryLifestyle,
  PatientProfile,
  SymptomParameters,
  TriageLevel,
} from "@/types/clinical";

export function calculateBmi(
  heightCm: number,
  weightKg: number
): { bmi: number; bmiCategory: PatientProfile["bmiCategory"] } {
  if (!heightCm || heightCm <= 0 || !weightKg || weightKg <= 0) {
    return { bmi: 22.0, bmiCategory: "Normal weight" };
  }
  const heightM = heightCm / 100;
  const raw = weightKg / (heightM * heightM);
  const bmi = Math.round(raw * 10) / 10;

  let bmiCategory: PatientProfile["bmiCategory"] = "Normal weight";
  if (bmi < 18.5) bmiCategory = "Underweight";
  else if (bmi < 25) bmiCategory = "Normal weight";
  else if (bmi < 30) bmiCategory = "Overweight";
  else bmiCategory = "Obesity";

  return { bmi, bmiCategory };
}

function durationInHours(value: number, unit: SymptomParameters["durationUnit"]): number {
  if (unit === "hours") return value;
  if (unit === "days") return value * 24;
  return value * 24 * 7;
}

function formatDuration(symptoms: SymptomParameters): string {
  const unitLabel =
    symptoms.durationValue === 1
      ? symptoms.durationUnit.replace(/s$/, "")
      : symptoms.durationUnit;
  return `${symptoms.durationValue} ${unitLabel}`;
}

function normalizeSymptomsText(symptoms: SymptomParameters): string {
  return [
    ...symptoms.primarySymptoms,
    symptoms.chiefComplaint,
    ...symptoms.symptomQuality,
    ...symptoms.aggravatingFactors,
  ]
    .join(" ")
    .toLowerCase();
}

export function generateFollowUpQuestions(
  profile: PatientProfile,
  symptoms: SymptomParameters,
  history: MedicalHistoryLifestyle
): FollowUpQuestion[] {
  const text = normalizeSymptomsText(symptoms);
  const questions: FollowUpQuestion[] = [];

  const hasChest =
    symptoms.primarySymptoms.includes("Chest Discomfort") ||
    text.includes("chest");
  const hasSob =
    symptoms.primarySymptoms.includes("Shortness of Breath") ||
    text.includes("breath") ||
    text.includes("dyspnea");
  const hasHeadache =
    symptoms.primarySymptoms.includes("Headache") || text.includes("headache");
  const hasFever =
    symptoms.primarySymptoms.includes("Fever") || text.includes("fever");
  const hasResp =
    symptoms.primarySymptoms.includes("Cough / Sore Throat") ||
    text.includes("cough") ||
    text.includes("throat") ||
    text.includes("congestion");
  const hasAbdominal =
    symptoms.primarySymptoms.includes("Abdominal Pain") ||
    text.includes("abdominal") ||
    text.includes("stomach") ||
    text.includes("epigastric") ||
    text.includes("nausea");
  const hasDizziness =
    symptoms.primarySymptoms.includes("Dizziness") ||
    text.includes("dizzy") ||
    text.includes("lightheaded") ||
    text.includes("vertigo");
  const hasRash =
    symptoms.primarySymptoms.includes("Skin Rash") || text.includes("rash");
  const hasJoint =
    symptoms.primarySymptoms.includes("Joint Pain") || text.includes("joint");
  const hasFatigue =
    symptoms.primarySymptoms.includes("Fatigue") || text.includes("fatigue");

  if (hasChest || hasSob) {
    questions.push({
      id: "fu-cardiopulm-redflag",
      category: "Cardiopulmonary Screening",
      question:
        "Does the discomfort radiate to your left arm, jaw, neck, or back, or come with cold sweats, palpitations, or feeling faint?",
      clinicalRationale:
        "Helps distinguish potential acute cardiac or pulmonary etiologies from musculoskeletal, reflux, or benign causes.",
      options: [
        "No radiation, no sweats, no faintness",
        "Mild tightness with exertion only",
        "Yes — radiates to arm/jaw/back or with cold sweats",
        "Accompanied by sudden racing heart or near-fainting",
      ],
      allowCustom: true,
      isRedFlagCheck: true,
    });

    questions.push({
      id: "fu-resp-exertion",
      category: "Positional & Exertional Clues",
      question:
        "How does the discomfort or breathing respond when you climb stairs, lie flat, or take a deep breath?",
      clinicalRationale:
        "Pleuritic, positional, or meal-linked patterns narrow the differential between cardiac, pulmonary, and esophageal causes.",
      options: [
        "Worse with exertion, improves within minutes of rest",
        "Worse when lying flat or right after eating",
        "Sharp pain specifically when inhaling deeply or pressing chest",
        "Constant at rest regardless of position",
      ],
      allowCustom: true,
    });
  }

  if (hasHeadache || hasDizziness) {
    questions.push({
      id: "fu-neuro-redflag",
      category: "Neurological Red-Flag Check",
      question:
        "Did the headache peak abruptly within seconds/minutes ('worst of life'), or are you experiencing neck stiffness, vision changes, confusion, or limb weakness?",
      clinicalRationale:
        "Screens for urgent vascular, infectious, or elevated intracranial pressure features versus primary headache syndromes.",
      options: [
        "Gradual build-up; no neck stiffness, vision loss, or weakness",
        "Light/sound sensitivity or mild visual aura only",
        "Sudden thunderclap peak or stiff neck with fever",
        "New focal weakness, slurred speech, or double vision",
      ],
      allowCustom: true,
      isRedFlagCheck: true,
    });

    questions.push({
      id: "fu-headache-triggers",
      category: "Headache & Vestibular Triggers",
      question:
        "Have you noticed jaw clenching, prolonged screen glare, missed meals, or spinning sensations when turning your head in bed?",
      clinicalRationale:
        "Differentiates tension-type, migraine, cervicogenic, dehydration, and benign positional vertigo patterns.",
      options: [
        "Yes — prolonged screen use, poor sleep, or neck tension",
        "Room-spinning sensation triggered by head movement",
        "Skipped meals or low fluid intake today",
        "None of these — came on without clear trigger",
      ],
      allowCustom: true,
    });
  }

  if (hasFever || hasResp) {
    questions.push({
      id: "fu-fever-temp",
      category: "Infection & Fever Profile",
      question:
        "What is the highest measured temperature (if checked), and are you having rigors/chills, tonsil exudates, or difficulty swallowing liquids?",
      clinicalRationale:
        "Quantifies systemic inflammatory response and assesses airway patency and bacterial vs. viral probabilities.",
      options: [
        "Low-grade (< 38.0°C / 100.4°F) or subjective warmth only",
        "Moderate fever (38.0–39.0°C / 100.4–102.2°F) with chills",
        "High fever (> 39.0°C / 102.2°F) or persistent rigors",
        "Severe sore throat with drooling or trouble swallowing fluids",
      ],
      allowCustom: true,
      isRedFlagCheck: true,
    });

    questions.push({
      id: "fu-uri-associated",
      category: "Respiratory Localization",
      question:
        "Which associated features are present alongside your throat or cough symptoms?",
      clinicalRationale:
        "Coryza and hoarseness point toward viral etiology (Centor criteria), whereas isolated exudative sore throat or colored sputum shifts probability.",
      options: [
        "Runny nose, nasal congestion, and mild body aches",
        "Dry hacking cough worse at night",
        "Productive cough with yellow/green phlegm",
        "No nasal symptoms; swollen tender neck glands only",
      ],
      allowCustom: true,
    });
  }

  if (hasAbdominal) {
    questions.push({
      id: "fu-gi-localization",
      category: "Abdominal Localization & Red Flags",
      question:
        "Where is the abdominal discomfort centered, and do you have persistent vomiting, blood in stool/vomit, fever, or pain that worsens with jarring movement?",
      clinicalRationale:
        "Anatomical quadrant localization and peritoneal/bleeding checks are essential for prioritizing surgical vs. functional GI causes.",
      options: [
        "Upper central (epigastric) burning, no vomiting or bleeding",
        "Diffuse cramping with mild bloating or loose stools",
        "Sharp right-lower or localized pain worse when coughing/bumping",
        "Persistent vomiting, black/bloody stools, or unable to keep fluids down",
      ],
      allowCustom: true,
      isRedFlagCheck: true,
    });

    questions.push({
      id: "fu-gi-diet-meds",
      category: "Dietary & Medication Triggers",
      question:
        "Is the discomfort linked to spicy/fatty meals, fasting, NSAID pain relievers (like ibuprofen), or recent questionable food?",
      clinicalRationale:
        "Identifies acid-peptic irritation, biliary triggers, NSAID gastropathy, or infectious gastroenteritis.",
      options: [
        "Worse after heavy/spicy meals or recent NSAID use",
        "Started hours after restaurant or new food intake",
        "Better temporarily after eating bland food or antacids",
        "No clear link to food or medications",
      ],
      allowCustom: true,
    });
  }

  if (hasRash) {
    questions.push({
      id: "fu-rash-features",
      category: "Dermatologic Morphology",
      question:
        "Does the rash blanch (fade briefly) when pressed with a clear glass, itch intensely, blister, or involve the lips/mouth/eyes?",
      clinicalRationale:
        "Non-blanching purpura or mucosal involvement requires urgent evaluation compared with typical contact or viral exanthems.",
      options: [
        "Itchy raised welts or dry patches; fades when pressed",
        "New detergent, soap, plant, or medication exposure recently",
        "Painful clustered blisters along one side of the body",
        "Does NOT fade when pressed, or involves mouth/eyes/breathing",
      ],
      allowCustom: true,
      isRedFlagCheck: true,
    });
  }

  if (hasJoint) {
    questions.push({
      id: "fu-joint-pattern",
      category: "Musculoskeletal Pattern",
      question:
        "Is a single joint visibly hot, red, and markedly swollen, or are multiple joints stiff for more than 45 minutes each morning?",
      clinicalRationale:
        "Distinguishes acute monoarticular septic/crystal arthritis from mechanical strain or systemic inflammatory arthralgia.",
      options: [
        "Aching after overuse or awkward strain; no redness/heat",
        "Multiple joints stiff briefly (< 30 min) upon waking",
        "Single joint acutely hot, red, swollen, and unable to bear weight",
        "Prolonged morning stiffness (> 60 min) in symmetric small joints",
      ],
      allowCustom: true,
      isRedFlagCheck: true,
    });
  }

  if (hasFatigue && questions.length < 4) {
    questions.push({
      id: "fu-fatigue-systemic",
      category: "Systemic & Metabolic Screen",
      question:
        "Have you noticed unintentional weight change, unusual cold/heat intolerance, heavy menstrual bleeding, or unrefreshing sleep with snoring?",
      clinicalRationale:
        "Screens for common secondary fatigue drivers including thyroid dysfunction, anemia, sleep-disordered breathing, or post-viral recovery.",
      options: [
        "Mainly poor/short sleep and high daytime mental load",
        "Post-viral exhaustion following a recent cold/illness",
        "Notable cold intolerance, hair/skin dryness, or paleness",
        "Daytime sleepiness with loud snoring or morning headaches",
      ],
      allowCustom: true,
    });
  }

  if (
    profile.biologicalSex === "female" &&
    profile.age >= 12 &&
    profile.age <= 55 &&
    (hasAbdominal || hasDizziness || profile.pregnancyLactationStatus === "pregnant" || profile.pregnancyLactationStatus === "unsure") &&
    questions.length < 5
  ) {
    questions.push({
      id: "fu-reproductive-context",
      category: "Obstetric / Gynecologic Context",
      question:
        "Could there be a missed period, unexpected pelvic pain, or any vaginal bleeding alongside your current symptoms?",
      clinicalRationale:
        "In reproductive-age individuals, evaluating pregnancy-related causes (including ectopic risk with abdominal pain or dizziness) is critical for safe triage.",
      options: [
        "No — regular cycle, no pelvic pain or unusual bleeding",
        "Mild menstrual cramping expected with cycle",
        "Yes — missed/late period or positive pregnancy test",
        "Yes — sharp one-sided pelvic pain or unexpected bleeding",
      ],
      allowCustom: true,
      isRedFlagCheck: true,
    });
  }

  // Always include an adaptive functional impact & progression check if fewer than 4 questions
  if (questions.length < 4) {
    questions.push({
      id: "fu-functional-impact",
      category: "Functional Status & Hydration",
      question:
        "Are you able to keep fluids down, walk comfortably around your room, and perform basic daily tasks without assistance?",
      clinicalRationale:
        "Evaluates physiologic reserve, hydration tolerance, and day-to-day functional impairment to guide urgency.",
      options: [
        "Yes — tolerating fluids well and managing normal routines",
        "Managing fluids, but reduced stamina and needing extra rest",
        "Struggling to drink enough or feeling unsteady standing",
        "Unable to keep fluids down or too weak to get out of bed",
      ],
      allowCustom: true,
      isRedFlagCheck: true,
    });
  }

  // Add a medication / symptom trajectory check if still under 4 or 5
  if (questions.length < 5) {
    const hasMeds = history.currentMedications.trim().length > 0;
    questions.push({
      id: "fu-trajectory-response",
      category: "Trajectory & Prior Remedies",
      question: hasMeds
        ? "Did your symptoms start shortly after starting or changing any medication/supplement, and have any home measures helped so far?"
        : "Over the past 24 hours, are these symptoms stabilizing, fluctuating, or steadily escalating despite rest?",
      clinicalRationale:
        "Assesses temporal progression and potential adverse drug reactions or treatment responsiveness.",
      options: [
        "Gradually improving or plateaued with rest and fluids",
        "Fluctuating — better during parts of the day, worse later",
        "Steadily worsening despite rest or basic comfort measures",
        "Started shortly after a new medication, supplement, or exposure",
      ],
      allowCustom: true,
    });
  }

  return questions.slice(0, 5);
}

function answerMatches(answers: FollowUpAnswer[], keywords: string[]): boolean {
  const combined = answers
    .map((a) => `${a.selectedOption} ${a.customText ?? ""}`.toLowerCase())
    .join(" | ");
  return keywords.some((kw) => combined.includes(kw.toLowerCase()));
}

export function generateClinicalAssessment(intake: ClinicalIntakeData): ClinicalReport {
  const { profile, symptoms, history, followUpAnswers } = intake;
  const text = normalizeSymptomsText(symptoms);
  const hours = durationInHours(symptoms.durationValue, symptoms.durationUnit);

  const hasChest =
    symptoms.primarySymptoms.includes("Chest Discomfort") || text.includes("chest");
  const hasSob =
    symptoms.primarySymptoms.includes("Shortness of Breath") ||
    text.includes("breath") ||
    text.includes("dyspnea");
  const hasHeadache =
    symptoms.primarySymptoms.includes("Headache") || text.includes("headache");
  const hasFever =
    symptoms.primarySymptoms.includes("Fever") || text.includes("fever");
  const hasResp =
    symptoms.primarySymptoms.includes("Cough / Sore Throat") ||
    text.includes("cough") ||
    text.includes("throat");
  const hasAbdominal =
    symptoms.primarySymptoms.includes("Abdominal Pain") ||
    text.includes("abdominal") ||
    text.includes("stomach") ||
    text.includes("epigastric");
  const hasDizziness =
    symptoms.primarySymptoms.includes("Dizziness") ||
    text.includes("dizzy") ||
    text.includes("lightheaded");
  const hasRash =
    symptoms.primarySymptoms.includes("Skin Rash") || text.includes("rash");
  const hasJoint =
    symptoms.primarySymptoms.includes("Joint Pain") || text.includes("joint");

  // Check red-flag answers from Step 4
  const cardiacRedFlag = answerMatches(followUpAnswers, [
    "radiates to arm",
    "cold sweats",
    "near-fainting",
    "racing heart",
  ]);
  const neuroRedFlag = answerMatches(followUpAnswers, [
    "thunderclap",
    "stiff neck",
    "focal weakness",
    "slurred speech",
    "double vision",
  ]);
  const airwayRedFlag = answerMatches(followUpAnswers, [
    "drooling",
    "trouble swallowing fluids",
  ]);
  const giRedFlag = answerMatches(followUpAnswers, [
    "bloody stools",
    "black/bloody",
    "unable to keep fluids down",
    "right-lower",
    "coughing/bumping",
  ]);
  const rashRedFlag = answerMatches(followUpAnswers, [
    "does not fade",
    "mouth/eyes/breathing",
  ]);
  const jointRedFlag = answerMatches(followUpAnswers, [
    "hot, red, swollen",
    "unable to bear weight",
  ]);
  const ectopicRedFlag = answerMatches(followUpAnswers, [
    "one-sided pelvic pain",
    "unexpected bleeding",
  ]);
  const functionalRedFlag = answerMatches(followUpAnswers, [
    "too weak to get out of bed",
    "unable to keep fluids",
  ]);
  const highFeverFlag = answerMatches(followUpAnswers, ["high fever (> 39.0"]);
  const worseningFlag =
    symptoms.pattern === "worsening" ||
    answerMatches(followUpAnswers, ["steadily worsening"]);

  const hasCardiacRisk =
    profile.age >= 45 ||
    history.chronicConditions.some((c) =>
      ["Hypertension", "Type 2 / Type 1 Diabetes", "Coronary / Cardiac History"].includes(c)
    ) ||
    history.substanceUse.tobacco === "current";

  // Determine Triage Level
  let triageLevel: TriageLevel = "routine";
  let triageTitle = "Routine Self-Care & Monitoring";
  let triageSummary = "";

  const emergencyTriggers: string[] = [];
  const sameDayTriggers: string[] = [];
  const clinicTriggers: string[] = [];

  if (cardiacRedFlag || (hasChest && hasSob && symptoms.severity >= 7)) {
    emergencyTriggers.push(
      "Chest discomfort accompanied by radiation, cold sweats, near-fainting, or pronounced shortness of breath."
    );
  }
  if (neuroRedFlag || (hasHeadache && symptoms.onsetType === "sudden" && symptoms.severity >= 8)) {
    emergencyTriggers.push(
      "Abrupt severe ('thunderclap') headache or neurological red flags (neck stiffness, focal weakness, vision/speech changes)."
    );
  }
  if (airwayRedFlag || rashRedFlag || functionalRedFlag || ectopicRedFlag) {
    emergencyTriggers.push(
      "Red-flag response noted during follow-up screening (airway/swallowing difficulty, non-blanching/mucosal rash, severe dehydration, or acute pelvic bleeding)."
    );
  }
  if (hasSob && symptoms.severity >= 8) {
    emergencyTriggers.push("Severe breathing difficulty (severity 8+/10).");
  }

  // Same-day triggers
  if (
    (hasChest && hasCardiacRisk) ||
    (hasChest && answerMatches(followUpAnswers, ["worse with exertion"]))
  ) {
    sameDayTriggers.push(
      "Chest or upper-epigastric discomfort occurring with exertion and/or cardiovascular risk factors warrants same-day medical evaluation (ECG & clinical exam)."
    );
  }
  if (giRedFlag || highFeverFlag || jointRedFlag) {
    sameDayTriggers.push(
      "Presence of high fever (>39°C), localized severe abdominal tenderness, or an acutely hot/swollen joint requires prompt same-day clinical assessment."
    );
  }
  if (profile.pregnancyLactationStatus === "pregnant" && symptoms.severity >= 6) {
    sameDayTriggers.push(
      "Moderate-to-severe symptoms during pregnancy warrant same-day obstetric or urgent clinic review."
    );
  }
  if (symptoms.severity >= 8 && emergencyTriggers.length === 0) {
    sameDayTriggers.push("High reported symptom severity (8+/10).");
  }

  // Clinic triggers
  if (hours >= 72 && worseningFlag) {
    clinicTriggers.push("Symptoms lasting 3+ days with a worsening trajectory.");
  }
  if (hours >= 168) {
    clinicTriggers.push("Persistent symptoms extending for 1 week or longer.");
  }
  if (symptoms.severity >= 5 && symptoms.severity < 8) {
    clinicTriggers.push("Moderate symptom intensity (5–7/10) affecting daily comfort.");
  }
  if (
    history.chronicConditions.length >= 2 ||
    profile.age >= 65 ||
    history.hydrationLevel === "dehydrated"
  ) {
    clinicTriggers.push(
      "Underlying chronic conditions, age-related vulnerability, or reduced hydration reserve."
    );
  }

  if (emergencyTriggers.length > 0) {
    triageLevel = "emergency";
    triageTitle = "Emergency / Urgent Care Warning";
    triageSummary = emergencyTriggers.join(" ");
  } else if (sameDayTriggers.length > 0) {
    triageLevel = "same-day";
    triageTitle = "Prompt Same-Day Medical Evaluation";
    triageSummary = sameDayTriggers.join(" ");
  } else if (clinicTriggers.length > 0) {
    triageLevel = "clinic";
    triageTitle = "Schedule Doctor / Clinic Visit";
    triageSummary =
      clinicTriggers.join(" ") +
      " An outpatient appointment within 24–72 hours is advisable for targeted examination.";
  } else {
    triageLevel = "routine";
    triageTitle = "Routine Self-Care & Monitoring";
    triageSummary =
      "Current parameters show mild-to-moderate symptoms without immediate red-flag features. Structured home monitoring and supportive care are reasonable while watching for escalation triggers.";
  }

  // Specific Red-Flag Warnings
  const redFlagWarnings: string[] = [];
  if (hasChest || hasSob) {
    redFlagWarnings.push(
      "Crushing chest pressure, pain spreading to the jaw/left arm/back, sudden breathlessness at rest, blue lips, or fainting."
    );
  }
  if (hasHeadache || hasDizziness) {
    redFlagWarnings.push(
      "Sudden explosive headache, fever with stiff neck, confusion, new facial droop, slurred speech, or one-sided numbness/weakness."
    );
  }
  if (hasAbdominal) {
    redFlagWarnings.push(
      "Rigid board-like abdomen, persistent inability to keep fluids down, vomiting blood/coffee-ground material, or black/bloody stools."
    );
  }
  if (hasFever || hasResp) {
    redFlagWarnings.push(
      "Labored breathing, oxygen saturation dropping below 94% (if measured), confusion, or persistent fever >39.4°C (103°F) unresponsive to antipyretics."
    );
  }
  if (redFlagWarnings.length === 0) {
    redFlagWarnings.push(
      "Rapidly escalating pain, persistent high fever, inability to tolerate fluids for >24 hours, fainting, or new neurological changes."
    );
  }

  // Clinical Summary (HPI-style physician synthesis)
  const durationStr = formatDuration(symptoms);
  const symptomList = symptoms.primarySymptoms.join(", ") || "general discomfort";
  const qualityStr =
    symptoms.symptomQuality.length > 0
      ? symptoms.symptomQuality.join(", ").toLowerCase()
      : "non-specific";
  const historyStr =
    history.chronicConditions.length > 0
      ? history.chronicConditions.join(", ")
      : "no reported chronic medical conditions";

  const clinicalSummary = `The patient is a ${profile.age}-year-old (${profile.biologicalSex}, BMI ${profile.bmi} kg/m² — ${profile.bmiCategory}) presenting with ${symptoms.onsetType}-onset ${symptomList.toLowerCase()} over ${durationStr}, described as ${qualityStr} and ${symptoms.pattern} at ${symptoms.severity}/10 severity.${
    symptoms.chiefComplaint.trim()
      ? ` In their own words: "${symptoms.chiefComplaint.trim()}".`
      : ""
  } Relevant background includes ${historyStr}, ${history.sleepQuality} sleep quality, ${history.stressLevel} perceived stress, and ${history.hydrationLevel.replace("_", " ")} hydration status.${
    symptoms.aggravatingFactors.length > 0
      ? ` Symptoms are aggravated by ${symptoms.aggravatingFactors.join(", ").toLowerCase()}.`
      : ""
  }${
    symptoms.relievingFactors.length > 0
      ? ` Partial relief is reported with ${symptoms.relievingFactors.join(", ").toLowerCase()}.`
      : ""
  }`;

  // Differential Possibilities
  const differentials: DifferentialPossibility[] = [];

  if (hasChest && (hasCardiacRisk || answerMatches(followUpAnswers, ["exertion", "radiates"]))) {
    differentials.push({
      condition: "Exertional Angina / Acute Coronary Evaluation Priority",
      likelihood: cardiacRedFlag ? "High" : "Moderate",
      summary:
        "Reduced myocardial oxygen supply or supply-demand mismatch can present as chest pressure or epigastric-adjacent discomfort triggered by exertion.",
      supportingFactors: [
        hasCardiacRisk
          ? `Cardiovascular risk profile (age ${profile.age}${history.chronicConditions.length ? `, ${history.chronicConditions.join(", ")}` : ""})`
          : "Chest discomfort quality",
        ...(symptoms.aggravatingFactors.includes("Physical exertion")
          ? ["Triggered or worsened by physical exertion"]
          : []),
        ...(symptoms.symptomQuality.includes("Pressure / Tightness")
          ? ["Pressure/tightness character"]
          : []),
      ],
      lessLikelyFactors: [
        ...(symptoms.aggravatingFactors.includes("Eating / heavy meals")
          ? ["Post-meal correlation can also mimic gastroesophageal reflux"]
          : []),
        ...(cardiacRedFlag
          ? []
          : ["Absence of classic radiating pain or cold sweats lowers immediate acute MI probability, but does not rule it out without ECG/troponin"]),
      ],
    });
  }

  if (hasAbdominal || (hasChest && symptoms.aggravatingFactors.includes("Eating / heavy meals"))) {
    const nsaidNote = history.currentMedications.toLowerCase().includes("ibuprofen") ||
      history.currentMedications.toLowerCase().includes("naproxen") ||
      history.currentMedications.toLowerCase().includes("nsaid") ||
      history.currentMedications.toLowerCase().includes("aspirin") ||
      answerMatches(followUpAnswers, ["nsaid"]);

    differentials.push({
      condition: nsaidNote
        ? "NSAID-Associated Gastritis / Gastroesophageal Reflux (GERD)"
        : "Gastroesophageal Reflux / Acute Gastritis",
      likelihood:
        symptoms.symptomQuality.includes("Burning") ||
        symptoms.aggravatingFactors.includes("Eating / heavy meals") ||
        symptoms.aggravatingFactors.includes("Lying flat")
          ? "High"
          : "Moderate",
      summary:
        "Acid irritation of the gastric or lower esophageal mucosa often causes burning upper abdominal or retrosternal discomfort linked to meals, posture, or anti-inflammatory medication use.",
      supportingFactors: [
        ...(symptoms.symptomQuality.includes("Burning") ? ["Burning symptom character"] : []),
        ...(symptoms.aggravatingFactors.includes("Eating / heavy meals")
          ? ["Worse after eating or heavy meals"]
          : []),
        ...(nsaidNote ? ["Recent or regular NSAID exposure increases mucosal irritation risk"] : []),
        ...(symptoms.relievingFactors.includes("Antacids / bland food")
          ? ["Responds to antacids or sitting upright"]
          : []),
      ],
      lessLikelyFactors: [
        ...(symptoms.aggravatingFactors.includes("Physical exertion")
          ? ["Exertional worsening requires ruling out cardiac overlap first"]
          : []),
        ...(giRedFlag ? ["Systemic fever or peritoneal signs would argue against simple gastritis"] : []),
      ],
    });
  }

  if (hasFever || hasResp) {
    const viralFit =
      answerMatches(followUpAnswers, ["runny nose", "nasal", "low-grade", "dry hacking"]) ||
      symptoms.onsetType === "gradual";
    differentials.push({
      condition: "Acute Viral Upper Respiratory Tract Infection / Pharyngitis",
      likelihood: viralFit ? "High" : "Moderate",
      summary:
        "Self-limiting viral infections (rhinovirus, coronavirus, adenovirus, influenza-like illness) commonly cause gradual throat irritation, cough, mild fever, and systemic malaise.",
      supportingFactors: [
        `Gradual or subacute ${durationStr} progression`,
        ...(answerMatches(followUpAnswers, ["runny nose", "nasal"])
          ? ["Presence of nasal/coryzal symptoms strongly favors a viral etiology"]
          : []),
        ...(history.recentTravelOrExposure.trim()
          ? [`Reported exposure/travel context: ${history.recentTravelOrExposure}`]
          : []),
      ],
      lessLikelyFactors: [
        ...(highFeverFlag
          ? ["Sustained high fever >39°C raises consideration for influenza, COVID-19, or secondary bacterial infection"]
          : []),
        ...(answerMatches(followUpAnswers, ["no nasal symptoms"])
          ? ["Absence of nasal symptoms increases consideration of Group A Strep pharyngitis"]
          : []),
      ],
    });

    if (
      symptoms.primarySymptoms.includes("Cough / Sore Throat") ||
      answerMatches(followUpAnswers, ["swollen tender neck glands", "yellow/green", "high fever"])
    ) {
      differentials.push({
        condition: "Bacterial Pharyngitis (e.g., Group A Strep) or Lower Respiratory Overlap",
        likelihood: answerMatches(followUpAnswers, ["no nasal symptoms", "high fever"])
          ? "Moderate"
          : "Low",
        summary:
          "Bacterial throat or chest infections typically present with higher fever, tender anterior cervical nodes, tonsillar exudates, or productive purulent cough without coryza.",
        supportingFactors: [
          ...(hasFever ? ["Fever accompanying throat/respiratory symptoms"] : []),
          ...(symptoms.symptomQuality.includes("Productive")
            ? ["Productive cough component"]
            : []),
        ],
        lessLikelyFactors: [
          ...(answerMatches(followUpAnswers, ["runny nose", "nasal"])
            ? ["Concomitant nasal congestion makes isolated strep throat less probable"]
            : ["Requires physical exam / rapid antigen test to confirm"]),
        ],
      });
    }
  }

  if (hasHeadache) {
    const tensionFit =
      symptoms.symptomQuality.includes("Dull") ||
      symptoms.symptomQuality.includes("Pressure / Tightness") ||
      history.stressLevel === "high" ||
      history.stressLevel === "severe" ||
      history.sleepQuality === "poor" ||
      answerMatches(followUpAnswers, ["screen", "neck tension"]);

    differentials.push({
      condition: "Tension-Type Headache (Stress / Ergonomic / Sleep-Triggered)",
      likelihood: tensionFit ? "High" : "Moderate",
      summary:
        "Muscular tension around the pericranial and cervical muscles—amplified by screen strain, sleep debt, and psychological stress—produces steady pressing or band-like head pain.",
      supportingFactors: [
        `Sleep quality (${history.sleepQuality}) and stress load (${history.stressLevel})`,
        ...(symptoms.aggravatingFactors.includes("Screen time / bright light")
          ? ["Aggravated by prolonged screen exposure"]
          : []),
        ...(history.hydrationLevel === "low" || history.hydrationLevel === "dehydrated"
          ? ["Suboptimal hydration contributing to headache threshold"]
          : []),
      ],
      lessLikelyFactors: [
        ...(symptoms.symptomQuality.includes("Throbbing")
          ? ["Pulsatile/throbbing character and light sensitivity lean more toward migraine biology"]
          : []),
      ],
    });

    differentials.push({
      condition: "Migraine Without Aura / Caffeine-Withdrawal Overlap",
      likelihood:
        symptoms.symptomQuality.includes("Throbbing") ||
        history.chronicConditions.includes("Migraine History") ||
        answerMatches(followUpAnswers, ["light/sound", "aura"])
          ? "High"
          : "Moderate",
      summary:
        "Neurovascular migraine episodes produce throbbing moderate-to-severe headaches, photophobia, or nausea, often modulated by sleep irregularity and caffeine fluctuations.",
      supportingFactors: [
        ...(symptoms.symptomQuality.includes("Throbbing") ? ["Throbbing/pulsatile pain quality"] : []),
        ...(history.substanceUse.caffeine === "high"
          ? ["High baseline caffeine intake creates rebound/withdrawal sensitivity"]
          : []),
        ...(symptoms.relievingFactors.includes("Dark quiet room")
          ? ["Relief in a dark, quiet environment"]
          : []),
      ],
      lessLikelyFactors: [
        ...(neuroRedFlag
          ? ["True neurological deficits must be evaluated urgently rather than assumed to be migraine"]
          : ["Lack of pronounced nausea or aura makes classic migraine slightly less typical if pain is mild"]),
      ],
    });
  }

  if (hasDizziness && !hasHeadache) {
    differentials.push({
      condition: "Orthostatic / Dehydration-Related Lightheadedness vs. Peripheral Vertigo",
      likelihood:
        history.hydrationLevel === "low" ||
        history.hydrationLevel === "dehydrated" ||
        symptoms.aggravatingFactors.includes("Standing up quickly")
          ? "High"
          : "Moderate",
      summary:
        "Transient blood-pressure dips on standing (often worsened by low fluid intake or medications) or inner-ear crystal displacement (BPPV) commonly cause brief dizziness.",
      supportingFactors: [
        `Hydration status: ${history.hydrationLevel.replace("_", " ")}`,
        ...(symptoms.aggravatingFactors.includes("Standing up quickly")
          ? ["Positional trigger on standing"]
          : []),
      ],
      lessLikelyFactors: [
        "Persistent gait instability, double vision, or hearing loss would suggest central or otologic causes needing prompt exam.",
      ],
    });
  }

  if (hasRash) {
    differentials.push({
      condition: "Contact Dermatitis / Acute Urticaria or Viral Exanthem",
      likelihood: "Moderate",
      summary:
        "Localized allergic/irritant skin reactions or immune responses to mild viral triggers frequently present with pruritic erythematous patches or hives.",
      supportingFactors: [
        ...(answerMatches(followUpAnswers, ["new detergent", "itchy"])
          ? ["Itchy morphology or recent topical/product exposure"]
          : ["Cutaneous presentation without systemic collapse"]),
      ],
      lessLikelyFactors: [
        ...(rashRedFlag
          ? ["Non-blanching lesions or mucosal involvement are NOT consistent with simple contact dermatitis"]
          : ["Fever or blistering along a single nerve dermatome would favor infectious causes like shingles"]),
      ],
    });
  }

  if (hasJoint) {
    differentials.push({
      condition: "Mechanical Joint Strain / Early Osteoarthritic Flare",
      likelihood: jointRedFlag ? "Low" : "High",
      summary:
        "Activity-related cartilage wear or periarticular ligament strain produces aching discomfort that worsens with load-bearing and improves with rest.",
      supportingFactors: [
        ...(symptoms.aggravatingFactors.includes("Movement / joint loading")
          ? ["Pain provoked by joint loading or movement"]
          : []),
        `Activity context (${profile.occupationActivityLevel}) and BMI (${profile.bmi})`,
      ],
      lessLikelyFactors: [
        ...(jointRedFlag
          ? ["Visible erythema, warmth, and inability to bear weight strongly raise concern for crystal arthropathy (gout) or septic arthritis"]
          : []),
      ],
    });
  }

  // Fallback general possibility if less than 2 differentials generated
  if (differentials.length < 2) {
    differentials.push({
      condition: "Subacute Stress, Sleep-Debt & Hydration-Mediated Symptom Cluster",
      likelihood: "Moderate",
      summary:
        "Physiologic stressors—including disrupted sleep, elevated sympathetic tone, and suboptimal hydration—frequently amplify somatic discomfort, fatigue, and autonomic symptoms.",
      supportingFactors: [
        `Sleep: ${history.sleepQuality}, Stress: ${history.stressLevel}, Hydration: ${history.hydrationLevel.replace("_", " ")}`,
        `Occupational load: ${profile.occupationActivityLevel.replace("_", " ")}`,
      ],
      lessLikelyFactors: [
        "Organic infectious, endocrine, or inflammatory causes remain possible if symptoms persist beyond 1–2 weeks.",
      ],
    });
  }

  if (differentials.length < 3) {
    differentials.push({
      condition: "Medication Side Effect or Underlying Metabolic Contributor",
      likelihood: "Low",
      summary:
        "Subtle electrolyte shifts, thyroid fluctuations, anemia, or adverse effects of daily medications/supplements can present with overlapping constitutional symptoms.",
      supportingFactors: [
        history.currentMedications.trim()
          ? `Active medication list noted (${history.currentMedications})`
          : "Constitutional symptom overlap",
      ],
      lessLikelyFactors: [
        "Usually confirmed or excluded only through basic primary-care lab screening (CBC, CMP, TSH).",
      ],
    });
  }

  // Parameter Traceability (Key Factors Considered)
  const keyFactorsConsidered: FactorTraceability[] = [
    {
      domain: "Demographics & Baseline Context",
      parameterSummary: `Age ${profile.age}, ${profile.biologicalSex}, BMI ${profile.bmi} (${profile.bmiCategory}), ${profile.occupationActivityLevel.replace("_", " ")} lifestyle, ${profile.regionClimate.replace("_", " ")} climate`,
      clinicalImpact:
        profile.age >= 45
          ? "Age ≥45 raises baseline vigilance for vascular and metabolic contributors, lowering the threshold for timely medical evaluation."
          : "Younger baseline lowers acute atherosclerotic probability, shifting focus toward infectious, inflammatory, or lifestyle-modulated etiologies.",
    },
    {
      domain: "Timeline, Severity & Character",
      parameterSummary: `${symptoms.onsetType.toUpperCase()} onset · ${durationStr} · ${symptoms.pattern} · Severity ${symptoms.severity}/10 · Quality: ${qualityStr}`,
      clinicalImpact:
        symptoms.severity >= 7 || symptoms.onsetType === "sudden"
          ? "Higher intensity or abrupt onset directly escalated triage vigilance and red-flag screening."
          : "Moderate/gradual timeline supports structured outpatient or home monitoring unless progression occurs.",
    },
    {
      domain: "Medical History, Meds & Allergies",
      parameterSummary: `Conditions: ${historyStr} | Meds: ${history.currentMedications.trim() || "None"} | Drug allergies: ${history.allergies.drug.trim() || "None"}`,
      clinicalImpact:
        history.allergies.drug.trim() || history.currentMedications.trim()
          ? "Active medications and stated drug allergies constrain safe over-the-counter options and flag potential drug-induced contributors (e.g., NSAID GI irritation)."
          : "Absence of major comorbidities or drug allergies broadens standard supportive options.",
    },
    {
      domain: "Lifestyle & Environmental Modifiers",
      parameterSummary: `Sleep: ${history.sleepQuality} · Stress: ${history.stressLevel} · Hydration: ${history.hydrationLevel.replace("_", " ")} · Caffeine: ${history.substanceUse.caffeine}`,
      clinicalImpact:
        "Sleep architecture, hydration status, and stress load heavily modulate pain thresholds, headache frequency, and recovery speed.",
    },
    {
      domain: "Adaptive Follow-Up Q&A Findings",
      parameterSummary:
        followUpAnswers.length > 0
          ? `${followUpAnswers.length} targeted clinical probes answered (${followUpAnswers
              .map((a) => a.selectedOption)
              .slice(0, 2)
              .join("; ")}${followUpAnswers.length > 2 ? "..." : ""})`
          : "No follow-up responses recorded",
      clinicalImpact:
        emergencyTriggers.length > 0 || sameDayTriggers.length > 0
          ? "Targeted follow-up responses identified specific red-flag or exertional features that elevated urgency."
          : "Absence of red-flag responses on targeted probing supports safe outpatient/routine management.",
    },
  ];

  // Actionable Next Steps
  const allergyWarning = history.allergies.drug.trim()
    ? `Note your reported drug allergy (${history.allergies.drug.trim()}) before taking any over-the-counter product.`
    : "Verify dosing instructions and interactions with your current medications before using any over-the-counter product.";

  const monitoringChecklist: string[] = [
    "Track symptom intensity (0–10) and timing twice daily, noting triggers such as meals, exertion, or posture.",
    hasFever || hasResp
      ? "Measure oral temperature every 6–8 hours and monitor resting breathing comfort."
      : "Note any new associated symptoms (fever, rash, dizziness, or swelling).",
    "Track daily fluid intake and confirm normal pale-yellow urine output every 6–8 hours.",
  ];
  if (hasChest || hasDizziness) {
    monitoringChecklist.push(
      "If available, record resting blood pressure and heart rate during both calm and symptomatic moments."
    );
  }

  const safeSelfCare: string[] = [
    "Prioritize restorative rest and maintain steady oral hydration (water, broths, or oral rehydration solution).",
    allergyWarning,
  ];
  if (hasHeadache) {
    safeSelfCare.push(
      "Reduce bright screen glare (20-20-20 rule), rest in a quiet darkened room, and apply a cool or warm compress to the forehead/neck."
    );
  }
  if (hasAbdominal || (hasChest && !cardiacRedFlag)) {
    safeSelfCare.push(
      "Eat smaller bland meals, stay upright for at least 2–3 hours after eating, and avoid NSAIDs or acidic/spicy triggers until evaluated."
    );
  }
  if (hasResp || hasFever) {
    safeSelfCare.push(
      "Use warm saline gargles, humidified air, or warm caffeine-free fluids to soothe throat and airway irritation."
    );
  }

  const clinicianWorkupConsidered: string[] = [];
  if (hasChest || hasSob) {
    clinicianWorkupConsidered.push(
      "12-lead Electrocardiogram (ECG), high-sensitivity troponin (if acute/exertional), chest X-ray, and pulse oximetry."
    );
  }
  if (hasFever || hasResp) {
    clinicianWorkupConsidered.push(
      "Rapid antigen/PCR testing (COVID-19/Influenza/Group A Strep), pulse oximetry, and focused lung/throat auscultation."
    );
  }
  if (hasAbdominal) {
    clinicianWorkupConsidered.push(
      "Focused abdominal exam, CBC/CMP/lipase, H. pylori breath/stool test, or targeted abdominal ultrasound if localized."
    );
  }
  if (hasHeadache || hasDizziness) {
    clinicianWorkupConsidered.push(
      "Focused cranial nerve & neurological exam, orthostatic vitals, and basic metabolic/thyroid/iron panel if persistent."
    );
  }
  if (clinicianWorkupConsidered.length === 0) {
    clinicianWorkupConsidered.push(
      "Focused physical examination, vital signs review, and baseline labs (CBC, comprehensive metabolic panel) if symptoms persist."
    );
  }

  const questionsForDoctor: string[] = [
    `Given my ${durationStr} timeline and ${symptoms.pattern} pattern, which diagnosis is most likely and what key warning signs should bring me back sooner?`,
    history.currentMedications.trim()
      ? `Could any of my current medications (${history.currentMedications.trim()}) be contributing to or interacting with my symptoms?`
      : "Are there specific diagnostic tests or baseline labs you recommend to rule out less obvious causes?",
    "What safe symptom-relief measures fit best with my medical history and allergies while I recover?",
  ];

  const actionableNextSteps: ActionableNextSteps = {
    monitoringChecklist,
    safeSelfCare,
    clinicianWorkupConsidered,
    questionsForDoctor,
  };

  return {
    triageLevel,
    triageTitle,
    triageSummary,
    redFlagWarnings,
    clinicalSummary,
    differentialPossibilities: differentials,
    keyFactorsConsidered,
    actionableNextSteps,
    disclaimerNote: CLINICAL_DISCLAIMER_TEXT,
  };
}
