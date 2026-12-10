import { CourseDefinition, UkCentre, UkRegion } from '../types/training';

export const HERO_IMAGE = {
  url: '/src/assets/images/hero_care_training_1796901813528.jpg',
  alt: 'Senior UK clinical nurse instructor demonstrating clinical assessment equipment to healthcare delegates in a bright British training studio',
};

export const UK_CENTRES: UkCentre[] = [
  'London (Stratford)',
  'Birmingham (Edgbaston)',
  'Manchester (Deansgate)',
  'Leeds (City Centre)',
  'Online Virtual Classroom',
];

export const UK_REGIONS: UkRegion[] = [
  'London',
  'Midlands',
  'North West',
  'North East',
  'South East',
  'South West',
  'Scotland',
  'Wales',
  'Northern Ireland',
];

export const COURSES: CourseDefinition[] = [
  {
    id: 'manual-handling',
    code: 'ACT-MH-01',
    title: 'Manual Handling',
    shortTitle: 'Manual Handling',
    category: 'Practical & Blended',
    accreditation: 'Skills for Care & CSTF Level 2 Aligned',
    frameworkRef: 'MHOR 1992 · LOLER 1998 · PUWER 1998',
    cpdHours: 4,
    validityMonths: 12,
    feeGbp: 75,
    onlineFeeGbp: 42,
    formats: ['Practical Centre', 'Blended', 'Online Live'],
    imageUrl: '/src/assets/images/course_manual_handling_1796901813591.jpg',
    imageAlt: 'UK healthcare practitioners demonstrating safe ergonomic patient transfer techniques beside an adjustable hospital bed and hoist',
    summary:
      'Hands-on people moving and handling training covering spine biomechanics, TILE risk assessments, slide sheets, stand-aids, and full-body hoist transfers compliant with UK HSE regulations.',
    outcomes: [
      'Apply TILE (Task, Individual, Load, Environment) risk assessments prior to every transfer',
      'Operate mobile hoists, slings, and slide sheets safely under LOLER 1998 inspection checks',
      'Demonstrate dignified, person-centred repositioning without controversial drag lifts',
    ],
    upcomingDates: ['2027-01-14', '2027-01-21', '2027-01-28', '2027-02-04', '2027-02-11'],
    modules: [
      {
        id: 'mh-mod-1',
        courseId: 'manual-handling',
        order: 1,
        title: 'UK Legislation, Spine Anatomy & TILE Risk Assessment',
        instructor: 'Claire Whitaker, RGN',
        instructorCredentials: 'Senior Moving & Handling Adviser · 14 yrs NHS Acute Care',
        durationSeconds: 180,
        summary:
          'Understand employer and employee duties under MHOR 1992, LOLER 1998, and PUWER 1998 alongside structured dynamic risk assessment.',
        learningPoints: [
          'Legal duty to avoid hazardous manual handling so far as is reasonably practicable',
          'Checking LOLER 6-monthly thorough examination labels on hoists and slings',
          'Using the TILE framework before initiating any bed-to-chair transfer',
        ],
        scenes: [
          {
            timestampSec: 0,
            heading: 'Statutory Duties Under MHOR 1992',
            caption: 'Employees must follow safe systems of work, use provided equipment properly, and report faults immediately.',
            clinicalCheck: 'Verify current care plan mobility profile before entering the room.',
          },
          {
            timestampSec: 60,
            heading: 'Protecting the Lumbar Spine',
            caption: 'Maintain natural S-curve posture, widen stance to shoulder width, and keep load close to your centre of gravity.',
            clinicalCheck: 'Adjust electric profiling bed to waist height before assisting.',
          },
          {
            timestampSec: 120,
            heading: 'Dynamic TILE Assessment at the Bedside',
            caption: 'Evaluate Task, Individual capability, Load stability, and Environment obstacles such as trailing cables or wet floors.',
            clinicalCheck: 'Ensure brakes are locked on both bed and receiving chair.',
          },
        ],
        quiz: [
          {
            id: 'mh-q1',
            prompt: 'Under LOLER 1998, how frequently must patient lifting hoists and slings undergo a thorough statutory examination?',
            options: [
              'Every 6 months',
              'Every 12 months',
              'Every 24 months',
              'Only when visibly frayed',
            ],
            correctIndex: 0,
            rationale: 'Equipment used for lifting people must receive a LOLER thorough examination at least every 6 months.',
          },
          {
            id: 'mh-q2',
            prompt: 'What does the acronym TILE represent during a bedside manual handling risk assessment?',
            options: [
              'Transfer, Instruction, Lifting, Equipment',
              'Task, Individual, Load, Environment',
              'Timing, Inspection, Leverage, Ergonomics',
              'Team, Injury, Location, Escalation',
            ],
            correctIndex: 1,
            rationale: 'TILE structures ergonomic assessment across Task, Individual, Load, and Environment.',
          },
        ],
      },
      {
        id: 'mh-mod-2',
        courseId: 'manual-handling',
        order: 2,
        title: 'Slide Sheets, Hoists & Safe Sling Application',
        instructor: 'Claire Whitaker, RGN',
        instructorCredentials: 'Senior Moving & Handling Adviser · 14 yrs NHS Acute Care',
        durationSeconds: 210,
        summary:
          'Step-by-step clinical demonstration of friction-reducing slide sheet repositioning, sling sizing checks, and two-carer hoist communication.',
        learningPoints: [
          'Selecting the correct sling size, loop colour configuration, and safe working load (SWL)',
          'Removing slide sheets completely after repositioning to prevent skin shear and falls',
          'Clear verbal countdowns between lead and supporting practitioners',
        ],
        scenes: [
          {
            timestampSec: 0,
            heading: 'Pre-Use Sling & Hoist Safety Checks',
            caption: 'Inspect stitching, loop integrity, legible SWL tags, and emergency lowering mechanism before attaching a sling.',
            clinicalCheck: 'Never use a sling with faded labels or frayed loop seams.',
          },
          {
            timestampSec: 70,
            heading: 'Friction-Free Slide Sheet Insertion',
            caption: 'Log-roll smoothly using natural body weight transfer rather than arm pulling; tuck sheet edges securely.',
            clinicalCheck: 'Always remove slide sheets after moving—never leave beneath the resident.',
          },
          {
            timestampSec: 140,
            heading: 'Coordinated Hoist Transfer & Dignity',
            caption: 'Nominate one lead practitioner to instruct the resident and coordinate the lift, keeping legs clear of chassis.',
            clinicalCheck: 'Keep hoist chassis legs open during seating for maximum base stability.',
          },
        ],
        quiz: [
          {
            id: 'mh-q3',
            prompt: 'Why must tubular or flat slide sheets always be removed immediately after repositioning a resident in bed?',
            options: [
              'To save laundry costs on the ward',
              'They are low-friction and create serious slipping and pressure-injury hazards if left in place',
              'They interfere with profiling bed power cables',
              'They only need to be removed before night shifts',
            ],
            correctIndex: 1,
            rationale: 'Slide sheets have ultra-low friction surfaces; leaving them underneath a person risks uncontrolled sliding and falls.',
          },
        ],
      },
    ],
  },
  {
    id: 'first-aid-bls',
    code: 'ACT-BLS-02',
    title: 'First Aid and Basic Life Support',
    shortTitle: 'First Aid & BLS',
    category: 'Practical & Blended',
    accreditation: 'Resuscitation Council UK & HSE Aligned',
    frameworkRef: 'RCUK Guidelines 2021/25 · CSTF Resuscitation Level 2',
    cpdHours: 6,
    validityMonths: 12,
    feeGbp: 85,
    onlineFeeGbp: 48,
    formats: ['Practical Centre', 'Blended', 'Online Live'],
    imageUrl: '/src/assets/images/course_first_aid_bls_1796901814706.jpg',
    imageAlt: 'UK paramedic trainer demonstrating CPR chest compressions and AED pad placement on an adult resuscitation manikin',
    summary:
      'Essential emergency response training covering DR ABCDE primary survey, high-quality adult and paediatric CPR, AED operation, choking management, anaphylaxis, and severe bleeding control.',
    outcomes: [
      'Execute the Resuscitation Council UK adult Basic Life Support algorithm with confidence',
      'Deliver 30:2 chest compressions at 100–120 bpm (5–6 cm depth) and deploy an AED rapidly',
      'Manage choking, unresponsive breathing casualties, haemorrhage, and sudden medical emergencies',
    ],
    upcomingDates: ['2027-01-15', '2027-01-22', '2027-01-29', '2027-02-05', '2027-02-12'],
    modules: [
      {
        id: 'bls-mod-1',
        courseId: 'first-aid-bls',
        order: 1,
        title: 'Primary Survey (DR ABC) & Adult CPR Sequence',
        instructor: 'Gareth Patel, HCPC Paramedic',
        instructorCredentials: 'Resuscitation Instructor · West Midlands Ambulance Service (Ret.)',
        durationSeconds: 195,
        summary:
          'Rapid recognition of cardiac arrest, summoning 999 / clinical crash teams, and performing uninterrupted high-quality chest compressions.',
        learningPoints: [
          'Checking scene safety, responsiveness, and normal breathing for no more than 10 seconds',
          'Recognising agonal gasping as a sign of cardiac arrest rather than normal breathing',
          'Delivering compressions at 5–6 cm depth, rate 100–120/min, allowing full chest recoil',
        ],
        scenes: [
          {
            timestampSec: 0,
            heading: 'Danger, Response & Airway Opening',
            caption: 'Check for immediate hazards, shake shoulders gently, and open the airway using head-tilt chin-lift.',
            clinicalCheck: 'Look, listen, and feel for normal breathing for up to 10 seconds.',
          },
          {
            timestampSec: 65,
            heading: 'Call 999 & Request an AED Immediately',
            caption: 'Put your phone on speaker to keep hands free; assign a named colleague to fetch the nearest defibrillator.',
            clinicalCheck: 'Agonal gasps are NOT normal breathing — start CPR immediately.',
          },
          {
            timestampSec: 130,
            heading: 'High-Quality 30:2 Chest Compressions',
            caption: 'Place heel of hand in the centre of the chest, interlock fingers, push 5–6 cm deep at 100–120 compressions per minute.',
            clinicalCheck: 'Swap rescuers every 2 minutes where possible to prevent fatigue.',
          },
        ],
        quiz: [
          {
            id: 'bls-q1',
            prompt: 'According to Resuscitation Council UK guidelines, what are the target depth and rate for adult chest compressions?',
            options: [
              '3–4 cm depth at 80–100 compressions per minute',
              '5–6 cm depth at 100–120 compressions per minute',
              '7–8 cm depth at 120–140 compressions per minute',
              '4–5 cm depth at 60–80 compressions per minute',
            ],
            correctIndex: 1,
            rationale: 'RCUK specifies 5–6 cm compression depth at 100–120 per minute with full chest wall recoil.',
          },
          {
            id: 'bls-q2',
            prompt: 'An unresponsive resident exhibits occasional noisy gasps (agonal breathing). What is your immediate action?',
            options: [
              'Place them in the recovery position and monitor',
              'Wait 60 seconds to see if breathing stabilises',
              'Treat as cardiac arrest, call 999, request an AED, and start CPR immediately',
              'Administer oral glucose gel',
            ],
            correctIndex: 2,
            rationale: 'Agonal gasps occur in up to 40% of cardiac arrests and indicate the immediate need for CPR.',
          },
        ],
      },
      {
        id: 'bls-mod-2',
        courseId: 'first-aid-bls',
        order: 2,
        title: 'AED Deployment, Choking & Recovery Position',
        instructor: 'Gareth Patel, HCPC Paramedic',
        instructorCredentials: 'Resuscitation Instructor · West Midlands Ambulance Service (Ret.)',
        durationSeconds: 180,
        summary:
          'Safe automated external defibrillator pad placement, clearing stand-clear checks, and step-by-step adult choking escalation.',
        learningPoints: [
          'Bare, dry chest preparation and anterolateral pad placement (avoiding medication patches)',
          'Delivering up to 5 sharp back blows followed by up to 5 abdominal thrusts for severe choking',
          'Monitoring airway patency continuously when a casualty is placed in the recovery position',
        ],
        scenes: [
          {
            timestampSec: 0,
            heading: 'Power On & Follow AED Prompts',
            caption: 'Attach pads while compressions continue; ensure nobody touches the patient during rhythm analysis or shock delivery.',
            clinicalCheck: 'Resume compressions immediately after shock without pausing to check a pulse.',
          },
          {
            timestampSec: 60,
            heading: 'Managing Severe Adult Choking',
            caption: 'When coughing becomes ineffective, give up to 5 firm back blows between shoulder blades, alternating with 5 abdominal thrusts.',
            clinicalCheck: 'If the person loses consciousness, lower safely to the floor and begin CPR.',
          },
          {
            timestampSec: 120,
            heading: 'Recovery Position & Clinical Handover',
            caption: 'For unresponsive casualties who are breathing normally, protect the airway in the lateral recovery position and reassess every minute.',
            clinicalCheck: 'Prepare SBAR handover notes including arrest/collapse time and medications.',
          },
        ],
        quiz: [
          {
            id: 'bls-q3',
            prompt: 'Immediately after an AED delivers a shock to a casualty in cardiac arrest, what should the rescuer do?',
            options: [
              'Check for a carotid pulse for 30 seconds',
              'Remove the defibrillator pads',
              'Immediately resume CPR starting with 30 chest compressions',
              'Place the casualty into the recovery position',
            ],
            correctIndex: 2,
            rationale: 'Resume chest compressions immediately after shock delivery to restore coronary and cerebral perfusion.',
          },
        ],
      },
    ],
  },
  {
    id: 'infection-control',
    code: 'ACT-IPC-03',
    title: 'Infection Control',
    shortTitle: 'Infection Control',
    category: 'Online & Practical',
    accreditation: 'UKHSA & CSTF Level 2 IPC Aligned',
    frameworkRef: 'Health & Social Care Act 2008 Code of Practice',
    cpdHours: 3,
    validityMonths: 12,
    feeGbp: 55,
    onlineFeeGbp: 34,
    formats: ['Online Live', 'Blended', 'Practical Centre'],
    imageUrl: '/src/assets/images/course_infection_control_1796901815762.jpg',
    imageAlt: 'UK nurse practitioner demonstrating aseptic hand hygiene and PPE gloving at a stainless steel clinical sink',
    summary:
      'Comprehensive Infection Prevention and Control covering the chain of infection, WHO 5 Moments of hand hygiene, correct PPE donning and doffing sequence, sharps safety, and UK clinical waste streams.',
    outcomes: [
      'Break the chain of infection across residential, domiciliary, and acute care settings',
      'Perform Ayliffe 7-step hand hygiene and distinguish when soap and water is mandatory over alcohol gel',
      'Execute contamination-free PPE donning/doffing and colour-coded UK clinical waste segregation',
    ],
    upcomingDates: ['2027-01-16', '2027-01-23', '2027-01-30', '2027-02-06', '2027-02-13'],
    modules: [
      {
        id: 'ipc-mod-1',
        courseId: 'infection-control',
        order: 1,
        title: 'Chain of Infection & WHO 5 Moments of Hand Hygiene',
        instructor: 'Dr. Priya Nair, RN',
        instructorCredentials: 'Lead Infection Prevention Nurse · UKHSA Advisory Panel',
        durationSeconds: 165,
        summary:
          'Master standard infection control precautions (SICPs), bare-below-the-elbows dress standards, and when soap and water outperforms alcohol rub.',
        learningPoints: [
          'Bare below the elbows policy: no wristwatches, stoned rings, or false nails in clinical care',
          'WHO 5 Moments: before touching patient, before aseptic procedure, after body fluid exposure, after patient contact, after surroundings',
          'Mandatory soap and water washing for Clostridioides difficile (C. diff) and Norovirus outbreaks',
        ],
        scenes: [
          {
            timestampSec: 0,
            heading: 'Breaking the Six Links of Infection',
            caption: 'Standard precautions target transmission routes between infectious agents and susceptible healthcare residents.',
            clinicalCheck: 'Cover cuts with waterproof dressings prior to clinical shifts.',
          },
          {
            timestampSec: 55,
            heading: 'Ayliffe Technique & Alcohol Rub Limitations',
            caption: 'Alcohol hand rub is ineffective against non-enveloped viruses (Norovirus) and bacterial spores (C. difficile).',
            clinicalCheck: 'Wash with liquid soap and warm running water for 20+ seconds whenever hands are visibly soiled.',
          },
          {
            timestampSec: 110,
            heading: 'PPE Donning & Doffing Sequence',
            caption: 'Don: Apron → Mask → Eye Protection → Gloves. Doff: Gloves → Apron → Hand Hygiene → Eye Protection → Mask → Hand Hygiene.',
            clinicalCheck: 'Remove gloves first without touching skin with the contaminated outer surface.',
          },
        ],
        quiz: [
          {
            id: 'ipc-q1',
            prompt: 'When caring for a resident with suspected Norovirus or C. difficile diarrhoea, which hand hygiene method is required?',
            options: [
              'Alcohol-based hand rub for 15 seconds',
              'Liquid soap and running water, followed by thorough drying with paper towels',
              'Double-gloving without hand washing',
              'Antibacterial surface wipes',
            ],
            correctIndex: 1,
            rationale: 'Alcohol hand gels do not destroy C. difficile spores or Norovirus; mechanical washing with soap and water is mandatory.',
          },
          {
            id: 'ipc-q2',
            prompt: 'Which item of PPE should normally be removed FIRST during doffing to minimise self-contamination?',
            options: [
              'Fluid-resistant surgical mask',
              'Disposable apron',
              'Disposable gloves',
              'Eye protection visor',
            ],
            correctIndex: 2,
            rationale: 'Gloves are typically the most heavily contaminated item and are removed first, followed by apron and hand hygiene.',
          },
        ],
      },
      {
        id: 'ipc-mod-2',
        courseId: 'infection-control',
        order: 2,
        title: 'UK Clinical Waste Segregation & Outbreak Reporting',
        instructor: 'Dr. Priya Nair, RN',
        instructorCredentials: 'Lead Infection Prevention Nurse · UKHSA Advisory Panel',
        durationSeconds: 150,
        summary:
          'Safe disposal of infectious waste (orange), offensive waste (tiger stripe), and sharps containers alongside RIDDOR/UKHSA escalation.',
        learningPoints: [
          'Distinguishing orange infectious clinical bags from yellow/black tiger-stripe offensive waste',
          'Never re-sheathing used needles and locking sharps bins at the three-quarter fill line',
          'Isolating symptomatic residents and notifying local Health Protection Teams promptly',
        ],
        scenes: [
          {
            timestampSec: 0,
            heading: 'HTM 07-01 UK Waste Colour Streams',
            caption: 'Segregate waste accurately at the point of generation to protect waste handlers and maintain CQC compliance.',
            clinicalCheck: 'Orange = Infectious clinical waste; Tiger stripe = Non-infectious offensive hygiene waste.',
          },
          {
            timestampSec: 75,
            heading: 'Sharps Injury Prevention & First Aid',
            caption: 'Assemble sharps containers securely, sign and date the label, and engage temporary closure between uses.',
            clinicalCheck: 'After a sharps injury, encourage bleeding gently under running water—never scrub or suck the wound.',
          },
        ],
        quiz: [
          {
            id: 'ipc-q3',
            prompt: 'At what capacity must a UK clinical sharps bin be permanently locked and replaced?',
            options: [
              'When completely full to the lid',
              'When filled to the marked three-quarter (75%) fill line',
              'At the end of every shift regardless of level',
              'When half full',
            ],
            correctIndex: 1,
            rationale: 'Overfilling past the 75% fill line causes needlestick injuries during disposal.',
          },
        ],
      },
    ],
  },
  {
    id: 'safeguarding',
    code: 'ACT-SGA-04',
    title: 'Safeguarding',
    shortTitle: 'Safeguarding',
    category: 'Online & Practical',
    accreditation: 'Care Act 2014 & Intercollegiate Level 2/3',
    frameworkRef: 'Care Act 2014 · Mental Capacity Act 2005 · Working Together',
    cpdHours: 3.5,
    validityMonths: 12,
    feeGbp: 60,
    onlineFeeGbp: 36,
    formats: ['Online Live', 'Blended', 'Practical Centre'],
    imageUrl: '/src/assets/images/course_safeguarding_1796901829290.jpg',
    imageAlt: 'UK care safeguarding lead facilitating a small-group case review discussion with healthcare staff in a sunlit office',
    summary:
      'Statutory Safeguarding Adults and Children training covering the ten categories of abuse under the Care Act 2014, Making Safeguarding Personal, Mental Capacity Act principles, and UK multi-agency reporting.',
    outcomes: [
      'Identify indicators across all 10 statutory categories of adult abuse, neglect, and modern slavery',
      'Respond safely to disclosures without leading questions or promising absolute confidentiality',
      'Escalate concerns via Local Authority Safeguarding Boards, CQC notifications, and whistleblowing pathways',
    ],
    upcomingDates: ['2027-01-18', '2027-01-25', '2027-02-01', '2027-02-08', '2027-02-15'],
    modules: [
      {
        id: 'sg-mod-1',
        courseId: 'safeguarding',
        order: 1,
        title: 'The Care Act 2014, Six Principles & Recognising Abuse',
        instructor: 'Nadia Mensah, MSW',
        instructorCredentials: 'Independent Safeguarding Lead · Local Authority SAB Trainer',
        durationSeconds: 180,
        summary:
          'Recognise subtle physical, financial, organisational, and self-neglect indicators while applying Making Safeguarding Personal.',
        learningPoints: [
          'The Six Statutory Principles: Empowerment, Prevention, Proportionality, Protection, Partnership, Accountability',
          'Recognising institutional/organisational neglect and coercive financial control',
          'Applying Section 42 enquiry thresholds for adults with care and support needs',
        ],
        scenes: [
          {
            timestampSec: 0,
            heading: 'Who Does Section 42 Protect?',
            caption: 'An adult who has care and support needs, is experiencing or at risk of abuse/neglect, and is unable to protect themselves.',
            clinicalCheck: 'Always put the person’s wishes and desired outcomes at the centre of enquiries.',
          },
          {
            timestampSec: 60,
            heading: 'Recognising Subtle & Organisational Abuse',
            caption: 'Look beyond visible bruising: unexplained bank withdrawals, rigid institutional routines, or chronic dehydration are critical red flags.',
            clinicalCheck: 'Document objective, factual observations rather than personal opinions.',
          },
          {
            timestampSec: 120,
            heading: 'Responding to a Disclosure Safely',
            caption: 'Listen calmly, reassure the person, avoid investigative questioning, and explain clearly that you must share concerns to keep them safe.',
            clinicalCheck: 'Never promise to keep a safeguarding disclosure secret.',
          },
        ],
        quiz: [
          {
            id: 'sg-q1',
            prompt: 'A resident discloses financial abuse by a relative and asks you to "promise not to tell anyone". How must you respond?',
            options: [
              'Agree to keep it confidential to respect their autonomy',
              'Confront the relative directly during visiting hours',
              'Explain gently that you cannot promise secrecy because you have a duty to keep them safe, and report immediately to the Safeguarding Lead',
              'Wait until the next annual care review to raise it',
            ],
            correctIndex: 2,
            rationale: 'Practitioners must never promise absolute confidentiality when a safeguarding risk is disclosed; concerns must be escalated promptly.',
          },
          {
            id: 'sg-q2',
            prompt: 'Which of the following is one of the Six Statutory Safeguarding Principles in the Care Act 2014?',
            options: [
              'Proportionality',
              'Secrecy',
              'Punishment',
              'Standardisation',
            ],
            correctIndex: 0,
            rationale: 'The six Care Act principles are Empowerment, Prevention, Proportionality, Protection, Partnership, and Accountability.',
          },
        ],
      },
      {
        id: 'sg-mod-2',
        courseId: 'safeguarding',
        order: 2,
        title: 'Mental Capacity Act 2005 & Whistleblowing Escalation',
        instructor: 'Nadia Mensah, MSW',
        instructorCredentials: 'Independent Safeguarding Lead · Local Authority SAB Trainer',
        durationSeconds: 165,
        summary:
          'Balance safeguarding protection with the five statutory MCA 2005 principles and understand protected disclosures under UK whistleblowing law.',
        learningPoints: [
          'Presuming capacity unless proven otherwise via a decision-specific two-stage test',
          'Understanding that an unwise decision alone does not prove lack of capacity',
          'Escalating directly to the Local Authority MASH or CQC if internal leadership fails to act',
        ],
        scenes: [
          {
            timestampSec: 0,
            heading: 'Five Principles of the Mental Capacity Act 2005',
            caption: 'Every adult has the right to make decisions and must be assumed to have capacity unless assessed otherwise for that specific decision.',
            clinicalCheck: 'Best-interest decisions must always choose the least restrictive option.',
          },
          {
            timestampSec: 80,
            heading: 'Whistleblowing & External Reporting',
            caption: 'If an internal safeguarding report is ignored or implicates management, escalate to the Local Authority Safeguarding Team or the CQC.',
            clinicalCheck: 'Good-faith disclosures are protected under the Public Interest Disclosure Act 1998.',
          },
        ],
        quiz: [
          {
            id: 'sg-q3',
            prompt: 'Under the Mental Capacity Act 2005, does making an unwise care decision automatically mean an adult lacks mental capacity?',
            options: [
              'Yes, unwise decisions require immediate DoLS authorisation',
              'No, adults with capacity have the right to make decisions others may view as unwise',
              'Only if a family member disagrees with the choice',
              'Yes, if the person lives in a care home',
            ],
            correctIndex: 1,
            rationale: 'Principle 3 of the MCA 2005 states a person is not to be treated as unable to make a decision merely because they make an unwise decision.',
          },
        ],
      },
    ],
  },
  {
    id: 'medication-administration',
    code: 'ACT-MED-05',
    title: 'Awareness in Medication Administration',
    shortTitle: 'Medication Awareness',
    category: 'Online & Practical',
    accreditation: 'NICE SC1 / NG67 & CQC Regulation 12 Aligned',
    frameworkRef: 'NICE Guidelines SC1 · Human Medicines Regulations 2012',
    cpdHours: 4,
    validityMonths: 12,
    feeGbp: 70,
    onlineFeeGbp: 40,
    formats: ['Online Live', 'Blended', 'Practical Centre'],
    imageUrl: '/src/assets/images/course_medication_awareness_1796901817070.jpg',
    imageAlt: 'UK healthcare professional checking a pharmaceutical blister pack against a Medication Administration Record (MAR) chart',
    summary:
      'CQC Regulation 12 compliant medication awareness covering the 7 Rights of Administration, accurate MAR chart auditing, PRN protocols, covert administration governance, and controlled drug storage.',
    outcomes: [
      'Apply the 7 Rights of Medication Administration consistently across every medication round',
      'Complete, audit, and code Medication Administration Record (MAR) charts accurately without omissions',
      'Follow NICE SC1 protocols for PRN (when required) doses, refusals, controlled drugs, and error reporting',
    ],
    upcomingDates: ['2027-01-19', '2027-01-26', '2027-02-02', '2027-02-09', '2027-02-16'],
    modules: [
      {
        id: 'med-mod-1',
        courseId: 'medication-administration',
        order: 1,
        title: 'The 7 Rights, MAR Charts & Safe Storage Standards',
        instructor: 'Simon Hargreaves, MPharm',
        instructorCredentials: 'Clinical Care Home Pharmacist · GPhC Registered',
        durationSeconds: 195,
        summary:
          'Prevent medication errors through rigorous checking rituals, legible MAR charting, and controlled temperature storage.',
        learningPoints: [
          'The 7 Rights: Right Person, Right Medicine, Right Dose, Right Route, Right Time, Right Consent, Right Documentation',
          'Never pre-pop or pre-sign medication before witnessing the resident swallow the dose',
          'Daily fridge temperature logs (2°C–8°C) and two-signature Controlled Drug (CD) register entries',
        ],
        scenes: [
          {
            timestampSec: 0,
            heading: 'Executing the 7 Rights Without Distraction',
            caption: 'Verify resident identity using photo ID on the MAR chart and cross-check the dispensing label against every entry.',
            clinicalCheck: 'Check allergy status box prominently before preparing any dose.',
          },
          {
            timestampSec: 65,
            heading: 'Accurate MAR Chart Documentation',
            caption: 'Initial the MAR chart ONLY after the resident has taken the medication; record refusal codes accurately and explain why on the reverse.',
            clinicalCheck: 'Blank spaces on a MAR chart are treated as potential missed doses in CQC audits.',
          },
          {
            timestampSec: 130,
            heading: 'Controlled Drugs & Cold Chain Storage',
            caption: 'Store Schedule 2 Controlled Drugs in a compliant CD cupboard bolted to a solid wall, recording running balances with a witness.',
            clinicalCheck: 'Check minimum/maximum fridge readings daily (2°C to 8°C) and reset thermometer.',
          },
        ],
        quiz: [
          {
            id: 'med-q1',
            prompt: 'At what exact moment should a care practitioner sign the Medication Administration Record (MAR) chart?',
            options: [
              'Before starting the medication round to save time',
              'While popping tablets out of the blister pack',
              'Immediately after witnessing the resident take the medication',
              'At the end of the shift during handover',
            ],
            correctIndex: 2,
            rationale: 'Signing only after witnessing administration prevents false records if a dose is dropped or refused.',
          },
          {
            id: 'med-q2',
            prompt: 'What is the required safe temperature range for a UK care home medicines refrigerator?',
            options: [
              '0°C to 4°C',
              '2°C to 8°C',
              '5°C to 12°C',
              '10°C to 15°C',
            ],
            correctIndex: 1,
            rationale: 'Refrigerated medicines such as insulin and certain eye drops must be kept strictly between 2°C and 8°C.',
          },
        ],
      },
      {
        id: 'med-mod-2',
        courseId: 'medication-administration',
        order: 2,
        title: 'PRN Protocols, Covert Administration & Error Escalation',
        instructor: 'Simon Hargreaves, MPharm',
        instructorCredentials: 'Clinical Care Home Pharmacist · GPhC Registered',
        durationSeconds: 165,
        summary:
          'Manage "when required" medicines safely, follow strict legal rules on covert administration, and practice Duty of Candour after incidents.',
        learningPoints: [
          'Checking individual PRN protocols for maximum 24-hour dose and minimum interval between doses',
          'Never crushing or hiding tablets in food without a documented MCA best-interest decision and pharmacist approval',
          'Immediate clinical safety check (111 / GP / 999) and transparent incident logging when an error occurs',
        ],
        scenes: [
          {
            timestampSec: 0,
            heading: 'PRN ("When Required") Governance',
            caption: 'Before giving a PRN analgesic or laxative, verify the exact time of the previous dose and document the clinical outcome afterwards.',
            clinicalCheck: 'Maintain at least 4 hours between paracetamol doses (max 4g / 24h unless weight-adjusted).',
          },
          {
            timestampSec: 80,
            heading: 'Covert Administration & Duty of Candour',
            caption: 'Covert medication is only lawful for adults lacking capacity after a multidisciplinary best-interest meeting and pharmacy stability check.',
            clinicalCheck: 'Report any medication error immediately — open reporting protects patients.',
          },
        ],
        quiz: [
          {
            id: 'med-q3',
            prompt: 'When is it lawful to crush a resident’s tablet and conceal it in yoghurt without telling them?',
            options: [
              'Whenever the resident refuses to take important medication',
              'When a family member verbally requests it',
              'Only if the resident lacks capacity for that decision AND a formal MCA best-interest decision plus prescriber and pharmacist approval are documented',
              'When a senior carer signs the daily log',
            ],
            correctIndex: 2,
            rationale: 'Under NICE SC1 and the MCA 2005, covert administration requires a capacity assessment, best-interest meeting, and pharmacist confirmation that crushing is safe.',
          },
        ],
      },
    ],
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'Before moving to Albion Care Training, our CQC training matrix sat at 74% because agency nurses struggled to attend full-day off-site sessions. Combining their Edgbaston practical days for Manual Handling and BLS with evening online modules lifted us to 99.1% compliance within six weeks.',
    name: 'Hannah Gallagher, RMN',
    role: 'Registered Care Home Manager',
    organisation: 'Oakfield Residential & Nursing Care, Solihull',
  },
  {
    quote:
      'Every clinical trainer comes from active NHS or ambulance backgrounds. Our domiciliary staff found the Medication Administration MAR chart workshops immediately practical, cutting recording omissions across 420 weekly care visits by 86% in the first quarter.',
    name: 'Dr. Tariq Mahmood',
    role: 'Clinical Governance Lead',
    organisation: 'Meridian Homecare Group, Greater Manchester',
  },
];

export function getCourseById(courseId: string): CourseDefinition {
  return COURSES.find((c) => c.id === courseId) || COURSES[0];
}
