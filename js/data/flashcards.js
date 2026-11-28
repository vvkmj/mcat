window.FLASHCARDS = [
  // QA FLASHCARDS (34 cards covering all 5 QA groups)
  {
    id: 'fc-qa-1',
    section: 'QA',
    topicId: 'arith-pct',
    topicName: 'Percentages',
    front: 'What is the net percentage change after two successive changes of +a% and +b%?',
    backFormula: 'a + b + (a × b) / 100 %',
    backExplanation: 'Use signed values (+ for increase, - for decrease). Order does not change the result.',
    backExample: '+20% then -15%: 20 - 15 + (20)(-15)/100 = +5 - 3 = +2%.'
  },
  {
    id: 'fc-qa-2',
    section: 'QA',
    topicId: 'arith-pct',
    topicName: 'Percentages',
    front: 'If A is x% more than B, by what percentage is B less than A?',
    backFormula: '[ x / (100 + x) ] × 100 %',
    backExplanation: 'The base shifts from B (100) to A (100 + x), so always divide by the new base.',
    backExample: 'If A is 25% more than B (125 vs 100), B is 25/125 = 20% less than A.'
  },
  {
    id: 'fc-qa-3',
    section: 'QA',
    topicId: 'arith-ratio',
    topicName: 'Ratio & Proportion',
    front: 'How are profits divided in a partnership when investments change mid-year?',
    backFormula: 'Profit share ∝ Σ (Investment × Time)',
    backExplanation: 'Split the year into intervals of constant capital and sum (Amount × Months) for each partner.',
    backExample: '₹40k for 4m + ₹60k for 8m → 4×4 + 6×8 = 64 units.'
  },
  {
    id: 'fc-qa-4',
    section: 'QA',
    topicId: 'arith-avg',
    topicName: 'Averages',
    front: 'In a group of N people, one person leaves and another joins. What is the new person\'s weight?',
    backFormula: 'New = Old + N × (New Avg − Old Avg)',
    backExplanation: 'Every unit change in the group average adds or removes N units from the group sum.',
    backExample: '12 students avg rises by 1 kg when a 48 kg student is replaced → New = 48 + 12(1) = 60 kg.'
  },
  {
    id: 'fc-qa-5',
    section: 'QA',
    topicId: 'arith-avg',
    topicName: 'Averages',
    front: 'What is the average speed for two equal distances covered at speeds u and v?',
    backFormula: '2uv / (u + v)  (Harmonic Mean)',
    backExplanation: 'Never use (u + v)/2 when distances are equal; harmonic mean is always <= arithmetic mean.',
    backExample: '40 km/h and 60 km/h → (2 × 40 × 60)/100 = 48 km/h.'
  },
  {
    id: 'fc-qa-6',
    section: 'QA',
    topicId: 'arith-pld',
    topicName: 'Profit, Loss & Discount',
    front: 'If an article is marked up by m% and sold at a discount of d%, what is the net profit %?',
    backFormula: 'm − d − (m × d) / 100 %',
    backExplanation: 'Markup acts as +m% and discount acts as -d% successively.',
    backExample: '+40% markup, 20% discount → 40 - 20 - (40×20)/100 = 12% profit.'
  },
  {
    id: 'fc-qa-7',
    section: 'QA',
    topicId: 'arith-pld',
    topicName: 'Profit, Loss & Discount',
    front: 'How do you combine markup, adulteration, and a faulty weight in one step?',
    backFormula: 'SP/CP = (SP factor) × (Total Mix / Paid Qty) × (Claimed Wt / Actual Wt)',
    backExplanation: 'Multiply each advantage ratio instead of adding percentages.',
    backExample: '1.1 (price) × 1.2 (20% free mix) × (1000/800) = 1.65 → 65% profit.'
  },
  {
    id: 'fc-qa-8',
    section: 'QA',
    topicId: 'arith-pld',
    topicName: 'Profit, Loss & Discount',
    front: 'Two items are sold at the SAME selling price: one at x% profit, one at x% loss. Net result?',
    backFormula: 'Always a Loss of (x^2 / 100) %',
    backExplanation: 'Equal SP with equal % gain and loss never breaks even because the loss item had a larger CP.',
    backExample: '20% profit and 20% loss at same SP → 400/100 = 4% net loss.'
  },
  {
    id: 'fc-qa-9',
    section: 'QA',
    topicId: 'arith-mix',
    topicName: 'Mixtures & Alligation',
    front: 'What is the repeated-replacement formula when R litres are removed from V litres and replaced with pure diluent n times?',
    backFormula: 'Final original liquid = Initial × (1 − R / V)^n',
    backExplanation: 'Always track the substance that is NOT being added back.',
    backExample: '60L milk, replace 12L with water twice → 60 × (1 - 12/60)^2 = 60 × 16/25 = 38.4L milk.'
  },
  {
    id: 'fc-qa-10',
    section: 'QA',
    topicId: 'arith-mix',
    topicName: 'Mixtures & Alligation',
    front: 'How does the Alligation Cross give the mixing ratio?',
    backFormula: 'Q1 / Q2 = (C2 − C_mix) / (C_mix − C1)',
    backExplanation: 'The quantity ratio is inversely proportional to the distance of each component from the mixture mean.',
    backExample: 'Mix ₹240 and ₹320 teas to get ₹270 → (320-270):(270-240) = 50:30 = 5:3.'
  },
  {
    id: 'fc-qa-11',
    section: 'QA',
    topicId: 'arith-tsd',
    topicName: 'Time, Speed & Distance',
    front: 'Two runners start together on a circular track with coprime speed ratio a : b. How many distinct meeting points exist?',
    backFormula: 'Opposite directions: a + b   |   Same direction: |a − b|',
    backExplanation: 'Always reduce the speed ratio a:b to lowest coprime terms first.',
    backExample: 'Speeds 6 m/s and 4 m/s → ratio 3:2 → 5 points (opposite) or 1 point (same).'
  },
  {
    id: 'fc-qa-12',
    section: 'QA',
    topicId: 'arith-tsd',
    topicName: 'Time, Speed & Distance',
    front: 'When do two runners starting together on a circular track first meet again at the STARTING POINT?',
    backFormula: 'Time = LCM(T_1, T_2)',
    backExplanation: 'Direction does not matter; each runner returns to start at multiples of their own lap time.',
    backExample: 'Lap times 100 s and 150 s → LCM(100, 150) = 300 s.'
  },
  {
    id: 'fc-qa-13',
    section: 'QA',
    topicId: 'arith-tsd',
    topicName: 'Time, Speed & Distance',
    front: 'Given downstream speed D and upstream speed U, what are boat speed and stream speed?',
    backFormula: 'Boat = (D + U) / 2   |   Stream = (D − U) / 2',
    backExplanation: 'Adding D and U cancels the stream; subtracting cancels the boat.',
    backExample: 'D = 12 km/h, U = 8 km/h → Boat = 10 km/h, Stream = 2 km/h.'
  },
  {
    id: 'fc-qa-14',
    section: 'QA',
    topicId: 'arith-tw',
    topicName: 'Time & Work',
    front: 'What is the safest rule for alternate-hour/day work problems involving a negative outlet pipe?',
    backFormula: 'Hold back the max positive surge before dividing by net cycle output.',
    backExplanation: 'Once the tank reaches 100% during a filling turn, it is full—the outlet turn does not happen afterwards.',
    backExample: 'Cap 60, cycle +6+4-5 = +5. Reach 50 in 10 cycles (30h), then +6 (31h), +4 (32h) = full.'
  },
  {
    id: 'fc-qa-15',
    section: 'QA',
    topicId: 'arith-sici',
    topicName: 'Simple & Compound Interest',
    front: 'What is the exact difference between 2-year CI and 2-year SI on principal P at r% p.a.?',
    backFormula: 'CI_2 − SI_2 = P × (r / 100)^2',
    backExplanation: 'The difference in year 2 is simply interest earned on the 1st year\'s interest.',
    backExample: 'P = ₹15,000, r = 10% → 15,000 × 0.01 = ₹150.'
  },
  {
    id: 'fc-qa-16',
    section: 'QA',
    topicId: 'arith-sici',
    topicName: 'Simple & Compound Interest',
    front: 'If a CI investment grows to A1 in t years and A2 in 2t years, what is the principal P?',
    backFormula: 'P = (A1)^2 / A2',
    backExplanation: 'Equal time intervals in CI multiply by the exact same growth factor.',
    backExample: '3 yrs = ₹12,000, 6 yrs = ₹16,000 → P = 12000 × (12000/16000) = ₹9,000.'
  },
  {
    id: 'fc-qa-17',
    section: 'QA',
    topicId: 'alg-quad',
    topicName: 'Quadratic Equations',
    front: 'What condition on discriminant D gives: (a) two distinct real roots, (b) equal real roots, (c) no real roots?',
    backFormula: 'D = b^2 − 4ac:  D > 0 (distinct) | D = 0 (equal) | D < 0 (no real)',
    backExplanation: 'Check strict < vs <= carefully when counting integer parameter values.',
    backExample: 'x^2 - kx + k + 3 = 0 has no real roots when k^2 - 4k - 12 < 0 → -2 < k < 6.'
  },
  {
    id: 'fc-qa-18',
    section: 'QA',
    topicId: 'alg-quad',
    topicName: 'Quadratic Equations',
    front: 'What is the difference between the roots |α − β| of ax^2 + bx + c = 0?',
    backFormula: '|α − β| = sqrt(b^2 − 4ac) / |a|',
    backExplanation: 'Also remember α^2 + β^2 = (α + β)^2 − 2αβ.',
    backExample: 'x^2 - 7x + 10 = 0 → |α - β| = sqrt(49 - 40)/1 = 3.'
  },
  {
    id: 'fc-qa-19',
    section: 'QA',
    topicId: 'alg-ineq-mod',
    topicName: 'Inequalities & Modulus',
    front: 'Where is f(x) = |x - a1| + |x - a2| + ... + |x - an| minimized?',
    backFormula: 'At the MEDIAN of the sorted critical points a_1 <= a_2 <= ... <= a_n',
    backExplanation: 'If n is odd, minimum occurs at the middle point; if n is even, anywhere between the two middle points.',
    backExample: '|x-2| + |x-5| + |x+3|: sorted (-3, 2, 5), median = 2 → f(2) = 5 + 0 + 3 = 8.'
  },
  {
    id: 'fc-qa-20',
    section: 'QA',
    topicId: 'alg-log-exp',
    topicName: 'Logarithms & Exponents',
    front: 'What three domain conditions must always hold for log_b(a) to exist as a real number?',
    backFormula: 'a > 0,   b > 0,   and   b ≠ 1',
    backExplanation: 'Always plug candidate algebraic roots back into the original log arguments to reject extraneous negative roots.',
    backExample: 'log_2(x-1) + log_2(x+1) = 3 gives x^2 = 9 → accept x = 3, reject x = -3.'
  },
  {
    id: 'fc-qa-21',
    section: 'QA',
    topicId: 'alg-prog',
    topicName: 'Progressions',
    front: 'Fastest way to find the sum of an AP with an odd number of terms n?',
    backFormula: 'S_n = n × (Middle Term)',
    backExplanation: 'When n is odd, the middle term is T_{(n+1)/2} and equals the average of the entire AP.',
    backExample: '15 terms with T_8 = 31 → S_15 = 15 × 31 = 465.'
  },
  {
    id: 'fc-qa-22',
    section: 'QA',
    topicId: 'alg-func',
    topicName: 'Functions & Identities',
    front: 'When does a^3 + b^3 + c^3 = 3abc hold?',
    backFormula: 'Whenever (a + b + c = 0)  OR  (a = b = c)',
    backExplanation: 'This identity collapses messy cubic expressions in seconds.',
    backExample: 'If x + y + z = 0, then x^3 + y^3 + z^3 = 3xyz.'
  },
  {
    id: 'fc-qa-23',
    section: 'QA',
    topicId: 'ns-div-prime',
    topicName: 'Number System',
    front: 'What is the divisibility rule for 11, and how do you test composite numbers like 72 or 88?',
    backFormula: '11: |(sum of odd-pos digits) − (sum of even-pos digits)| is divisible by 11.',
    backExplanation: 'Split composite divisors into COPRIME factors: 72 = 8 × 9, 88 = 8 × 11, 36 = 4 × 9.',
    backExample: '451728: alt sums (4+1+2)=7, (5+7+8)=20 → |7-20|=13 (not div by 11).'
  },
  {
    id: 'fc-qa-24',
    section: 'QA',
    topicId: 'ns-rem-cyc',
    topicName: 'Remainders & Cyclicity',
    front: 'When finding the units digit of a^n for bases ending in 2, 3, 7, or 8, what if n is divisible by 4?',
    backFormula: 'Use the 4th power in the cycle (NOT the 0th power).',
    backExplanation: 'All four digits (2, 3, 7, 8) have cyclicity 4; when n mod 4 = 0, treat remainder as 4.',
    backExample: '7^2024 ends in 7^4 = 1 (whereas 7^2026 has 26 mod 4 = 2 → 7^2 = 9).'
  },
  {
    id: 'fc-qa-25',
    section: 'QA',
    topicId: 'ns-fact-zeros',
    topicName: 'Factorials & Factors',
    front: 'How do you find the number of trailing zeros in n!?',
    backFormula: 'floor(n/5) + floor(n/25) + floor(n/125) + ...',
    backExplanation: '5s are scarcer than 2s in n!, so highest power of 5 equals trailing zeros.',
    backExample: '125! → 25 + 5 + 1 = 31 trailing zeros.'
  },
  {
    id: 'fc-qa-26',
    section: 'QA',
    topicId: 'ns-fact-zeros',
    topicName: 'Factorials & Factors',
    front: 'If N = p^a · q^b · r^c, how many factors of N are perfect squares?',
    backFormula: 'Product of (floor(e_i / 2) + 1) across all prime exponents e_i',
    backExplanation: 'For a factor to be a square, every prime exponent must be even (0, 2, 4...).',
    backExample: '720 = 2^4 · 3^2 · 5^1 → choices (0,2,4)×(0,2)×(0) = 3×2×1 = 6.'
  },
  {
    id: 'fc-qa-27',
    section: 'QA',
    topicId: 'ns-props',
    topicName: 'Integer Properties',
    front: 'What parity constraint governs integer solutions to x^2 − y^2 = K?',
    backFormula: '(x − y) and (x + y) must have the SAME parity (both odd or both even).',
    backExplanation: 'If K is odd, any factor pair works. If K ≡ 2 (mod 4), NO integer solutions exist.',
    backExample: 'x^2 - y^2 = 45 (odd) → 3 positive pairs: (1,45), (3,15), (5,9).'
  },
  {
    id: 'fc-qa-28',
    section: 'QA',
    topicId: 'geo-tri',
    topicName: 'Triangles & Similarity',
    front: 'If DE || BC in triangle ABC with AD : DB = p : q, what is Area(ADE) : Area(DBCE)?',
    backFormula: 'p^2 : (p + q)^2 − p^2',
    backExplanation: 'First square AD : AB = p : (p+q) for the whole triangle, then subtract ADE.',
    backExample: 'AD:DB = 2:3 → AD:AB = 2:5 → Area ratio ADE:ABC = 4:25 → ADE:DBCE = 4:21.'
  },
  {
    id: 'fc-qa-29',
    section: 'QA',
    topicId: 'geo-circ',
    topicName: 'Circles & Tangents',
    front: 'What is the length of the direct common tangent between two circles touching externally (radii r1, r2)?',
    backFormula: '2 × sqrt(r1 × r2)',
    backExplanation: 'Derived from sqrt((r1+r2)^2 - (r1-r2)^2) = sqrt(4·r1·r2).',
    backExample: 'Radii 9 cm and 4 cm touching externally → 2 × sqrt(36) = 12 cm.'
  },
  {
    id: 'fc-qa-30',
    section: 'QA',
    topicId: 'geo-circ',
    topicName: 'Circles & Tangents',
    front: 'What connects two chords AB and CD intersecting at P (inside or outside a circle)?',
    backFormula: 'PA × PB = PC × PD   (and for tangent PT: PT^2 = PA × PB)',
    backExplanation: 'Power of a point holds whether P is interior or exterior.',
    backExample: 'AP = 6, PB = 4, CP = 3 → 6×4 = 3×PD → PD = 8.'
  },
  {
    id: 'fc-qa-31',
    section: 'QA',
    topicId: 'geo-quad-poly',
    topicName: 'Polygons & Coordinate Geo',
    front: 'Fastest way to get the number of sides n and diagonals of a regular polygon given interior angle θ?',
    backFormula: 'Exterior angle = 180° − θ;  n = 360° / Exterior;  Diagonals = n(n − 3) / 2',
    backExplanation: 'Going via exterior angle avoids algebraic fractions.',
    backExample: 'θ = 150° → exterior = 30° → n = 12 → diagonals = 12×9/2 = 54.'
  },
  {
    id: 'fc-qa-32',
    section: 'QA',
    topicId: 'geo-mens',
    topicName: 'Mensuration',
    front: 'When a 3D solid is melted and recast into smaller identical solids, what is conserved?',
    backFormula: 'Total Volume is conserved (Surface area increases).',
    backExplanation: 'Write V_large = k × V_small and cancel π and common fractions before multiplying.',
    backExample: 'Sphere r=6 to cones r=3, h=4: [(4/3)π·216] / [(1/3)π·9·4] = 864/36 = 24.'
  },
  {
    id: 'fc-qa-33',
    section: 'QA',
    topicId: 'mm-pnc-prob',
    topicName: 'P&C and Probability',
    front: 'In "items must stay together" word arrangements, what two steps do you multiply?',
    backFormula: '(External arrangements of block + remaining) × (Internal arrangements inside block)',
    backExplanation: 'Do not forget to divide by k! for identical letters inside OR outside the block.',
    backExample: 'LEADER (vowels EAE together): 4! × (3!/2!) = 24 × 3 = 72.'
  },
  {
    id: 'fc-qa-34',
    section: 'QA',
    topicId: 'mm-sets-bin',
    topicName: 'Set Theory & Binomial',
    front: 'What is the 3-set inclusion-exclusion formula when overlapping pairs include the triple intersection?',
    backFormula: 'n(A∪B∪C) = Σn(A) − Σn(A∩B) + n(A∩B∩C)',
    backExplanation: 'Add single sets, subtract pair overlaps, add back the triple overlap once.',
    backExample: '130 = (70+60+50) - (25+20+15) + x → 130 = 120 + x → x = 10.'
  },

  // DILR STRATEGY FLASHCARDS (10 cards)
  {
    id: 'fc-dilr-1',
    section: 'DILR',
    topicId: 'dilr-selection',
    topicName: 'Set Selection',
    front: 'During the first 3 minutes of DILR, what determines whether a set is an "Attempt" or a "Skip"?',
    backFormula: 'Check: (1) Clarity of constraints, (2) Size of case-tree, (3) Question solvability.',
    backExplanation: 'Avoid sets with 4+ open branches early or vague "could be true" conditions across 5 unknowns.',
    backExample: 'Fixed anchors + total-sum locks (like 8,6,4,2,0) indicate a low-branching starter set.'
  },
  {
    id: 'fc-dilr-2',
    section: 'DILR',
    topicId: 'dilr-tables',
    topicName: 'Missing-Data Tables',
    front: 'How should you mark derived values vs given values in a missing-data DI table?',
    backFormula: 'Circle or bracket every derived cell.',
    backExplanation: 'If you hit a contradiction later, you can erase only circled entries without re-reading the prompt.',
    backExample: 'Write 40 (given) vs [50] (derived from row total 150).'
  },
  {
    id: 'fc-dilr-3',
    section: 'DILR',
    topicId: 'dilr-circular',
    topicName: 'Circular Arrangements',
    front: 'Facing the center of a circle, which direction is "immediate right" vs "immediate left"?',
    backFormula: 'Immediate right = Counter-clockwise  |  Immediate left = Clockwise',
    backExplanation: 'Put Person 1 at 6 o\'clock looking up at the center: your own right hand points counter-clockwise.',
    backExample: 'From 6 o\'clock (A), right goes toward 3 o\'clock (B).'
  },
  {
    id: 'fc-dilr-4',
    section: 'DILR',
    topicId: 'dilr-tournaments',
    topicName: 'Games & Tournaments',
    front: 'In a round-robin of N teams (2 pts/win, 0/loss, no ties), what is the sum of all teams\' points?',
    backFormula: 'Total Matches = N(N − 1)/2   →   Total Points = N(N − 1)',
    backExplanation: 'When all teams have distinct scores, check whether a unique integer partition is forced.',
    backExample: 'N = 5 → 10 matches → 20 points → only distinct even set <= 8 is {8, 6, 4, 2, 0}.'
  },
  {
    id: 'fc-dilr-5',
    section: 'DILR',
    topicId: 'dilr-scheduling',
    topicName: 'Scheduling & Grouping',
    front: 'Which clues should you place FIRST in an arrangement or scheduling set?',
    backFormula: '1. Exact anchors → 2. Coupled adjacent blocks → 3. Negative exclusions.',
    backExplanation: 'Negative clues ("X is not in 1 or 5") are strongest when combined with an adjacent-block clue.',
    backExample: 'Meera not in 1 or 5 + AI immediately after Meera + Climate in 5 forces Meera into 3.'
  },
  {
    id: 'fc-dilr-6',
    section: 'DILR',
    topicId: 'dilr-di',
    topicName: 'Percentage & Ratio DI',
    front: 'How do you compare growth percentages like 30/45 vs 30/60 without dividing?',
    backFormula: 'Same numerator → smaller denominator gives larger percentage.',
    backExplanation: 'Also benchmark against clean fractions like 50% (1.5×) before computing decimals.',
    backExample: '40→60 is 1.5× (50%); 45→75 is > 1.5× (since 45×1.5 = 67.5).'
  },
  {
    id: 'fc-dilr-7',
    section: 'DILR',
    topicId: 'dilr-venn',
    topicName: 'Venn Caselets',
    front: 'What is the #1 mistake in 3-set or 4-set Venn caselets?',
    backFormula: 'Confusing "A and B" (includes triple overlap) with "ONLY A and B" (excludes triple overlap).',
    backExplanation: 'Always label all 7 inner regions a..g on your diagram and translate each clue into an equation.',
    backExample: '"25 use M and B" means (only M&B) + (all three) = 25.'
  },
  {
    id: 'fc-dilr-8',
    section: 'DILR',
    topicId: 'dilr-pacing',
    topicName: 'Time Management',
    front: 'When should you abandon a DILR set mid-way?',
    backFormula: 'At the 6-minute mark if no decisive breakthrough reduces your branches to <= 2 cases.',
    backExplanation: 'Sunk-cost bias ruins DILR sections. Banking 2 clean sets beats fighting 1 trap set for 22 minutes.',
    backExample: 'Check your progress after 5–6 mins: if the core grid is still empty, switch immediately.'
  },
  {
    id: 'fc-dilr-9',
    section: 'DILR',
    topicId: 'dilr-questions',
    topicName: 'Question-Specific Scenarios',
    front: 'If Question 3 adds an extra condition ("If X sits next to Y..."), should it change your main table?',
    backFormula: 'NEVER write question-specific conditions onto your master diagram.',
    backExplanation: 'Keep a separate miniature scratch copy for "If..." questions so Questions 4 and 5 stay uncorrupted.',
    backExample: 'Draw a dashed sub-box beside your main grid for temporary assumptions.'
  },
  {
    id: 'fc-dilr-10',
    section: 'DILR',
    topicId: 'dilr-must-true',
    topicName: 'Must vs Could Questions',
    front: 'How do "MUST be true" and "COULD be true" options differ when multiple valid cases exist?',
    backFormula: 'MUST be true = holds in ALL valid cases.  COULD be true = holds in AT LEAST ONE valid case.',
    backExplanation: 'To eliminate a "MUST be true" option, you only need ONE valid counterexample.',
    backExample: 'If A can be in Slot 1 (Case 1) or Slot 4 (Case 2), "A is in Slot 1" is COULD, not MUST.'
  },

  // VARC STRATEGY FLASHCARDS (10 cards)
  {
    id: 'fc-varc-1',
    section: 'VARC',
    topicId: 'varc-rc-elim',
    topicName: 'RC Option Elimination',
    front: 'What are the 4 classic traps in wrong RC options?',
    backFormula: '1. Extreme words   2. Reversal   3. Alien/Unsupported leap   4. Too narrow / Too broad.',
    backExplanation: 'Watch for absolutes like "always", "never", "solely", "only", "completely" when the passage is nuanced.',
    backExample: 'Passage: "does not mean rejecting automation" → Option: "calls for immediate halt" = Extreme trap.'
  },
  {
    id: 'fc-varc-2',
    section: 'VARC',
    topicId: 'varc-rc-main',
    topicName: 'RC Main Idea',
    front: 'How do you identify the Main Idea of a 4-paragraph RC passage quickly?',
    backFormula: 'Read Paragraph 1 (topic + tension) + Paragraph 4 (author\'s resolution/pivot) together.',
    backExplanation: 'Middle paragraphs supply examples and evidence; the thesis almost always bridges the opening tension and closing synthesis.',
    backExample: 'Check whether an option covers the full arc rather than just one example from Para 2.'
  },
  {
    id: 'fc-varc-3',
    section: 'VARC',
    topicId: 'varc-rc-inf',
    topicName: 'RC Inference',
    front: 'What separates a valid CAT Inference from an unsupported assumption?',
    backFormula: 'A valid inference MUST be true based purely on statements in the passage (no outside real-world leaps).',
    backExplanation: 'Even if an option sounds true in real life, eliminate it if the passage gives no textual bridge.',
    backExample: '"Tax rebates for commuters" sounds plausible, but is invalid if never grounded in the text.'
  },
  {
    id: 'fc-varc-4',
    section: 'VARC',
    topicId: 'varc-rc-func',
    topicName: 'Function Questions',
    front: 'When asked "Why does the author mention X in Paragraph 3?", where do you look first?',
    backFormula: 'Look at the sentence IMMEDIATELY BEFORE X (usually the claim that X illustrates).',
    backExplanation: 'Examples in CAT passages serve the general claim right above or below them—never pick an option that just summarizes X itself.',
    backExample: 'Claim: "gridlock behaves nonlinearly" → Example: "98% capacity highway fender-bender".'
  },
  {
    id: 'fc-varc-5',
    section: 'VARC',
    topicId: 'varc-rc-tone',
    topicName: 'Author Tone',
    front: 'What distinguishes "Pragmatically supportive" from "Unconditionally enthusiastic" in RC tone questions?',
    backFormula: 'Concessions ("however", "yet", "where cities fail to...") rule out unconditional praise.',
    backExplanation: 'CAT authors almost never hold extreme or purely emotional tones; look for measured, qualified descriptors.',
    backExample: 'Support + caveats = "pragmatically supportive" or "cautiously optimistic".'
  },
  {
    id: 'fc-varc-6',
    section: 'VARC',
    topicId: 'varc-rc-sw',
    topicName: 'Strengthen / Weaken',
    front: 'How do you attack a "Weaken the author\'s explanation" RC question?',
    backFormula: 'Isolate the Cause → Effect link in the text, then find an option that offers an ALTERNATIVE cause or breaks the link.',
    backExplanation: 'Ignore options that attack peripheral examples; target the core causal mechanism.',
    backExample: 'If author says "transit reinvestment swung the vote", showing voters backed it for income-tax cuts weakens the link.'
  },
  {
    id: 'fc-varc-7',
    section: 'VARC',
    topicId: 'varc-pj',
    topicName: 'Para Jumbles',
    front: 'What are the strongest signals for forming Mandatory Pairs in TITA Para Jumbles?',
    backFormula: 'Demonstratives ("this abundance", "that loop", "such suppression") + Pronoun/Noun antecedents + Contrast pivots.',
    backExplanation: 'Never start with a sentence containing an unresolved pronoun or "this + noun" reference.',
    backExample: '"millions of niche works" (2) → "Yet this very abundance" (1) locks 2-1.'
  },
  {
    id: 'fc-varc-8',
    section: 'VARC',
    topicId: 'varc-odd',
    topicName: 'Odd Sentence Out',
    front: 'What is the fastest test for Odd Sentence Out?',
    backFormula: 'Try assembling a tight 3-sentence sequence; the sentence left without a logical hook is the outlier.',
    backExplanation: 'Do not judge by shared keywords alone—an outlier often shares the broad topic word ("sleep", "ocean") while shifting sub-argument.',
    backExample: 'Smartphone blue-light filters mention "sleep", yet break the circadian-timing vs duration chain 1-3-4.'
  },
  {
    id: 'fc-varc-9',
    section: 'VARC',
    topicId: 'varc-ps',
    topicName: 'Para Summary',
    front: 'What checklist validates the best Para Summary option?',
    backFormula: '1. Captures central contrast/claim  2. Drops minor examples  3. Adds zero external claims.',
    backExplanation: 'If a paragraph has a "Yet / However" pivot, the correct summary MUST include the post-pivot message.',
    backExample: 'Adaptive reuse = keeps exterior heritage AND modernizes interiors (both halves needed).'
  },
  {
    id: 'fc-varc-10',
    section: 'VARC',
    topicId: 'varc-pc',
    topicName: 'Para Completion',
    front: 'How do you choose the final sentence in Para Completion?',
    backFormula: 'Match the direction of the penultimate sentence\'s transition word and mirror its scope/analogy.',
    backExplanation: 'Avoid options that suddenly introduce a brand-new topic or repeat an earlier sentence verbatim.',
    backExample: 'After "Without faculty bandwidth, narrative-only grading risks...", pick the consequence of scarce bandwidth.'
  }
];
