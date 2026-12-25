import { ExamModeId } from '../types';

export interface ExamMcq {
  id: string;
  examModes: ExamModeId[];
  subject: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const EXAM_MCQ_BANK: ExamMcq[] = [
  {
    id: 'mcq-def-1',
    examModes: ['cds', 'afcat', 'nda'],
    subject: 'Defence GK',
    question: 'Which Indian Navy operation on December 4, 1971 is commemorated annually as Indian Navy Day?',
    options: ['Operation Cactus', 'Operation Trident', 'Operation Talwar', 'Operation Vijay'],
    correctIndex: 1,
    explanation:
      'Operation Trident (Dec 4, 1971) was the daring missile boat strike on Karachi harbour using Osa-class boats (INS Nipat, Nirghat, Veer).',
  },
  {
    id: 'mcq-def-2',
    examModes: ['cds', 'afcat', 'nda'],
    subject: 'Tri-Service Ranks',
    question: 'Which Indian Air Force rank is equivalent to a "Brigadier" in the Indian Army?',
    options: ['Group Captain', 'Air Vice Marshal', 'Air Commodore', 'Wing Commander'],
    correctIndex: 2,
    explanation:
      'Brigadier (Army) = Commodore (Navy) = Air Commodore (IAF). Group Captain equals Colonel.',
  },
  {
    id: 'mcq-def-3',
    examModes: ['cds', 'afcat', 'nda'],
    subject: 'Defence Hardware',
    question: 'Which indigenous helicopter is the world\'s only dedicated attack helicopter capable of operating at Siachen altitudes with full weapon load?',
    options: ['HAL Dhruv', 'HAL Rudra', 'HAL LCH Prachand', 'HAL LUH'],
    correctIndex: 2,
    explanation:
      'HAL Light Combat Helicopter (LCH) Prachand has a service ceiling of 6,500 m (21,300 ft) specifically designed for high-altitude warfare.',
  },
  {
    id: 'mcq-def-4',
    examModes: ['cds', 'afcat', 'nda'],
    subject: 'Military Commands',
    question: 'Where is the Headquarters of the Indian Air Force\'s Maintenance Command located?',
    options: ['Bengaluru', 'Nagpur', 'Prayagraj', 'Gandhinagar'],
    correctIndex: 1,
    explanation:
      'IAF Maintenance Command HQ is in Nagpur (Maharashtra), while Training Command HQ is in Bengaluru.',
  },
  {
    id: 'mcq-def-5',
    examModes: ['cds', 'afcat', 'nda'],
    subject: 'Past Battles & Medals',
    question: 'Who was the FIRST recipient of India\'s highest wartime gallantry award, the Param Vir Chakra?',
    options: ['Major Shaitan Singh', 'Major Somnath Sharma', 'CQMH Abdul Hamid', '2/Lt Arun Khetarpal'],
    correctIndex: 1,
    explanation:
      'Major Somnath Sharma (4 Kumaon) was posthumously awarded India\'s first PVC for the Battle of Badgam (November 3, 1947).',
  },
  {
    id: 'mcq-def-6',
    examModes: ['cds', 'afcat', 'capf', 'ssc'],
    subject: 'Joint Exercises',
    question: 'Exercises "Garuda", "Varuna", and "Shakti" are bilateral military exercises between India and which country?',
    options: ['Japan', 'United Kingdom', 'France', 'Russia'],
    correctIndex: 2,
    explanation:
      'India–France bilateral exercises: Garuda (IAF), Varuna (Navy), and Shakti (Army).',
  },
  {
    id: 'mcq-capf-1',
    examModes: ['capf', 'cds', 'ssc'],
    subject: 'Internal Security · CAPF',
    question: 'Which Central Armed Police Force guards the Indo-Nepal and Indo-Bhutan borders?',
    options: ['ITBP', 'BSF', 'Sashastra Seema Bal (SSB)', 'CRPF'],
    correctIndex: 2,
    explanation:
      'SSB guards the open Indo-Nepal and Indo-Bhutan borders; ITBP guards the Indo-China LAC; BSF guards Indo-Pak and Indo-Bangladesh borders.',
  },
  {
    id: 'mcq-upsc-1',
    examModes: ['upsc', 'capf', 'cds'],
    subject: 'Polity (GS-II)',
    question: 'Which Constitutional Amendment replaced the term "Internal Disturbance" with "Armed Rebellion" as a ground for National Emergency under Article 352?',
    options: ['42nd Amendment, 1976', '44th Amendment, 1978', '52nd Amendment, 1985', '86th Amendment, 2002'],
    correctIndex: 1,
    explanation:
      'The 44th Constitutional Amendment Act (1978) introduced safeguards against misuse of Emergency powers, replacing "internal disturbance" with "armed rebellion".',
  },
  {
    id: 'mcq-upsc-2',
    examModes: ['upsc', 'capf', 'cds', 'ssc'],
    subject: 'Polity & Judiciary',
    question: 'In which landmark judgment did the Supreme Court declare the Right to Privacy a Fundamental Right under Article 21?',
    options: ['Maneka Gandhi v. Union of India', 'S.R. Bommai v. Union of India', 'K.S. Puttaswamy v. Union of India', 'Minerva Mills v. Union of India'],
    correctIndex: 2,
    explanation:
      'A 9-judge bench in Justice K.S. Puttaswamy v. Union of India (2017) unanimously held Privacy as an intrinsic part of Article 21.',
  },
  {
    id: 'mcq-ssc-1',
    examModes: ['ssc', 'afcat', 'cds'],
    subject: 'Static GK · Geography',
    question: 'Keibul Lamjao, the world\'s only floating National Park, is located on which lake?',
    options: ['Chilika Lake', 'Wular Lake', 'Loktak Lake', 'Pulicat Lake'],
    correctIndex: 2,
    explanation:
      'Keibul Lamjao National Park floats on phumdis in Loktak Lake, Manipur, and is the natural habitat of the endangered Sangai deer.',
  },
  {
    id: 'mcq-ssc-2',
    examModes: ['ssc', 'upsc', 'capf'],
    subject: 'Polity · Static GK',
    question: 'Fundamental Duties (Article 51A) were added to the Indian Constitution on the recommendation of which committee?',
    options: ['Sarkaria Commission', 'Swaran Singh Committee', 'Balwant Rai Mehta Committee', 'Verma Committee'],
    correctIndex: 1,
    explanation:
      'Added via the 42nd Amendment (1976) on the recommendation of the Swaran Singh Committee (originally 10 duties; 11th added by 86th Amendment, 2002).',
  },
  {
    id: 'mcq-bank-1',
    examModes: ['banking', 'upsc', 'ssc'],
    subject: 'RBI & Economy',
    question: 'Which liquidity absorption facility introduced by the RBI in 2022 allows banks to park excess funds with RBI WITHOUT requiring government securities as collateral?',
    options: ['Marginal Standing Facility (MSF)', 'Standing Deposit Facility (SDF)', 'Open Market Operation (OMO)', 'Cash Reserve Ratio (CRR)'],
    correctIndex: 1,
    explanation:
      'SDF (Standing Deposit Facility) acts as the floor of the LAF corridor and absorbs liquidity without collateral.',
  },
  {
    id: 'mcq-place-1',
    examModes: ['placement'],
    subject: 'DSA & Complexity',
    question: 'What is the worst-case time complexity of searching for an element in a balanced Binary Search Tree (like AVL / Red-Black Tree) with N nodes?',
    options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
    correctIndex: 1,
    explanation:
      'A self-balancing BST guarantees height O(log N), ensuring O(log N) worst-case lookup, insertion, and deletion.',
  },
  {
    id: 'mcq-place-2',
    examModes: ['placement'],
    subject: 'Core CS · OS',
    question: 'Which of the following is NOT one of the four Coffman necessary conditions for a deadlock?',
    options: ['Mutual Exclusion', 'Hold and Wait', 'Preemption Allowed', 'Circular Wait'],
    correctIndex: 2,
    explanation:
      'The four deadlock conditions are Mutual Exclusion, Hold and Wait, NO Preemption, and Circular Wait.',
  },
];
