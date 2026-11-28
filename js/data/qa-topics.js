window.QA_GROUPS = [
  { id: 'arithmetic', name: 'Arithmetic', weightNote: 'High-yield foundation' },
  { id: 'algebra', name: 'Algebra', weightNote: 'Identities & equations' },
  { id: 'number-system', name: 'Number System', weightNote: 'Properties & remainders' },
  { id: 'geometry', name: 'Geometry & Mensuration', weightNote: 'Visual theorems & ratios' },
  { id: 'modern-math', name: 'Modern Mathematics', weightNote: 'Counting, probability & sets' }
];

window.QA_TOPICS = [
  // A. ARITHMETIC (8 topics)
  {
    id: 'arith-pct',
    group: 'arithmetic',
    name: 'Percentages',
    subtopics: ['Successive percentage changes', 'Increase & decrease', 'Original value calculations', 'Population growth & depreciation', 'Percentage comparison'],
    quickRecall: {
      points: [
        'Convert percentages to clean fractions (12.5% = 1/8, 16.67% = 1/6, 14.28% = 1/7) to eliminate decimals.',
        'Always identify the base ("of what?" or "more than what?") before computing.',
        'To reverse a +p% change, multiply by 100/(100+p), never subtract p%.',
        'Successive changes multiply: order does not matter (a% then b% = b% then a%).',
        'For population depreciation at r% per year, multiply by (1 - r/100)^n.'
      ],
      formulas: [
        'Net successive change (a%, b%): a + b + (ab)/100 %',
        'If A is x% more than B, B is [x / (100 + x)] * 100 % less than A',
        'Original value = Final value / (1 ± r/100)^n',
        'Percentage change = (Final - Initial) / Initial * 100'
      ],
      traps: [
        'Treating +20% followed by -20% as 0% net change (actual is -4%).',
        'Confusing "percentage points" with "percentage change".',
        'Using the new value instead of the original value as the denominator.'
      ]
    }
  },
  {
    id: 'arith-ratio',
    group: 'arithmetic',
    name: 'Ratio and Proportion',
    subtopics: ['Compound ratios', 'Direct & inverse proportion', 'Distribution in a ratio', 'Partnership problems'],
    quickRecall: {
      points: [
        'To combine A:B and B:C, equalize the common term B using LCM.',
        'Never add or subtract raw numbers directly to ratio parts; attach a multiplier k.',
        'In partnerships, Profit share ∝ Investment × Time.',
        'If x ∝ y directly, x/y is constant; if inversely, x·y is constant.',
        'Componendo-dividendo: if a/b = c/d, then (a+b)/(a-b) = (c+d)/(c-d).'
      ],
      formulas: [
        'Compound ratio of a:b and c:d = (ac) : (bd)',
        'Mean proportional between a and b = sqrt(ab)',
        'Third proportional to a and b = b^2 / a',
        'Partnership ratio = (I1 * T1) : (I2 * T2)'
      ],
      traps: [
        'Adding the same constant to numerator and denominator changes the ratio.',
        'Ignoring mid-year capital additions/withdrawals in partnership time slabs.',
        'Confusing duplicate ratio (a^2:b^2) with compound ratio.'
      ]
    }
  },
  {
    id: 'arith-avg',
    group: 'arithmetic',
    name: 'Averages',
    subtopics: ['Weighted averages', 'Combined averages', 'Replacement-based questions', 'Average speed vs arithmetic mean'],
    quickRecall: {
      points: [
        'Think in deviations from a convenient assumed mean rather than multiplying large numbers.',
        'When 1 member is replaced, New value = Old value + (N × change in average).',
        'Weighted average lies closer to the group with the larger count/weight.',
        'Average speed over equal distances is the harmonic mean, not the arithmetic mean.',
        'Adding or multiplying every observation by k changes the mean by +k or ×k.'
      ],
      formulas: [
        'Weighted avg = (n1*A1 + n2*A2) / (n1 + n2)',
        'Replacement: New = Old + N * (New Avg - Old Avg)',
        'Harmonic mean of a and b = 2ab / (a + b)'
      ],
      traps: [
        'Taking simple average of two group averages when group sizes differ.',
        'Using (v1+v2)/2 for average speed when distances (not times) are equal.',
        'Forgetting to update N when a member joins without replacing anyone.'
      ]
    }
  },
  {
    id: 'arith-pld',
    group: 'arithmetic',
    name: 'Profit, Loss and Discount',
    subtopics: ['Cost price & selling price', 'Marked price', 'Successive discounts', 'False weights', 'Profit percentage'],
    quickRecall: {
      points: [
        'Profit/Loss % is always calculated on Cost Price (CP) unless explicitly stated on SP.',
        'Discount % is always calculated on Marked Price (MP).',
        'Use 100 as CP or 1000g as base weight to avoid variable clutter.',
        'False weight profit factor = (Claimed weight / Actual weight delivered).',
        'When two items have the same SP with +x% profit and -x% loss, overall is always a loss of (x^2/100)%.'
      ],
      formulas: [
        'SP = CP * (1 + p/100) = MP * (1 - d/100)',
        'Markup m%, Discount d% => Net Profit % = m - d - (md)/100',
        'Successive discounts d1, d2 => Net discount = d1 + d2 - (d1*d2)/100',
        'False weight: SP/CP factor = (Claimed wt / True wt) * (Claimed price / True price)'
      ],
      traps: [
        'Calculating profit % on SP instead of CP when dishonest-weight questions mix prices.',
        'Adding two successive discounts directly (e.g., 20% + 10% ≠ 30%).',
        'Assuming equal profit & loss % on equal CP gives a loss (equal CP gives 0% net; equal SP gives loss).'
      ]
    }
  },
  {
    id: 'arith-mix',
    group: 'arithmetic',
    name: 'Mixtures and Alligation',
    subtopics: ['Replacement of liquids', 'Concentration', 'Weighted mixtures', 'Alligation rule'],
    quickRecall: {
      points: [
        'Alligation finds the ratio of quantities mixed, given the two unit values and the mean.',
        'Always put the same quantity type on all three nodes (all % acid, or all cost/kg).',
        'For repeated replacement, track the component that is NOT being added back.',
        'If water is added to milk, concentration of milk falls multiplicatively each cycle.',
        'Removing part of a homogeneous mixture does not change its concentration.'
      ],
      formulas: [
        'Alligation ratio: Q1 / Q2 = (C2 - C_mix) / (C_mix - C1)',
        'Repeated replacement (remove R from V, n times): Final = Initial * (1 - R/V)^n'
      ],
      traps: [
        'Reversing the ratio direction in the alligation cross.',
        'Tracking the added liquid directly in the replacement formula instead of the original liquid.',
        'Applying the replacement formula when the removed volume R changes across steps.'
      ]
    }
  },
  {
    id: 'arith-tsd',
    group: 'arithmetic',
    name: 'Time, Speed and Distance',
    subtopics: ['Relative speed', 'Trains', 'Boats & streams', 'Circular tracks', 'Average speed', 'Meeting & overtaking'],
    quickRecall: {
      points: [
        'Convert km/h to m/s by multiplying by 5/18 (and reverse by 18/5).',
        'When time is constant, Distance ∝ Speed; when distance is constant, Speed ∝ 1/Time.',
        'Opposite directions add speeds; same direction subtracts speeds.',
        'On a circular track with coprime speed ratio a:b, distinct meeting points = a+b (opposite) or |a-b| (same).',
        'First meeting at the starting point happens at LCM(T1, T2) where Ti is lap time.'
      ],
      formulas: [
        'Avg speed = Total Distance / Total Time',
        'Stream: Downstream = b + s, Upstream = b - s => b = (D+U)/2, s = (D-U)/2',
        'Train crossing pole: d = L; crossing platform: d = L + P',
        'Opposite-direction circular meetings in 1 lap-pair: (a + b) distinct points'
      ],
      traps: [
        'Forgetting to add both train lengths when two trains cross each other.',
        'Confusing time to first meeting anywhere vs first meeting at the starting point.',
        'Averaging speeds instead of summing times in boat upstream-downstream trips.'
      ]
    }
  },
  {
    id: 'arith-tw',
    group: 'arithmetic',
    name: 'Time and Work',
    subtopics: ['Efficiency', 'Combined work', 'Work and wages', 'Pipes & cisterns', 'Alternate-day work'],
    quickRecall: {
      points: [
        'Assume Total Work = LCM of all given days/hours so rates become clean integers.',
        'Wages are always divided in the ratio of total work done by each person (not daily rate if days differ).',
        'Outlet pipes have negative work rates.',
        'In alternate-day/hour cycles, stop just before the last cycle and finish positive steps manually.',
        'If A is k times as efficient as B, A takes 1/k the time of B.'
      ],
      formulas: [
        'Work = Efficiency × Time',
        'Combined time = (a * b) / (a + b)',
        'M1 * D1 * H1 / W1 = M2 * D2 * H2 / W2'
      ],
      traps: [
        'Dividing total work by net cycle output in alternate pipes with a leak (tank fills before the leak runs!).',
        'Splitting wages by daily efficiency when workers worked for unequal days.',
        'Forgetting negative sign for emptying pipes.'
      ]
    }
  },
  {
    id: 'arith-sici',
    group: 'arithmetic',
    name: 'Simple and Compound Interest',
    subtopics: ['SI & CI formulas', 'Difference between SI and CI', 'Annual & multi-year compounding', 'Effective rates'],
    quickRecall: {
      points: [
        'SI grows linearly (same interest every year); CI grows geometrically (constant multiplier per period).',
        'Equal time intervals in CI always yield equal multiplication ratios.',
        'For 1st year, annual CI equals SI.',
        'Half-yearly compounding halves the rate r and doubles the periods n.',
        'Effective rate for 2 periods at r% is 2r + r^2/100 %.'
      ],
      formulas: [
        'SI = (P * R * T) / 100',
        'CI Amount = P * (1 + R/100)^n',
        '2-year CI - SI = P * (R/100)^2',
        '3-year CI - SI = P * (R/100)^2 * (3 + R/100)'
      ],
      traps: [
        'Subtracting amounts linearly in a CI problem instead of taking the ratio.',
        'Forgetting to adjust both R and T for half-yearly or quarterly compounding.',
        'Applying the 2-year difference formula to 3-year questions.'
      ]
    }
  },

  // B. ALGEBRA (6 topics)
  {
    id: 'alg-linear',
    group: 'algebra',
    name: 'Linear & Simultaneous Equations',
    subtopics: ['Linear equations', 'Simultaneous equations', 'Integer solutions & bounds'],
    quickRecall: {
      points: [
        'For a1x + b1y = c1 and a2x + b2y = c2: unique solution if a1/a2 ≠ b1/b2.',
        'No solution (parallel) if a1/a2 = b1/b2 ≠ c1/c2; infinite solutions if all three ratios are equal.',
        'In word problems with non-negative integers, express one variable in terms of the other and bound it.',
        'Check if adding/subtracting equations directly gives (x + y) or (x - y) without solving individually.'
      ],
      formulas: [
        'Unique: a1/a2 ≠ b1/b2',
        'Infinite: a1/a2 = b1/b2 = c1/c2',
        'Ax + By = C integer solutions step by B (for x) and A (for y)'
      ],
      traps: [
        'Assuming 2 equations always give unique values when the question only needs a linear combination.',
        'Forgetting non-negativity constraints (c, w, u >= 0) in exam-scoring questions.'
      ]
    }
  },
  {
    id: 'alg-quad',
    group: 'algebra',
    name: 'Quadratic Equations',
    subtopics: ['Roots & coefficients', 'Nature of roots', 'Identities'],
    quickRecall: {
      points: [
        'For ax^2 + bx + c = 0: sum of roots = -b/a, product = c/a.',
        'Discriminant D = b^2 - 4ac determines nature: D > 0 (2 distinct real), D = 0 (equal real), D < 0 (no real).',
        'Minimum/maximum of ax^2 + bx + c occurs at vertex x = -b/(2a).',
        'If coefficients are rational and one root is p + sqrt(q), the other is p - sqrt(q).',
        'When a and c have opposite signs, roots are always real and of opposite signs.'
      ],
      formulas: [
        'alpha + beta = -b/a,  alpha * beta = c/a',
        '|alpha - beta| = sqrt(D) / |a|',
        'alpha^2 + beta^2 = (alpha + beta)^2 - 2*alpha*beta',
        'Vertex y-value = c - b^2/(4a)'
      ],
      traps: [
        'Including D = 0 boundary values when asked for "no real roots" (D < 0 strictly).',
        'Forgetting to check if the leading coefficient a can be 0 when parameter k multiplies x^2.'
      ]
    }
  },
  {
    id: 'alg-ineq-mod',
    group: 'algebra',
    name: 'Inequalities & Modulus',
    subtopics: ['Sign-change rules', 'Wavy curve method', 'Modulus equations & graphs'],
    quickRecall: {
      points: [
        'Multiplying or dividing an inequality by a negative number flips the inequality sign.',
        'Never cross-multiply by an expression containing x unless you know its sign is strictly positive.',
        '|x - a| represents the distance between x and a on the number line.',
        'Sum of moduli sum(|x - a_i|) is minimized at the median of the critical points a_i.',
        'AM >= GM for positive numbers: equality holds when all terms are equal.'
      ],
      formulas: [
        '|x| <= a  <=>  -a <= x <= a',
        '|x| >= a  <=>  x >= a or x <= -a',
        '(a + b)/2 >= sqrt(ab) for a, b > 0',
        'Triangle inequality: |a + b| <= |a| + |b|'
      ],
      traps: [
        'Squaring both sides of an inequality when one side can be negative.',
        'Cross-multiplying x in rational inequalities like (x-1)/(x+2) > 1.',
        'Forgetting to verify obtained roots back in modulus equations.'
      ]
    }
  },
  {
    id: 'alg-log-exp',
    group: 'algebra',
    name: 'Logarithms, Exponents & Surds',
    subtopics: ['Logarithm laws', 'Domain checks', 'Exponents & indices', 'Surds & rationalization'],
    quickRecall: {
      points: [
        'log_b(a) is defined ONLY when a > 0, b > 0, and b ≠ 1.',
        'Change of base lets you telescope products: log_a(b) * log_b(c) = log_a(c).',
        'If base b < 1, log_b(x) > log_b(y) flips to x < y.',
        'Substitute t = a^x (> 0) to turn exponential equations into quadratics.',
        'Rationalize surds using conjugates: (sqrt(a) + sqrt(b))(sqrt(a) - sqrt(b)) = a - b.'
      ],
      formulas: [
        'log(xy) = log x + log y;  log(x/y) = log x - log y',
        'log_{b^k}(a^m) = (m/k) * log_b(a)',
        'a^{log_a(x)} = x',
        '(a + b)^3 = a^3 + b^3 + 3ab(a + b)'
      ],
      traps: [
        'Accepting negative or zero roots that violate the log argument > 0 domain.',
        'Forgetting that a^x is always strictly positive for real x.',
        'Confusing log(a + b) with log a + log b.'
      ]
    }
  },
  {
    id: 'alg-prog',
    group: 'algebra',
    name: 'Progressions (AP & GP)',
    subtopics: ['Arithmetic progressions', 'Geometric progressions', 'Infinite GP'],
    quickRecall: {
      points: [
        'Sum of an AP with odd number of terms n = n × middle term.',
        'In an AP, equidistant terms from both ends always have the same sum.',
        'For 3 terms in AP, take (a - d), a, (a + d); in GP, take a/r, a, ar.',
        'Infinite GP converges only when |r| < 1.',
        'AM >= GM >= HM for positive numbers.'
      ],
      formulas: [
        'AP: T_n = a + (n-1)d;  S_n = (n/2)[2a + (n-1)d] = (n/2)(a + l)',
        'GP: T_n = a*r^(n-1);  S_n = a(r^n - 1)/(r - 1)',
        'Infinite GP (|r| < 1): S_inf = a / (1 - r)'
      ],
      traps: [
        'Applying S_inf = a/(1-r) when |r| >= 1.',
        'Using n instead of (n-1) in the nth term formula.'
      ]
    }
  },
  {
    id: 'alg-func',
    group: 'algebra',
    name: 'Basic Functions & Identities',
    subtopics: ['Functional equations', 'Domain & range', 'Algebraic identities'],
    quickRecall: {
      points: [
        'For f(x) + k*f(a - x) = g(x), plug in both x and (a - x) to get 2 linear equations.',
        'If a^3 + b^3 + c^3 = 3abc, then either a + b + c = 0 or a = b = c.',
        'Even function: f(-x) = f(x); Odd function: f(-x) = -f(x).',
        'Domain restricts denominators ≠ 0 and even roots >= 0.'
      ],
      formulas: [
        'a^3 + b^3 + c^3 - 3abc = (a+b+c)(a^2+b^2+c^2-ab-bc-ca)',
        'x^2 + 1/x^2 = (x + 1/x)^2 - 2',
        '(a+b)^2 - (a-b)^2 = 4ab'
      ],
      traps: [
        'Assuming f(x + y) = f(x) + f(y) unless linearity is stated.',
        'Missing the a = b = c branch when using a^3 + b^3 + c^3 = 3abc.'
      ]
    }
  },

  // C. NUMBER SYSTEM (4 topics)
  {
    id: 'ns-div-prime',
    group: 'number-system',
    name: 'Divisibility, Primes, HCF & LCM',
    subtopics: ['Divisibility rules', 'Prime factorisation', 'HCF and LCM'],
    quickRecall: {
      points: [
        'Divisibility by 8: last 3 digits; by 9: digit sum; by 11: alternating digit sum difference divisible by 11.',
        'Break composite divisors (like 72 = 8 × 9, 88 = 8 × 11) into coprime factors.',
        'For two numbers a and b: a × b = HCF(a, b) × LCM(a, b).',
        'Every prime > 3 is of the form 6k ± 1 (converse is not always true).'
      ],
      formulas: [
        'a * b = HCF(a, b) * LCM(a, b)  (only for 2 numbers)',
        'HCF of fractions = HCF(numerators) / LCM(denominators)',
        'LCM of fractions = LCM(numerators) / HCF(denominators)'
      ],
      traps: [
        'Splitting 12 into 2 × 6 instead of coprime 3 × 4.',
        'Applying Product = HCF × LCM to 3 numbers (fails in general).'
      ]
    }
  },
  {
    id: 'ns-rem-cyc',
    group: 'number-system',
    name: 'Remainders, Cyclicity & Units Digit',
    subtopics: ['Remainders', 'Cyclicity', 'Units digit'],
    quickRecall: {
      points: [
        'Units digit cycles every 4 powers for 2, 3, 7, 8; every 2 for 4, 9; stays constant for 0, 1, 5, 6.',
        'If exponent n is a multiple of 4, take the 4th power in the cycle (not 0th!).',
        'Use negative remainders (e.g., 6 ≡ -1 mod 7) to simplify large powers instantly.',
        'Euler totient: for prime p and gcd(a, p) = 1, a^(p-1) ≡ 1 (mod p).'
      ],
      formulas: [
        'Fermat: a^(p-1) ≡ 1 (mod p) for prime p not dividing a',
        'Remainder of (a*b)/n = [(a mod n)*(b mod n)] mod n',
        '(a^n - b^n) is always divisible by (a - b)'
      ],
      traps: [
        'Taking power 0 instead of power 4 when exponent is divisible by 4 (e.g., 2^4 ends in 6, not 1).',
        'Leaving a negative remainder as the final answer instead of adding the divisor back.'
      ]
    }
  },
  {
    id: 'ns-fact-zeros',
    group: 'number-system',
    name: 'Factorials, Trailing Zeros & Factors',
    subtopics: ['Factorials', 'Trailing zeros', 'Number of factors'],
    quickRecall: {
      points: [
        'Highest power of prime p in n! = floor(n/p) + floor(n/p^2) + floor(n/p^3) + ...',
        'Trailing zeros in n! equal the highest power of 5 in n!.',
        'If N = p^a * q^b * r^c, total factors = (a+1)(b+1)(c+1).',
        'Only perfect squares have an odd number of total factors.'
      ],
      formulas: [
        'Total factors of N = product of (exponent_i + 1)',
        'Perfect-square factors: count even exponents (floor(e_i/2) + 1)',
        'Product of all factors of N = N^(Total_factors / 2)'
      ],
      traps: [
        'Counting powers of 5 for composite divisors like 12 without decomposing into 2^2 × 3.',
        'Counting factors before doing complete prime factorisation.'
      ]
    }
  },
  {
    id: 'ns-props',
    group: 'number-system',
    name: 'Odd/Even & Integer Properties',
    subtopics: ['Odd & even properties', 'Integer properties', 'Factor pairs'],
    quickRecall: {
      points: [
        'Product of k consecutive integers is always divisible by k!.',
        'Product of two consecutive integers n(n+1) is always even.',
        'For x^2 - y^2 = K, (x - y) and (x + y) must share the same parity (both odd or both even).',
        'Separate algebraic fractions like (n+k)/(n+a) into Integer + Remainder/(n+a).'
      ],
      formulas: [
        'x^2 - y^2 = (x - y)(x + y)',
        'Odd ± Odd = Even;  Odd × Odd = Odd',
        'Even^n is always even (n >= 1)'
      ],
      traps: [
        'Counting negative or zero integer values when the question specifies positive integers.',
        'Forgetting parity compatibility in x^2 - y^2 = K (e.g., K ≡ 2 mod 4 has 0 integer solutions).'
      ]
    }
  },

  // D. GEOMETRY & MENSURATION (4 topics)
  {
    id: 'geo-tri',
    group: 'geometry',
    name: 'Triangles, Similarity & Pythagoras',
    subtopics: ['Triangles', 'Similarity', 'Pythagoras theorem', 'Area ratios'],
    quickRecall: {
      points: [
        'Sum of any two sides > third side; difference < third side.',
        'Similar triangles: Ratio of areas = (Ratio of corresponding sides)^2.',
        'Triangles sharing the same height have areas in the ratio of their bases.',
        'Memorize Pythagorean triplets: (3,4,5), (5,12,13), (8,15,17), (7,24,25).',
        'Angle bisector theorem: BD/DC = AB/AC.'
      ],
      formulas: [
        'Heron: Area = sqrt(s(s-a)(s-b)(s-c)),  s = (a+b+c)/2',
        'Equilateral triangle: Height = (sqrt(3)/2)a,  Area = (sqrt(3)/4)a^2',
        'Right triangle inradius r = (a + b - c)/2,  circumradius R = c/2'
      ],
      traps: [
        'Using side ratio instead of (side ratio)^2 when comparing areas of similar triangles.',
        'Confusing area of the trapezium slice DBCE with the whole triangle ABC.'
      ]
    }
  },
  {
    id: 'geo-circ',
    group: 'geometry',
    name: 'Circles, Chords & Tangents',
    subtopics: ['Circles', 'Chords and tangents', 'Common tangents'],
    quickRecall: {
      points: [
        'Perpendicular from center to a chord bisects the chord.',
        'Radius to the point of tangency is perpendicular to the tangent.',
        'Angle subtended by a diameter on the circumference is 90 degrees.',
        'Intersecting chords (inside or outside): PA × PB = PC × PD.',
        'Alternate segment theorem: angle between tangent and chord equals angle in the alternate segment.'
      ],
      formulas: [
        'Direct common tangent = sqrt(d^2 - (r1 - r2)^2)',
        'Transverse common tangent = sqrt(d^2 - (r1 + r2)^2)',
        'Touching externally (d = r1+r2): Direct common tangent = 2*sqrt(r1*r2)',
        'Tangent-secant: PT^2 = PA * PB'
      ],
      traps: [
        'Adding radii instead of subtracting them in the direct common tangent formula.',
        'Confusing arc length (theta/360 * 2*pi*r) with sector area (theta/360 * pi*r^2).'
      ]
    }
  },
  {
    id: 'geo-quad-poly',
    group: 'geometry',
    name: 'Quadrilaterals, Polygons & Coordinate Geometry',
    subtopics: ['Quadrilaterals', 'Polygons', 'Coordinate geometry'],
    quickRecall: {
      points: [
        'Sum of exterior angles of any convex polygon is always 360 degrees.',
        'In a cyclic quadrilateral, opposite angles sum to 180 degrees.',
        'Diagonals of a rhombus bisect each other at 90 degrees.',
        'Perpendicular lines have product of slopes m1 * m2 = -1.',
        'Use intercepts x/a + y/b = 1 for fast triangle areas with coordinate axes.'
      ],
      formulas: [
        'Regular polygon exterior angle = 360 / n',
        'Number of diagonals = n(n - 3) / 2',
        'Trapezium area = (1/2) * (sum of parallel sides) * height',
        'Distance between (x1,y1) and (x2,y2) = sqrt((x2-x1)^2 + (y2-y1)^2)'
      ],
      traps: [
        'Giving nC2 as number of diagonals without subtracting the n sides.',
        'Forgetting to divide by 2 in triangle area from intercepts.'
      ]
    }
  },
  {
    id: 'geo-mens',
    group: 'geometry',
    name: '2D & 3D Mensuration',
    subtopics: ['2D mensuration', '3D mensuration', 'Melting & recasting'],
    quickRecall: {
      points: [
        'When melting and recasting, total Volume stays conserved (surface area changes).',
        'If all linear dimensions scale by k, Area scales by k^2 and Volume scales by k^3.',
        'A cone and cylinder of same base & height have volume ratio 1 : 3.',
        'Space diagonal of a cuboid = sqrt(l^2 + b^2 + h^2).'
      ],
      formulas: [
        'Cylinder: V = pi*r^2*h,  CSA = 2*pi*r*h',
        'Cone: V = (1/3)*pi*r^2*h,  CSA = pi*r*l  (l^2 = r^2 + h^2)',
        'Sphere: V = (4/3)*pi*r^3,  SA = 4*pi*r^2',
        'Hemisphere TSA = 3*pi*r^2  (includes circular base!)'
      ],
      traps: [
        'Using 2*pi*r^2 instead of 3*pi*r^2 for total surface area of a solid hemisphere.',
        'Confusing radius with diameter in volume ratios (error by factor of 8!).'
      ]
    }
  },

  // E. MODERN MATHEMATICS (2 topics)
  {
    id: 'mm-pnc-prob',
    group: 'modern-math',
    name: 'Permutations, Combinations & Probability',
    subtopics: ['Permutations', 'Combinations', 'Basic probability', 'Conditional probability'],
    quickRecall: {
      points: [
        'Use nCr to select, then multiply by r! only if arrangement order matters.',
        'Always divide by k! for k identical objects in an arrangement.',
        'For "at least one", check whether 1 - P(none) is faster than summing cases.',
        'Circular permutations of n distinct items = (n - 1)!.',
        'Conditional probability P(A|B) shrinks the denominator to the favourable outcomes of B.'
      ],
      formulas: [
        'nPr = n! / (n-r)!;   nCr = n! / [r!(n-r)!]',
        'P(A or B) = P(A) + P(B) - P(A and B)',
        'P(A | B) = P(A and B) / P(B)'
      ],
      traps: [
        'Forgetting to divide by repeated-letter factorials inside grouped "together" blocks.',
        'Ignoring the "all of one kind" edge case in "at least k" committee problems.',
        'Using total sample space 36 instead of the conditioned subset in conditional probability.'
      ]
    }
  },
  {
    id: 'mm-sets-bin',
    group: 'modern-math',
    name: 'Set Theory, Venn Diagrams & Binomial',
    subtopics: ['Set theory', 'Venn diagrams', 'Basic binomial theorem'],
    quickRecall: {
      points: [
        'For 2-set Venn: Total - Neither = n(A) + n(B) - n(A∩B).',
        'For 3-set Venn: read carefully whether "A and B" means total overlap or "ONLY A and B".',
        'In (1 + x)^n expansions for remainders mod 100, expand only the last 2–3 low-power terms.',
        'Total subsets of a set with n elements = 2^n.'
      ],
      formulas: [
        'n(A∪B∪C) = n(A)+n(B)+n(C) - n(A∩B)-n(B∩C)-n(C∩A) + n(A∩B∩C)',
        '(a + b)^n general term: T_{r+1} = nCr * a^(n-r) * b^r',
        'Sum of binomial coefficients: nC0 + nC1 + ... + nCn = 2^n'
      ],
      traps: [
        'Subtracting "all three" twice instead of adding it back once in 3-set inclusion-exclusion.',
        'Dropping the binomial coefficient nC1 = n when checking divisibility by 100 in (10 + 1)^n.'
      ]
    }
  }
];
