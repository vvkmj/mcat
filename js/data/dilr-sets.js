window.DILR_SETS = [
  {
    id: 'dilr-set-1',
    title: 'Quarterly Revenue Missing-Data Grid',
    category: 'Data Interpretation',
    tags: ['Tables', 'Missing Data', 'Percentage & Ratio'],
    estimatedMinutes: 8,
    prompt: 'Four boutique technology firms — Alpha, Beta, Gamma, and Delta — recorded their revenues (in ₹ crore) across three quarters (Q1, Q2, and Q3) of 2026. Some values in the summary table are missing (marked "—"). Use the table and the additional information below to answer the questions.',
    table: {
      headers: ['Firm', 'Q1 (₹ Cr)', 'Q2 (₹ Cr)', 'Q3 (₹ Cr)'],
      rows: [
        ['Alpha', '40', '—', '60'],
        ['Beta', '—', '50', '75'],
        ['Gamma', '60', '—', '—'],
        ['Delta', '—', '45', '55']
      ]
    },
    clues: [
      'Alpha\'s total revenue across the three quarters was ₹150 crore.',
      'Total Q1 revenue across all four firms was ₹200 crore, and Beta\'s Q1 revenue was 25% less than Gamma\'s Q1 revenue.',
      'Total Q2 revenue across all four firms was ₹205 crore.',
      'Across the three quarters, Gamma\'s average quarterly revenue was ₹70 crore.'
    ],
    approachGuide: {
      extractFirst: 'Scan the table row-by-row and column-by-column to find single-unknown equations. Alpha\'s row has only Q2 missing, and Gamma\'s Q1 is given so Beta\'s Q1 unlocks immediately.',
      tableLayout: 'Copy the 4×3 grid onto rough paper and add a "Total" column on the right and a "Total" row at the bottom. Fill derived numbers in circles or brackets so you never confuse given vs derived figures.',
      decisiveClues: 'Clue 2 (Beta Q1 = 0.75 × Gamma Q1 = 45) unlocks Delta Q1 via the Q1 column total (200). Clue 1 unlocks Alpha Q2 (50), which then unlocks Gamma Q2 via the Q2 column total (205).',
      avoidCalculations: 'Do not convert every firm\'s Q1-to-Q3 change to exact decimals if visual comparison works: Delta has 0% growth, Alpha and Gamma are clearly 50% (40→60 and 60→90), while Beta jumps from 45 to 75 (>50%).',
      leaveCriterion: 'If a missing-data table gives no column/row totals and requires 4+ coupled variables, skip it in the first scan. This set takes under 2 minutes to fill completely, making it a strong "Attempt" set.'
    },
    decisiveNote: 'Completed grid — Alpha: (40, 50, 60 | 150); Beta: (45, 50, 75 | 170); Gamma: (60, 60, 90 | 210); Delta: (55, 45, 55 | 155). Column totals: Q1 = 200, Q2 = 205, Q3 = 280.',
    questions: [
      {
        id: 'dilr-1-q1',
        section: 'DILR',
        topicId: 'dilr-tables',
        setId: 'dilr-set-1',
        type: 'tita',
        difficulty: 'easy',
        stem: 'What was Delta\'s revenue in Q1 (in ₹ crore)?',
        correctAnswer: '55',
        answerFormat: 'Enter an integer (e.g. 55)',
        answerText: '55',
        solution: 'Beta Q1 = 75% of Gamma Q1 = 0.75 × 60 = 45. Since total Q1 revenue is 200, Delta Q1 = 200 - (40 + 45 + 60) = 200 - 145 = 55.',
        fastMethod: '60 × 3/4 = 45 for Beta, then subtract 40 + 45 + 60 = 145 from 200.',
        temptingTrap: 'Taking 25% of Beta instead of 25% less than Gamma (60 - 15 = 45).'
      },
      {
        id: 'dilr-1-q2',
        section: 'DILR',
        topicId: 'dilr-tables',
        setId: 'dilr-set-1',
        type: 'mcq',
        difficulty: 'moderate',
        stem: 'Which firm recorded the highest percentage growth in revenue from Q1 to Q3?',
        options: ['Alpha', 'Beta', 'Gamma', 'Delta'],
        correctIndex: 1,
        answerText: 'Beta',
        solution: 'Alpha: (60-40)/40 = 50%. Beta: (75-45)/45 = 30/45 = 66.67%. Gamma: (90-60)/60 = 50%. Delta: (55-55)/55 = 0%. Thus Beta is highest.',
        fastMethod: 'Notice Alpha and Gamma both grew by exactly 1.5× (50%), whereas Beta grew from 45 to 75 (more than 1.5×, since 45 × 1.5 = 67.5 < 75).',
        temptingTrap: 'Picking Gamma because its absolute jump (30 Cr) equals Beta\'s absolute jump (30 Cr), ignoring the smaller base for Beta (45 vs 60).'
      },
      {
        id: 'dilr-1-q3',
        section: 'DILR',
        topicId: 'dilr-tables',
        setId: 'dilr-set-1',
        type: 'mcq',
        difficulty: 'easy',
        stem: 'What is the ratio of total Q2 revenue to total Q3 revenue across all four firms?',
        options: ['40 : 53', '41 : 56', '41 : 58', '43 : 56'],
        correctIndex: 1,
        answerText: '41 : 56',
        solution: 'Total Q2 = 205 (given). Gamma total = 3 × 70 = 210. Gamma Q2 = 205 - (50 + 50 + 45) = 60, so Gamma Q3 = 210 - (60 + 60) = 90. Total Q3 = 60 + 75 + 90 + 55 = 280. Ratio = 205 : 280 = 41 : 56.',
        fastMethod: 'Divide both 205 and 280 by 5 immediately: 41 : 56 (41 is prime, so no further simplification).',
        temptingTrap: 'Miscomputing Gamma Q3 by using 70 instead of 3 × 70 = 210 for Gamma\'s total.'
      },
      {
        id: 'dilr-1-q4',
        section: 'DILR',
        topicId: 'dilr-tables',
        setId: 'dilr-set-1',
        type: 'mcq',
        difficulty: 'moderate',
        stem: 'By what percentage did Gamma\'s total 3-quarter revenue exceed Alpha\'s total 3-quarter revenue?',
        options: ['28.6%', '33.3%', '40%', '45%'],
        correctIndex: 2,
        answerText: '40%',
        solution: 'Gamma total = 210, Alpha total = 150. Percentage excess = (210 - 150) / 150 × 100 = 60 / 150 × 100 = 40%.',
        fastMethod: '210 / 150 = 7/5 = 1.40 → 40% higher.',
        temptingTrap: 'Option A (28.6%) divides 60 by 210 instead of the base Alpha (150).'
      },
      {
        id: 'dilr-1-q5',
        section: 'DILR',
        topicId: 'dilr-tables',
        setId: 'dilr-set-1',
        type: 'tita',
        difficulty: 'moderate',
        stem: 'If Beta aims for a 20% increase in its total 3-quarter revenue next year while keeping its Q1 and Q2 revenues unchanged at 2026 levels, what must Beta\'s Q3 revenue be next year (in ₹ crore)?',
        correctAnswer: '109',
        answerFormat: 'Enter an integer (e.g. 109)',
        answerText: '109',
        solution: 'Beta 2026 total = 45 + 50 + 75 = 170. Target 2027 total = 170 × 1.20 = 204. With Q1 + Q2 = 45 + 50 = 95, required Q3 = 204 - 95 = 109.',
        fastMethod: '20% of 170 is 34, so Q3 alone must absorb all +34 Cr: 75 + 34 = 109!',
        temptingTrap: 'Adding 20% only to Q3 (75 × 1.2 = 90) instead of 20% to the 3-quarter total.'
      }
    ]
  },

  {
    id: 'dilr-set-2',
    title: 'Conference Track Scheduling',
    category: 'Logical Reasoning',
    tags: ['Scheduling', 'Constraints', 'Distribution'],
    estimatedMinutes: 7,
    prompt: 'Five speakers — Kavya, Liam, Meera, Nikhil, and Om — are scheduled to speak in five consecutive time slots numbered 1, 2, 3, 4, and 5 (exactly one speaker per slot). Each speaker represents a distinct track among AI, FinTech, Health, Climate, and Policy.',
    clues: [
      'Liam speaks in Slot 2, and the Climate talk is in Slot 5.',
      'Kavya speaks immediately before the FinTech talk.',
      'Meera represents Policy and does not speak in Slot 1 or Slot 5.',
      'The AI talk is scheduled immediately after the Policy talk.',
      'Om speaks in a later slot than Nikhil, and Nikhil does not represent Climate.'
    ],
    approachGuide: {
      extractFirst: 'Start with fixed anchors: Slot 2 = Liam, Slot 5 Track = Climate. Never try to place all 5 speakers at once before locking the most restricted person.',
      tableLayout: 'Draw 5 rows for Slots 1 to 5 with two columns: [Speaker] and [Track].',
      decisiveClues: 'Clue 3 + Clue 4 lock Meera (Policy) and AI in one stroke: Meera cannot be in 1 or 5, and Slot 2 is Liam, so Meera is in 3 or 4. If Meera were in 4, AI would have to be in 5 (already Climate!). Therefore Meera (Policy) MUST be in Slot 3 and AI MUST be in Slot 4.',
      avoidCalculations: 'Once Slots 3, 4, 5 have tracks Policy, AI, Climate, Clue 2 ("Kavya immediately before FinTech") fits ONLY in Slots 1–2 (Kavya in 1, FinTech in 2).',
      leaveCriterion: '5-item linear scheduling with two attributes and fixed anchors is a classic high-accuracy starter set—do not leave this unattempted.'
    },
    decisiveNote: 'Unique schedule — Slot 1: Kavya (Health); Slot 2: Liam (FinTech); Slot 3: Meera (Policy); Slot 4: Nikhil (AI); Slot 5: Om (Climate).',
    questions: [
      {
        id: 'dilr-2-q1',
        section: 'DILR',
        topicId: 'dilr-scheduling',
        setId: 'dilr-set-2',
        type: 'mcq',
        difficulty: 'easy',
        stem: 'Who speaks in Slot 1?',
        options: ['Kavya', 'Meera', 'Nikhil', 'Om'],
        correctIndex: 0,
        answerText: 'Kavya',
        solution: 'Meera (Policy) must be in Slot 3 (Slot 4 would push AI onto Slot 5 Climate; Slots 1 and 5 are excluded; Slot 2 is Liam). Thus Tracks for 3, 4, 5 are Policy, AI, Climate. For Kavya to be immediately before FinTech, FinTech must be Slot 2 (Liam) and Kavya must be Slot 1.',
        fastMethod: 'Only Slots 1–2 have an unassigned FinTech pair once 3=Policy, 4=AI, 5=Climate.',
        temptingTrap: 'Putting Kavya in Slot 4 before realizing Slot 5\'s track is Climate, not FinTech.'
      },
      {
        id: 'dilr-2-q2',
        section: 'DILR',
        topicId: 'dilr-scheduling',
        setId: 'dilr-set-2',
        type: 'mcq',
        difficulty: 'easy',
        stem: 'Which track is presented in Slot 4?',
        options: ['AI', 'FinTech', 'Health', 'Policy'],
        correctIndex: 0,
        answerText: 'AI',
        solution: 'Meera (Policy) is in Slot 3, and the AI talk is immediately after Policy, placing AI in Slot 4.',
        fastMethod: 'Meera (3) → AI (4) is forced by eliminating Slot 4 for Meera.',
        temptingTrap: 'Confusing Slot 3 (Policy) and Slot 4 (AI).'
      },
      {
        id: 'dilr-2-q3',
        section: 'DILR',
        topicId: 'dilr-scheduling',
        setId: 'dilr-set-2',
        type: 'mcq',
        difficulty: 'moderate',
        stem: 'Which speaker represents the Health track?',
        options: ['Kavya', 'Liam', 'Nikhil', 'Om'],
        correctIndex: 0,
        answerText: 'Kavya',
        solution: 'Liam (Slot 2) represents FinTech, Meera (Slot 3) represents Policy, Slot 4 is AI, and Slot 5 is Climate. The only remaining track is Health, assigned to Slot 1 (Kavya).',
        fastMethod: 'Eliminate FinTech (Liam), Policy (Meera), AI (Slot 4), Climate (Slot 5) → Health = Slot 1 = Kavya.',
        temptingTrap: 'Associating Health with Nikhil by forgetting AI is in Slot 4.'
      },
      {
        id: 'dilr-2-q4',
        section: 'DILR',
        topicId: 'dilr-scheduling',
        setId: 'dilr-set-2',
        type: 'tita',
        difficulty: 'moderate',
        stem: 'How many speakers are scheduled strictly between Kavya and Nikhil?',
        correctAnswer: '2',
        answerFormat: 'Enter an integer (e.g. 2)',
        answerText: '2',
        solution: 'Kavya is in Slot 1 and Nikhil is in Slot 4 (since Om speaks later than Nikhil, Om = Slot 5 and Nikhil = Slot 4). Between Slot 1 and Slot 4 are Slots 2 and 3 (Liam and Meera) — 2 speakers.',
        fastMethod: '4 - 1 - 1 = 2 speakers strictly between Slots 1 and 4.',
        temptingTrap: 'Answering 3 by computing 4 - 1 instead of counting strictly between.'
      }
    ]
  },

  {
    id: 'dilr-set-3',
    title: 'Five-Team Round-Robin League',
    category: 'Logical Reasoning',
    tags: ['Games & Tournaments', 'Rankings', 'Binary Logic'],
    estimatedMinutes: 8,
    prompt: 'Five college teams — Reds, Blues, Greens, Yellows, and Purples — compete in a single round-robin tournament where each team plays every other team exactly once. No match ends in a tie. A win earns 2 points and a loss earns 0 points.',
    clues: [
      'After all matches are completed, every team finishes with a distinct total number of points.',
      'Greens lost all their matches.',
      'Purples won exactly one match, which was against Greens.',
      'Reds defeated Yellows, and Yellows defeated Blues.'
    ],
    approachGuide: {
      extractFirst: 'In any 5-team single round-robin with 2 pts/win and no ties, total matches = 5C2 = 10, so total points = 20. Five distinct non-negative even integers (<= 8) summing to 20 can ONLY be 8, 6, 4, 2, 0.',
      tableLayout: 'Write the 5 point slots (8, 6, 4, 2, 0) vertically, or draw a 5×5 win-loss matrix.',
      decisiveClues: 'Clue 1 forces the exact score set {8, 6, 4, 2, 0}. Since Yellows lost to Reds and Blues lost to Yellows, neither Yellows nor Blues can finish undefeated (8 pts). Since Greens = 0 and Purples = 2, Reds MUST be 8 pts!',
      avoidCalculations: 'You do not need to list all 10 individual matches separately unless verifying; the transitive chain Reds > Yellows > Blues > Purples > Greens gives every single match result.',
      leaveCriterion: 'If a tournament question allows ties with non-unique score distributions, it gets branchy. Here, distinct scores + no ties locks {8, 6, 4, 2, 0} in 10 seconds — ideal to attempt.'
    },
    decisiveNote: 'Final standings: Reds (8 pts, 4W-0L) > Yellows (6 pts, 3W-1L) > Blues (4 pts, 2W-2L) > Purples (2 pts, 1W-3L) > Greens (0 pts, 0W-4L). Every higher-ranked team beat every lower-ranked team.',
    questions: [
      {
        id: 'dilr-3-q1',
        section: 'DILR',
        topicId: 'dilr-tournaments',
        setId: 'dilr-set-3',
        type: 'tita',
        difficulty: 'moderate',
        stem: 'How many total points did Yellows score in the tournament?',
        correctAnswer: '6',
        answerFormat: 'Enter an integer (e.g. 6)',
        answerText: '6',
        solution: 'Distinct scores summing to 20 must be 8, 6, 4, 2, 0. Greens = 0 and Purples = 2. Neither Yellows (lost to Reds) nor Blues (lost to Yellows) can have 8 points, so Reds = 8. Blues lost to both Reds and Yellows (at least 2 losses → at most 4 pts), so Blues = 4 and Yellows = 6.',
        fastMethod: '8, 6, 4, 2, 0 with Reds > Yellows > Blues automatically assigns 8, 6, 4 in order.',
        temptingTrap: 'Assuming Yellows could be 8 by overlooking "Reds defeated Yellows".'
      },
      {
        id: 'dilr-3-q2',
        section: 'DILR',
        topicId: 'dilr-tournaments',
        setId: 'dilr-set-3',
        type: 'mcq',
        difficulty: 'easy',
        stem: 'Which team(s) defeated Blues?',
        options: ['Only Yellows', 'Only Reds', 'Both Reds and Yellows', 'Yellows and Purples'],
        correctIndex: 2,
        answerText: 'Both Reds and Yellows',
        solution: 'Blues finished with 4 points (2 wins, 2 losses). Blues beat Purples (2 pts) and Greens (0 pts), and lost to Reds (8 pts, undefeated) and Yellows (given).',
        fastMethod: 'Reds beat everyone (so beat Blues), and Clue 4 states Yellows beat Blues.',
        temptingTrap: 'Option A (Only Yellows) misses that Reds won all 4 of their matches.'
      },
      {
        id: 'dilr-3-q3',
        section: 'DILR',
        topicId: 'dilr-tournaments',
        setId: 'dilr-set-3',
        type: 'mcq',
        difficulty: 'easy',
        stem: 'How many matches did Blues win?',
        options: ['1', '2', '3', '4'],
        correctIndex: 1,
        answerText: '2',
        solution: 'Blues scored 4 points at 2 points per win, so Blues won 2 matches (against Purples and Greens).',
        fastMethod: '4 points / 2 = 2 wins.',
        temptingTrap: 'Confusing points (4) with number of wins (2).'
      },
      {
        id: 'dilr-3-q4',
        section: 'DILR',
        topicId: 'dilr-tournaments',
        setId: 'dilr-set-3',
        type: 'mcq',
        difficulty: 'moderate',
        stem: 'Which of the following statements MUST be true?',
        options: [
          'Purples defeated Blues',
          'Blues defeated Purples',
          'Yellows lost two matches',
          'Reds lost to Purples'
        ],
        correctIndex: 1,
        answerText: 'Blues defeated Purples',
        solution: 'Purples won only 1 match (against Greens), so Purples lost to Reds, Yellows, and Blues. Thus Blues defeated Purples.',
        fastMethod: 'Clue 3 says Purples won ONLY against Greens, so Blues must have beaten Purples.',
        temptingTrap: 'Option A reverses the winner of Blues vs Purples.'
      }
    ]
  },

  {
    id: 'dilr-set-4',
    title: 'Circular Roundtable Seating',
    category: 'Logical Reasoning',
    tags: ['Circular Arrangement', 'Conditional Constraints'],
    estimatedMinutes: 6,
    prompt: 'Six friends — A, B, C, D, E, and F — sit around a circular table at six equally spaced chairs, all facing the center.',
    clues: [
      'A sits directly opposite D.',
      'B sits immediately to the right of A.',
      'C does not sit adjacent to D.',
      'E sits immediately to the right of D.'
    ],
    approachGuide: {
      extractFirst: 'Always fix the first person (A) at the bottom (6 o\'clock) facing the center. Remember: facing the center, "immediate right" goes counter-clockwise and "immediate left" goes clockwise.',
      tableLayout: 'Draw a circle with 6 spokes labelled 1 (bottom) through 6 going counter-clockwise (= right). Mark A at 1.',
      decisiveClues: 'Once A = 1, B = 2 (right of A), D = 4 (opposite A), and E = 5 (right of D). Only chairs 3 and 6 remain. Since C cannot sit next to D (chair 4), C cannot take chair 3 → C MUST take chair 6, forcing F = 3!',
      avoidCalculations: 'Double-check "right vs left" once at the start by imagining yourself sitting in Chair 1 looking inward: your right hand points to Chair 2.',
      leaveCriterion: 'A 6-person single-attribute circular set with 4 clean clues solves in under 90 seconds. Always bank these.'
    },
    decisiveNote: 'Facing center, moving counter-clockwise (to each person\'s right): 1: A → 2: B → 3: F → 4: D → 5: E → 6: C → back to 1: A.',
    questions: [
      {
        id: 'dilr-4-q1',
        section: 'DILR',
        topicId: 'dilr-circular',
        setId: 'dilr-set-4',
        type: 'mcq',
        difficulty: 'easy',
        stem: 'Who sits directly opposite B?',
        options: ['C', 'D', 'E', 'F'],
        correctIndex: 2,
        answerText: 'E',
        solution: 'Numbering chairs 1–6 going right (counter-clockwise) from A: 1=A, 2=B, 4=D (opposite A), 5=E (right of D). Chair 2 (B) is directly opposite Chair 5 (E).',
        fastMethod: 'Since B is immediate right of A and E is immediate right of D, and A is opposite D, B must be opposite E!',
        temptingTrap: 'Option A (C) happens if you flip left and right for one of the clues.'
      },
      {
        id: 'dilr-4-q2',
        section: 'DILR',
        topicId: 'dilr-circular',
        setId: 'dilr-set-4',
        type: 'mcq',
        difficulty: 'easy',
        stem: 'Who sits immediately to the left of A?',
        options: ['B', 'C', 'E', 'F'],
        correctIndex: 1,
        answerText: 'C',
        solution: 'Chairs 3 and 6 are left for C and F. Chair 3 is adjacent to D (Chair 4), so C cannot sit at 3; hence C sits at Chair 6, which is immediately to the left of A (Chair 1).',
        fastMethod: 'Chair 6 is the only remaining seat not adjacent to D (Chair 4), so C = 6, right next to A on the left.',
        temptingTrap: 'Option A (B) is immediately to the right of A, not left.'
      },
      {
        id: 'dilr-4-q3',
        section: 'DILR',
        topicId: 'dilr-circular',
        setId: 'dilr-set-4',
        type: 'mcq',
        difficulty: 'moderate',
        stem: 'Which two people sit adjacent to F?',
        options: ['A and B', 'B and D', 'C and E', 'D and E'],
        correctIndex: 1,
        answerText: 'B and D',
        solution: 'With C at Chair 6, F must occupy Chair 3, which sits directly between Chair 2 (B) and Chair 4 (D).',
        fastMethod: 'Seat order (going right): A - B - F - D - E - C → F sits between B and D.',
        temptingTrap: 'Option C (C and E) confuses Chair 3 (F) with Chair 6 (C).'
      },
      {
        id: 'dilr-4-q4',
        section: 'DILR',
        topicId: 'dilr-circular',
        setId: 'dilr-set-4',
        type: 'tita',
        difficulty: 'moderate',
        stem: 'How many people sit between C and F when counted starting from the right of C?',
        correctAnswer: '2',
        answerFormat: 'Enter an integer (e.g. 2)',
        answerText: '2',
        solution: 'Moving to the right from C (Chair 6): first comes A (Chair 1), then B (Chair 2), then F (Chair 3). Thus 2 people (A and B) sit between C and F in that direction.',
        fastMethod: 'Opposite people (C and F) always have exactly 2 people between them in a 6-seat circle regardless of direction!',
        temptingTrap: 'Counting F itself and answering 3.'
      }
    ]
  }
];
