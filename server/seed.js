import { db } from './db.js';

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const oirQuestions = [
  // OIR-1: Non-Verbal / Visual Reasoning
  {
    category: 'OIR-1',
    topic: 'Figure Series',
    difficulty: 1,
    question_text: 'Identify the next figure in the visual rotation sequence (A → B → C → ?).',
    svg_markup: `<svg viewBox="0 0 420 110" xmlns="http://www.w3.org/2000/svg">
      <rect x="5" y="10" width="90" height="90" rx="8" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <line x1="50" y1="55" x2="50" y2="22" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
      <polygon points="50,16 43,28 57,28" fill="#38bdf8"/>
      <circle cx="25" cy="30" r="6" fill="#10b981"/>
      <text x="50" y="95" fill="#94a3b8" font-size="11" text-anchor="middle">A</text>

      <rect x="110" y="10" width="90" height="90" rx="8" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <line x1="155" y1="55" x2="188" y2="55" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
      <polygon points="194,55 182,48 182,62" fill="#38bdf8"/>
      <circle cx="180" cy="30" r="6" fill="#10b981"/>
      <text x="155" y="95" fill="#94a3b8" font-size="11" text-anchor="middle">B</text>

      <rect x="215" y="10" width="90" height="90" rx="8" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <line x1="260" y1="55" x2="260" y2="82" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
      <polygon points="260,88 253,76 267,76" fill="#38bdf8"/>
      <circle cx="285" cy="78" r="6" fill="#10b981"/>
      <text x="260" y="95" fill="#94a3b8" font-size="11" text-anchor="middle">C</text>

      <rect x="320" y="10" width="90" height="90" rx="8" fill="#0f172a" stroke="#10b981" stroke-width="2" stroke-dasharray="5,4"/>
      <text x="365" y="62" fill="#10b981" font-size="24" font-weight="bold" text-anchor="middle">?</text>
    </svg>`,
    options: [
      'Arrow pointing Left, green dot at Bottom-Left',
      'Arrow pointing Left, green dot at Top-Left',
      'Arrow pointing Up, green dot at Bottom-Right',
      'Arrow pointing Right, green dot at Bottom-Left'
    ],
    correct_index: 0,
    explanation: 'Both the arrow and the green dot rotate 90° clockwise in each step: Top-Left → Top-Right → Bottom-Right → Bottom-Left with arrow pointing Left.'
  },
  {
    category: 'OIR-1',
    topic: 'Mirror Image',
    difficulty: 1,
    question_text: 'Which description matches the vertical mirror image (MN) of the given figure?',
    svg_markup: `<svg viewBox="0 0 260 130" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="15" width="110" height="100" rx="8" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <polygon points="45,35 45,95 95,95" fill="none" stroke="#f59e0b" stroke-width="3"/>
      <circle cx="105" cy="40" r="10" fill="#38bdf8"/>
      <line x1="45" y1="35" x2="105" y2="40" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4,3"/>
      <line x1="160" y1="10" x2="160" y2="120" stroke="#e2e8f0" stroke-width="2.5" stroke-dasharray="6,4"/>
      <text x="160" y="12" fill="#e2e8f0" font-size="10" text-anchor="middle">M</text>
      <text x="160" y="128" fill="#e2e8f0" font-size="10" text-anchor="middle">N</text>
      <text x="210" y="70" fill="#64748b" font-size="13" text-anchor="middle">Mirror</text>
    </svg>`,
    options: [
      'Right-angled triangle vertical leg on Right, blue circle at Top-Left',
      'Right-angled triangle vertical leg on Left, blue circle at Top-Right',
      'Right-angled triangle inverted at top, blue circle at Bottom-Left',
      'Right-angled triangle vertical leg on Right, blue circle at Bottom-Right'
    ],
    correct_index: 0,
    explanation: 'In a vertical mirror, left and right swap while top and bottom remain unchanged. The vertical leg moves from left to right, and the top-right circle moves to top-left.'
  },
  {
    category: 'OIR-1',
    topic: 'Odd One Out',
    difficulty: 1,
    question_text: 'Four visual tiles are shown below. Which tile is the odd one out?',
    svg_markup: `<svg viewBox="0 0 420 110" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="10" width="90" height="90" rx="8" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <polygon points="55,22 82,78 28,78" fill="none" stroke="#38bdf8" stroke-width="3"/>
      <circle cx="55" cy="60" r="4" fill="#38bdf8"/>
      <text x="55" y="95" fill="#94a3b8" font-size="11" text-anchor="middle">1 (3 sides)</text>

      <rect x="115" y="10" width="90" height="90" rx="8" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <rect x="135" y="30" width="50" height="50" fill="none" stroke="#38bdf8" stroke-width="3"/>
      <circle cx="152" cy="55" r="4" fill="#38bdf8"/><circle cx="168" cy="55" r="4" fill="#38bdf8"/>
      <text x="160" y="95" fill="#94a3b8" font-size="11" text-anchor="middle">2 (4 sides)</text>

      <rect x="220" y="10" width="90" height="90" rx="8" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <polygon points="265,24 290,44 280,76 250,76 240,44" fill="none" stroke="#38bdf8" stroke-width="3"/>
      <circle cx="255" cy="52" r="3.5" fill="#38bdf8"/><circle cx="265" cy="52" r="3.5" fill="#38bdf8"/><circle cx="275" cy="52" r="3.5" fill="#38bdf8"/>
      <text x="265" y="95" fill="#94a3b8" font-size="11" text-anchor="middle">3 (5 sides)</text>

      <rect x="325" y="10" width="90" height="90" rx="8" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <polygon points="370,22 394,38 394,66 370,82 346,66 346,38" fill="none" stroke="#38bdf8" stroke-width="3"/>
      <circle cx="358" cy="45" r="3" fill="#38bdf8"/><circle cx="370" cy="45" r="3" fill="#38bdf8"/><circle cx="382" cy="45" r="3" fill="#38bdf8"/><circle cx="364" cy="60" r="3" fill="#38bdf8"/><circle cx="376" cy="60" r="3" fill="#38bdf8"/>
      <text x="370" y="95" fill="#94a3b8" font-size="11" text-anchor="middle">4 (6 sides)</text>
    </svg>`,
    options: ['Tile 1', 'Tile 2', 'Tile 3', 'Tile 4'],
    correct_index: 3,
    explanation: 'In Tiles 1, 2, and 3, dots = (sides - 2): 3→1, 4→2, 5→3. Tile 4 has 6 sides and 5 dots instead of 4.'
  },
  {
    category: 'OIR-1',
    topic: 'Paper Folding',
    difficulty: 2,
    question_text: 'A square sheet is folded along the dashed lines (top-to-bottom, then left-to-right) and a corner notch is cut. How many holes appear when unfolded?',
    svg_markup: `<svg viewBox="0 0 360 110" xmlns="http://www.w3.org/2000/svg">
      <rect x="15" y="15" width="80" height="80" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
      <line x1="15" y1="55" x2="95" y2="55" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4,3"/>
      <text x="55" y="106" fill="#94a3b8" font-size="10" text-anchor="middle">Fold 1</text>

      <rect x="135" y="55" width="80" height="40" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
      <line x1="175" y1="55" x2="175" y2="95" stroke="#f59e0b" stroke-width="2" stroke-dasharray="4,3"/>
      <text x="175" y="106" fill="#94a3b8" font-size="10" text-anchor="middle">Fold 2</text>

      <rect x="260" y="55" width="40" height="40" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
      <circle cx="280" cy="75" r="7" fill="#020617" stroke="#10b981" stroke-width="2"/>
      <text x="280" y="106" fill="#94a3b8" font-size="10" text-anchor="middle">Punch Center</text>
    </svg>`,
    options: ['1 central hole', '2 symmetric holes', '4 symmetric holes', '8 symmetric holes'],
    correct_index: 2,
    explanation: 'Folding twice creates 4 layers. Punching the center of the folded quadrant produces 4 symmetric holes, one in each quadrant.'
  },
  {
    category: 'OIR-1',
    topic: 'Water Image',
    difficulty: 1,
    question_text: 'Find the correct water reflection (horizontal axis) of the radar symbol shown.',
    svg_markup: `<svg viewBox="0 0 260 130" xmlns="http://www.w3.org/2000/svg">
      <rect x="40" y="10" width="180" height="55" rx="6" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <polygon points="80,55 110,20 140,55" fill="#10b981"/>
      <circle cx="175" cy="28" r="8" fill="#f59e0b"/>
      <line x1="20" y1="75" x2="240" y2="75" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6,4"/>
      <text x="130" y="102" fill="#64748b" font-size="12" text-anchor="middle">Water Surface</text>
    </svg>`,
    options: [
      'Inverted green triangle pointing Down on Left, orange circle at Bottom-Right',
      'Inverted green triangle pointing Down on Right, orange circle at Top-Left',
      'Upright green triangle on Left, orange circle at Bottom-Right',
      'Inverted green triangle pointing Down on Left, orange circle at Top-Right'
    ],
    correct_index: 0,
    explanation: 'Water reflection flips top and bottom while preserving left and right. The upward triangle points downward on the left, and the top-right circle moves to bottom-right.'
  },
  {
    category: 'OIR-1',
    topic: 'Cube & Dice Net',
    difficulty: 2,
    question_text: 'When the unfolded cross net is folded into a cube, which face is opposite to the Star (★)?',
    svg_markup: `<svg viewBox="0 0 280 140" xmlns="http://www.w3.org/2000/svg">
      <rect x="100" y="10" width="38" height="38" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
      <text x="119" y="34" fill="#f8fafc" font-size="16" text-anchor="middle">★</text>
      <rect x="62" y="48" width="38" height="38" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
      <text x="81" y="72" fill="#38bdf8" font-size="16" text-anchor="middle">▲</text>
      <rect x="100" y="48" width="38" height="38" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
      <text x="119" y="72" fill="#10b981" font-size="16" text-anchor="middle">●</text>
      <rect x="138" y="48" width="38" height="38" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
      <text x="157" y="72" fill="#f59e0b" font-size="16" text-anchor="middle">■</text>
      <rect x="100" y="86" width="38" height="38" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
      <text x="119" y="110" fill="#ec4899" font-size="16" text-anchor="middle">◆</text>
      <rect x="176" y="48" width="38" height="38" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
      <text x="195" y="72" fill="#a855f7" font-size="16" text-anchor="middle">+</text>
    </svg>`,
    options: ['● (Circle)', '◆ (Diamond)', '■ (Square)', '+ (Plus)'],
    correct_index: 1,
    explanation: 'In a vertical strip of 3 faces (★, ●, ◆), alternate faces are opposite when folded. Thus ★ is opposite ◆.'
  },
  {
    category: 'OIR-1',
    topic: 'Venn Diagram',
    difficulty: 1,
    question_text: 'In the diagram: Circle = Officers, Triangle = Pilots, Square = Engineers. Which region represents Engineer Pilots who are NOT Officers?',
    svg_markup: `<svg viewBox="0 0 280 140" xmlns="http://www.w3.org/2000/svg">
      <circle cx="110" cy="65" r="45" fill="#38bdf8" fill-opacity="0.15" stroke="#38bdf8" stroke-width="2"/>
      <rect x="115" y="35" width="90" height="75" fill="#10b981" fill-opacity="0.15" stroke="#10b981" stroke-width="2"/>
      <polygon points="150,20 220,120 80,120" fill="#f59e0b" fill-opacity="0.15" stroke="#f59e0b" stroke-width="2"/>
      <text x="82" y="55" fill="#e2e8f0" font-size="12">A</text>
      <text x="132" y="65" fill="#e2e8f0" font-size="12">B</text>
      <text x="175" y="85" fill="#e2e8f0" font-size="12">C</text>
      <text x="110" y="105" fill="#e2e8f0" font-size="12">D</text>
      <text x="235" y="35" fill="#38bdf8" font-size="10">○ Officers</text>
      <text x="235" y="55" fill="#f59e0b" font-size="10">△ Pilots</text>
      <text x="235" y="75" fill="#10b981" font-size="10">□ Engineers</text>
    </svg>`,
    options: ['Region A', 'Region B', 'Region C', 'Region D'],
    correct_index: 2,
    explanation: 'Region C lies inside both the Square (Engineers) and Triangle (Pilots), and completely outside the Circle (Officers).'
  },
  {
    category: 'OIR-1',
    topic: 'Counting Figures',
    difficulty: 2,
    question_text: 'How many total triangles are present in the geometric grid below?',
    svg_markup: `<svg viewBox="0 0 240 130" xmlns="http://www.w3.org/2000/svg">
      <rect x="50" y="15" width="140" height="100" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>
      <line x1="50" y1="15" x2="190" y2="115" stroke="#38bdf8" stroke-width="2"/>
      <line x1="190" y1="15" x2="50" y2="115" stroke="#38bdf8" stroke-width="2"/>
      <line x1="120" y1="15" x2="120" y2="115" stroke="#f59e0b" stroke-width="2"/>
    </svg>`,
    options: ['8', '10', '12', '14'],
    correct_index: 2,
    explanation: 'Small triangles: 6. Medium (2-part) triangles: 2 (top/bottom halves) + 4 (left/right halves formed by diagonals) = 12 total triangles.'
  },

  // OIR-2: Spatial Matrix, Visual Patterns & Quantitative Visuals
  {
    category: 'OIR-2',
    topic: '3x3 Pattern Matrix',
    difficulty: 2,
    question_text: 'Complete the 3x3 Raven-style visual matrix by finding the rule across rows and columns.',
    svg_markup: `<svg viewBox="0 0 240 160" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#334155" stroke-width="1.5" fill="#0f172a">
        <rect x="30" y="10" width="45" height="45"/><rect x="80" y="10" width="45" height="45"/><rect x="130" y="10" width="45" height="45"/>
        <rect x="30" y="60" width="45" height="45"/><rect x="80" y="60" width="45" height="45"/><rect x="130" y="60" width="45" height="45"/>
        <rect x="30" y="110" width="45" height="45"/><rect x="80" y="110" width="45" height="45"/><rect x="130" y="110" width="45" height="45" stroke="#10b981" stroke-dasharray="4,3"/>
      </g>
      <circle cx="52" cy="32" r="8" fill="#38bdf8"/>
      <rect x="94" y="24" width="16" height="16" fill="#38bdf8"/>
      <polygon points="152,22 162,42 142,42" fill="#38bdf8"/>

      <rect x="44" y="74" width="16" height="16" fill="#f59e0b"/>
      <polygon points="102,72 112,92 92,92" fill="#f59e0b"/>
      <circle cx="152" cy="82" r="8" fill="#f59e0b"/>

      <polygon points="52,122 62,142 42,142" fill="#10b981"/>
      <circle cx="102" cy="132" r="8" fill="#10b981"/>
      <text x="152" y="139" fill="#10b981" font-size="18" font-weight="bold" text-anchor="middle">?</text>
    </svg>`,
    options: ['Green Square', 'Green Circle', 'Blue Square', 'Orange Triangle'],
    correct_index: 0,
    explanation: 'Each row has one color (Blue, Orange, Green) and each row/column contains Circle, Square, and Triangle exactly once. Missing: Green Square.'
  },
  {
    category: 'OIR-2',
    topic: 'Visual Number Grid',
    difficulty: 2,
    question_text: 'Find the missing number in the third tactical diamond using the visual pattern.',
    svg_markup: `<svg viewBox="0 0 360 120" xmlns="http://www.w3.org/2000/svg">
      <polygon points="60,15 100,60 60,105 20,60" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
      <text x="60" y="34" fill="#94a3b8" font-size="12" text-anchor="middle">4</text>
      <text x="60" y="96" fill="#94a3b8" font-size="12" text-anchor="middle">6</text>
      <text x="34" y="64" fill="#94a3b8" font-size="12" text-anchor="middle">3</text>
      <text x="86" y="64" fill="#94a3b8" font-size="12" text-anchor="middle">5</text>
      <text x="60" y="65" fill="#10b981" font-size="15" font-weight="bold" text-anchor="middle">27</text>

      <polygon points="180,15 220,60 180,105 140,60" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
      <text x="180" y="34" fill="#94a3b8" font-size="12" text-anchor="middle">7</text>
      <text x="180" y="96" fill="#94a3b8" font-size="12" text-anchor="middle">2</text>
      <text x="154" y="64" fill="#94a3b8" font-size="12" text-anchor="middle">4</text>
      <text x="206" y="64" fill="#94a3b8" font-size="12" text-anchor="middle">5</text>
      <text x="180" y="65" fill="#10b981" font-size="15" font-weight="bold" text-anchor="middle">34</text>

      <polygon points="300,15 340,60 300,105 260,60" fill="#0f172a" stroke="#10b981" stroke-width="2"/>
      <text x="300" y="34" fill="#94a3b8" font-size="12" text-anchor="middle">8</text>
      <text x="300" y="96" fill="#94a3b8" font-size="12" text-anchor="middle">5</text>
      <text x="274" y="64" fill="#94a3b8" font-size="12" text-anchor="middle">6</text>
      <text x="326" y="64" fill="#94a3b8" font-size="12" text-anchor="middle">3</text>
      <text x="300" y="65" fill="#f59e0b" font-size="16" font-weight="bold" text-anchor="middle">?</text>
    </svg>`,
    options: ['42', '48', '58', '63'],
    correct_index: 2,
    explanation: 'Rule: (Top × Bottom) + (Left × Right) = Center. Diamond 1: (4×6)+(3×5)=39. Diamond 2: (7×2)+(4×5)=34. Diamond 3: (8×5)+(6×3)=58.'
  },
  {
    category: 'OIR-2',
    topic: 'Direction Sense Map',
    difficulty: 1,
    question_text: 'A patrol starts at Base O, moves 4 km North to A, turns East for 3 km to B, then moves South 4 km to C. What is the shortest distance & direction from Base O to C?',
    svg_markup: `<svg viewBox="0 0 260 130" xmlns="http://www.w3.org/2000/svg">
      <line x1="70" y1="100" x2="70" y2="30" stroke="#38bdf8" stroke-width="3"/>
      <line x1="70" y1="30" x2="140" y2="30" stroke="#38bdf8" stroke-width="3"/>
      <line x1="140" y1="30" x2="140" y2="100" stroke="#38bdf8" stroke-width="3"/>
      <line x1="70" y1="100" x2="140" y2="100" stroke="#10b981" stroke-width="2" stroke-dasharray="5,4"/>
      <circle cx="70" cy="100" r="5" fill="#f59e0b"/><text x="55" y="105" fill="#f59e0b" font-size="11">O</text>
      <text x="55" y="28" fill="#e2e8f0" font-size="11">A</text>
      <text x="148" y="28" fill="#e2e8f0" font-size="11">B</text>
      <circle cx="140" cy="100" r="5" fill="#10b981"/><text x="150" y="105" fill="#10b981" font-size="11">C</text>
      <text x="105" y="22" fill="#94a3b8" font-size="10" text-anchor="middle">3 km</text>
      <text x="50" y="68" fill="#94a3b8" font-size="10">4 km</text>
      <text x="215" y="35" fill="#64748b" font-size="11">N ↑</text>
    </svg>`,
    options: ['3 km East', '3 km West', '5 km North-East', '4 km East'],
    correct_index: 0,
    explanation: 'North 4 km and South 4 km cancel out vertically, leaving the patrol 3 km directly East of Base O.'
  },
  {
    category: 'OIR-2',
    topic: 'Visual Analogy',
    difficulty: 2,
    question_text: 'Figure 1 transforms into Figure 2. Apply the same visual transformation to Figure 3.',
    svg_markup: `<svg viewBox="0 0 380 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="15" width="70" height="70" rx="6" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <circle cx="45" cy="50" r="20" fill="none" stroke="#38bdf8" stroke-width="3"/>
      <rect x="37" y="42" width="16" height="16" fill="#38bdf8"/>
      <text x="95" y="55" fill="#94a3b8" font-size="18">→</text>
      <rect x="110" y="15" width="70" height="70" rx="6" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <rect x="125" y="30" width="40" height="40" fill="none" stroke="#38bdf8" stroke-width="3"/>
      <circle cx="145" cy="50" r="10" fill="#38bdf8"/>
      <text x="195" y="55" fill="#f59e0b" font-size="16">::</text>
      <rect x="215" y="15" width="70" height="70" rx="6" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <polygon points="250,25 275,70 225,70" fill="none" stroke="#10b981" stroke-width="3"/>
      <circle cx="250" cy="55" r="8" fill="#10b981"/>
      <text x="298" y="55" fill="#94a3b8" font-size="18">→</text>
      <rect x="315" y="15" width="55" height="70" rx="6" fill="#0f172a" stroke="#10b981" stroke-width="2" stroke-dasharray="4,3"/>
      <text x="342" y="56" fill="#10b981" font-size="20" text-anchor="middle">?</text>
    </svg>`,
    options: [
      'Large outline Circle with small filled Triangle inside',
      'Large filled Triangle with small outline Circle inside',
      'Large outline Square with small filled Circle inside',
      'Large outline Triangle with small outline Circle inside'
    ],
    correct_index: 0,
    explanation: 'The outer outline shape and inner filled shape swap sizes and roles: outer Triangle + inner Circle becomes outer outline Circle + inner filled Triangle.'
  },
  {
    category: 'OIR-2',
    topic: 'Clock Angle Visual',
    difficulty: 2,
    question_text: 'What is the smaller angle between the hour and minute hands at 03:30?',
    svg_markup: `<svg viewBox="0 0 180 120" xmlns="http://www.w3.org/2000/svg">
      <circle cx="90" cy="60" r="48" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>
      <text x="90" y="24" fill="#94a3b8" font-size="10" text-anchor="middle">12</text>
      <text x="128" y="64" fill="#94a3b8" font-size="10" text-anchor="middle">3</text>
      <text x="90" y="102" fill="#94a3b8" font-size="10" text-anchor="middle">6</text>
      <text x="52" y="64" fill="#94a3b8" font-size="10" text-anchor="middle">9</text>
      <line x1="90" y1="60" x2="90" y2="96" stroke="#10b981" stroke-width="3" stroke-linecap="round"/>
      <line x1="90" y1="60" x2="116" y2="68" stroke="#f59e0b" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="90" cy="60" r="3.5" fill="#e2e8f0"/>
    </svg>`,
    options: ['60°', '75°', '90°', '105°'],
    correct_index: 1,
    explanation: 'At 03:30, the minute hand is at 180° (6) and the hour hand is halfway between 3 and 4 at 105°. Angle = 180° - 105° = 75°.'
  },
  {
    category: 'OIR-2',
    topic: 'Visual Coding Table',
    difficulty: 1,
    question_text: 'Using the tactical symbol key, decode the 3-symbol signal: ▲ ★ ■.',
    svg_markup: `<svg viewBox="0 0 320 110" xmlns="http://www.w3.org/2000/svg">
      <rect x="10" y="15" width="300" height="80" rx="8" fill="#0f172a" stroke="#334155" stroke-width="2"/>
      <text x="55" y="45" fill="#38bdf8" font-size="15" text-anchor="middle">● = 2</text>
      <text x="125" y="45" fill="#10b981" font-size="15" text-anchor="middle">▲ = 5</text>
      <text x="195" y="45" fill="#f59e0b" font-size="15" text-anchor="middle">■ = 8</text>
      <text x="265" y="45" fill="#ec4899" font-size="15" text-anchor="middle">★ = 3</text>
      <text x="160" y="78" fill="#e2e8f0" font-size="13" text-anchor="middle">Signal = (▲ × ★) + ■</text>
    </svg>`,
    options: ['19', '23', '26', '31'],
    correct_index: 1,
    explanation: '(▲ × ★) + ■ = (5 × 3) + 8 = 15 + 8 = 23.'
  }
];

// Fix Diamond 1 center value in Visual Number Grid to 39 so math is exact
oirQuestions[8].svg_markup = oirQuestions[8].svg_markup.replace('>27<', '>39<');

const picturePrompts = [
  {
    test_type: 'BOTH',
    title: 'Flooded Village Evacuation',
    theme_hint: 'Rising river water near a bridge, two figures helping a villager with supplies',
    difficulty: 1,
    svg_markup: `<svg viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sky1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#94a3b8"/></linearGradient>
      </defs>
      <rect width="480" height="300" fill="url(#sky1)"/>
      <path d="M0,190 Q120,175 240,195 T480,185 L480,300 L0,300 Z" fill="#1e293b"/>
      <path d="M0,220 Q90,210 180,225 T360,215 T480,225" stroke="#cbd5e1" stroke-width="2" fill="none" opacity="0.5"/>
      <rect x="30" y="135" width="75" height="55" fill="#0f172a"/>
      <polygon points="22,135 67,100 112,135" fill="#0f172a"/>
      <path d="M160,210 L260,185 L270,225 L150,235 Z" fill="#0f172a"/>
      <circle cx="195" cy="175" r="10" fill="#020617"/>
      <rect x="188" y="185" width="14" height="25" rx="4" fill="#020617"/>
      <circle cx="235" cy="170" r="10" fill="#020617"/>
      <rect x="228" y="180" width="14" height="28" rx="4" fill="#020617"/>
      <line x1="200" y1="192" x2="230" y2="188" stroke="#e2e8f0" stroke-width="3"/>
      <circle cx="380" cy="70" r="24" fill="#e2e8f0" opacity="0.3"/>
    </svg>`
  },
  {
    test_type: 'BOTH',
    title: 'Mountain Ridge Rescue',
    theme_hint: 'Steep rocky trail, one trekker seated holding ankle while companion signals or assists',
    difficulty: 1,
    svg_markup: `<svg viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg">
      <rect width="480" height="300" fill="#64748b"/>
      <polygon points="0,300 140,90 290,300" fill="#334155"/>
      <polygon points="180,300 350,60 480,270 480,300" fill="#1e293b"/>
      <path d="M40,290 L210,200 L330,220 L460,290" stroke="#0f172a" stroke-width="18" fill="none"/>
      <circle cx="205" cy="172" r="11" fill="#020617"/>
      <path d="M195,184 L218,184 L225,212 L190,212 Z" fill="#020617"/>
      <circle cx="260" cy="155" r="11" fill="#020617"/>
      <rect x="252" y="167" width="16" height="36" rx="4" fill="#020617"/>
      <line x1="252" y1="178" x2="220" y2="195" stroke="#020617" stroke-width="5"/>
      <line x1="268" y1="175" x2="295" y2="145" stroke="#020617" stroke-width="4"/>
    </svg>`
  },
  {
    test_type: 'BOTH',
    title: 'Evening Community Study',
    theme_hint: 'Young leader teaching a small group under a lantern/lamp in a modest room',
    difficulty: 1,
    svg_markup: `<svg viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg">
      <rect width="480" height="300" fill="#1e293b"/>
      <rect x="40" y="40" width="400" height="220" fill="#334155"/>
      <rect x="190" y="65" width="110" height="70" fill="#0f172a" stroke="#94a3b8" stroke-width="3"/>
      <circle cx="245" cy="40" r="16" fill="#fde68a" opacity="0.5"/>
      <circle cx="145" cy="135" r="13" fill="#020617"/>
      <rect x="133" y="150" width="24" height="65" rx="5" fill="#020617"/>
      <line x1="155" y1="160" x2="195" y2="120" stroke="#020617" stroke-width="5"/>
      <circle cx="280" cy="190" r="11" fill="#0f172a"/>
      <rect x="268" y="202" width="24" height="45" rx="4" fill="#0f172a"/>
      <circle cx="340" cy="190" r="11" fill="#0f172a"/>
      <rect x="328" y="202" width="24" height="45" rx="4" fill="#0f172a"/>
    </svg>`
  },
  {
    test_type: 'TAT',
    title: 'Railway Platform Urgency',
    theme_hint: 'Train at platform, figure running near luggage or helping an elderly passenger',
    difficulty: 1,
    svg_markup: `<svg viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg">
      <rect width="480" height="300" fill="#475569"/>
      <rect x="0" y="205" width="480" height="95" fill="#1e293b"/>
      <rect x="20" y="85" width="250" height="115" rx="8" fill="#0f172a"/>
      <rect x="40" y="105" width="45" height="35" fill="#94a3b8" opacity="0.6"/>
      <rect x="105" y="105" width="45" height="35" fill="#94a3b8" opacity="0.6"/>
      <rect x="170" y="105" width="45" height="35" fill="#94a3b8" opacity="0.6"/>
      <circle cx="325" cy="155" r="12" fill="#020617"/>
      <path d="M315,169 L338,169 L345,215 L308,215 Z" fill="#020617"/>
      <circle cx="375" cy="175" r="10" fill="#020617"/>
      <path d="M365,187 L386,187 L390,220 L360,220 Z" fill="#020617"/>
      <rect x="395" y="200" width="28" height="22" fill="#0f172a"/>
    </svg>`
  },
  {
    test_type: 'TAT',
    title: 'Workshop Prototype',
    theme_hint: 'Two figures examining a blueprint/machine in a dimly lit technical workshop',
    difficulty: 2,
    svg_markup: `<svg viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg">
      <rect width="480" height="300" fill="#1e293b"/>
      <rect x="110" y="180" width="260" height="20" fill="#0f172a"/>
      <rect x="130" y="200" width="16" height="80" fill="#0f172a"/>
      <rect x="334" y="200" width="16" height="80" fill="#0f172a"/>
      <rect x="195" y="140" width="90" height="40" fill="#475569" stroke="#cbd5e1" stroke-width="2"/>
      <circle cx="165" cy="125" r="13" fill="#020617"/>
      <rect x="153" y="140" width="24" height="50" rx="4" fill="#020617"/>
      <circle cx="315" cy="125" r="13" fill="#020617"/>
      <rect x="303" y="140" width="24" height="50" rx="4" fill="#020617"/>
      <circle cx="240" cy="45" r="22" fill="#e2e8f0" opacity="0.35"/>
    </svg>`
  },
  {
    test_type: 'TAT',
    title: 'Sports Field Setback',
    theme_hint: 'Athlete on the ground near a goalpost, teammate extending a hand',
    difficulty: 1,
    svg_markup: `<svg viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg">
      <rect width="480" height="300" fill="#64748b"/>
      <rect x="0" y="200" width="480" height="100" fill="#334155"/>
      <line x1="60" y1="110" x2="60" y2="205" stroke="#cbd5e1" stroke-width="4"/>
      <line x1="60" y1="110" x2="140" y2="110" stroke="#cbd5e1" stroke-width="4"/>
      <circle cx="220" cy="215" r="11" fill="#020617"/>
      <rect x="200" y="226" width="45" height="16" rx="5" fill="#020617"/>
      <circle cx="285" cy="160" r="12" fill="#020617"/>
      <rect x="275" y="174" width="20" height="44" rx="4" fill="#020617"/>
      <line x1="275" y1="186" x2="235" y2="215" stroke="#020617" stroke-width="5"/>
    </svg>`
  },
  {
    test_type: 'TAT',
    title: 'Command Map Briefing',
    theme_hint: 'Three figures gathered around a terrain map table planning an operation',
    difficulty: 2,
    svg_markup: `<svg viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg">
      <rect width="480" height="300" fill="#1e293b"/>
      <polygon points="120,185 360,185 390,235 90,235" fill="#475569" stroke="#94a3b8" stroke-width="2"/>
      <circle cx="135" cy="135" r="12" fill="#020617"/>
      <rect x="123" y="149" width="24" height="46" rx="4" fill="#020617"/>
      <circle cx="240" cy="120" r="13" fill="#020617"/>
      <rect x="227" y="135" width="26" height="50" rx="4" fill="#020617"/>
      <circle cx="345" cy="135" r="12" fill="#020617"/>
      <rect x="333" y="149" width="24" height="46" rx="4" fill="#020617"/>
    </svg>`
  },
  {
    test_type: 'TAT',
    title: 'Blank Slide (Self Imagination)',
    theme_hint: 'Classic SSB 12th TAT Blank Slide — imagine your own positive, realistic, action-oriented story',
    difficulty: 3,
    svg_markup: `<svg viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg">
      <rect width="480" height="300" fill="#e2e8f0"/>
      <text x="240" y="145" fill="#94a3b8" font-size="16" text-anchor="middle" font-family="sans-serif">BLANK SLIDE</text>
      <text x="240" y="170" fill="#cbd5e1" font-size="12" text-anchor="middle" font-family="sans-serif">Create your own story</text>
    </svg>`
  }
];

const watWords = [
  ['COURAGE', 1, 'OLQ'], ['LEADER', 1, 'OLQ'], ['TEAM', 1, 'Social'], ['DUTY', 1, 'OLQ'],
  ['HELP', 1, 'Social'], ['PLAN', 1, 'Planning'], ['FRIEND', 1, 'Social'], ['WORK', 1, 'Effort'],
  ['SUCCESS', 1, 'Achievement'], ['HONEST', 1, 'Integrity'], ['DISCIPLINE', 1, 'OLQ'], ['TRUST', 1, 'Social'],
  ['RESPONSIBILITY', 1, 'OLQ'], ['GOAL', 1, 'Planning'], ['ENERGY', 1, 'Stamina'], ['COUNTRY', 1, 'Patriotism'],
  ['CHALLENGE', 2, 'Resilience'], ['RISK', 2, 'Courage'], ['FAILURE', 2, 'Resilience'], ['FEAR', 2, 'Courage'],
  ['STRUGGLE', 2, 'Perseverance'], ['CRITICISM', 2, 'Adaptability'], ['DECISION', 2, 'OLQ'], ['CHANGE', 2, 'Adaptability'],
  ['MISTAKE', 2, 'Learning'], ['PRESSURE', 2, 'Composure'], ['COMPETITION', 2, 'Drive'], ['OBSTACLE', 2, 'Initiative'],
  ['ALONE', 2, 'Self-Reliance'], ['DELAY', 2, 'Planning'], ['DEFEAT', 2, 'Resilience'], ['DOUBT', 2, 'Confidence'],
  ['CRISIS', 3, 'Composure'], ['WAR', 3, 'Duty'], ['ENEMY', 3, 'Strategy'], ['SACRIFICE', 3, 'Duty'],
  ['BLOOD', 3, 'Service'], ['DARK', 3, 'Optimism'], ['BROKEN', 3, 'Repair'], ['LONELY', 3, 'Social'],
  ['ANGER', 3, 'Control'], ['BLAME', 3, 'Accountability'], ['DANGER', 3, 'Courage'], ['LOST', 3, 'Navigation'],
  ['POOR', 3, 'Empathy'], ['WEAK', 3, 'Strength'], ['DIFFICULT', 3, 'Determination'], ['IMPOSSIBLE', 3, 'Determination'],
  ['CHARACTER', 1, 'Integrity'], ['SERVICE', 1, 'Duty'], ['COMMAND', 2, 'Leadership'], ['UNITY', 1, 'Social'],
  ['INITIATIVE', 1, 'OLQ'], ['SPEED', 1, 'Action'], ['SOLUTION', 1, 'Reasoning'], ['GUIDE', 1, 'Leadership'],
  ['PEACE', 1, 'Harmony'], ['FUTURE', 1, 'Vision'], ['STRENGTH', 1, 'Stamina'], ['LOYALTY', 1, 'Integrity']
];

const srtSituations = [
  ['While travelling in a train, you notice smoke coming out of the adjacent compartment.', 1, 'Initiative & Presence of Mind'],
  ['Your team captain falls ill a day before the inter-college finals and the team is demoralized.', 1, 'Leadership & Motivation'],
  ['You find a wallet containing ₹15,000 and an ID card near a busy bus stand.', 1, 'Integrity'],
  ['Heavy rain floods the street outside your hostel just before your morning semester exam.', 1, 'Planning & Determination'],
  ['During a group trek, one of your friends twists an ankle 5 km away from the base camp.', 1, 'Caring & Resourcefulness'],
  ['You are organizing a college blood donation camp and the medical team gets delayed by 2 hours.', 1, 'Organizing Ability'],
  ['Your younger brother is refusing to study due to fear of failing mathematics.', 1, 'Empathy & Guidance'],
  ['While cycling home at night, you see a motorcyclist skid and fall on a deserted road.', 1, 'Courage & Social Responsibility'],
  ['Two of your close friends in the hostel have a heated argument over room duties.', 2, 'Conflict Resolution'],
  ['You are appointed mess secretary and students complain about food quality within a limited budget.', 2, 'Resource Management'],
  ['During a power outage in your colony, an elderly neighbor needs oxygen support.', 2, 'Quick Action & Cooperation'],
  ['You notice a junior colleague being unfairly blamed for a mistake made by a senior.', 2, 'Moral Courage'],
  ['Your project partner drops out two days before the final submission deadline.', 2, 'Self-Reliance & Perseverance'],
  ['While swimming at a river picnic, you see a child struggling in a strong current.', 2, 'Courage & Calculation'],
  ['You reach the railway station and realize your wallet is missing 15 minutes before departure.', 2, 'Composure'],
  ['In a group discussion, two members keep shouting and not letting others speak.', 2, 'Tact & Leadership'],
  ['You are lost in a hilly forest area with your phone battery at 5% as dusk approaches.', 3, 'Survival & Calmness'],
  ['A fire breaks out in the kitchen of a crowded community function you are attending.', 3, 'Crisis Management'],
  ['You are leading a relief team to a village where locals are initially suspicious of outsiders.', 3, 'Social Adaptability'],
  ['Your commanding officer gives an order you realize is based on outdated map coordinates.', 3, 'Tactful Communication & Duty'],
  ['During an SSB outdoor task, a teammate freezes on a high obstacle due to fear of heights.', 2, 'Team Spirit'],
  ['You discover that a close friend has been leaking exam questions.', 3, 'Integrity & Firmness'],
  ['Your parents want you to join a stable corporate job, while you are committed to the Armed Forces.', 2, 'Conviction & Respect'],
  ['You miss your connecting bus in an unfamiliar town late at night with limited cash.', 2, 'Adaptability'],
  ['A rumour spreads in your college hostel causing panic among first-year students.', 2, 'Reasoning & Leadership']
];

export function seedDatabase() {
  // Seed default settings if missing
  const existingStart = db.prepare('SELECT value FROM settings WHERE key = ?').get('start_date');
  if (!existingStart) {
    db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)').run('start_date', todayKey());
    db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)').run('week_override', 'auto');
    db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)').run('target_entry', 'CDS / AFCAT');
  }

  const oirCount = db.prepare('SELECT COUNT(*) as c FROM oir_questions').get().c;
  if (oirCount === 0) {
    const insertOir = db.prepare(`
      INSERT INTO oir_questions (category, topic, difficulty, question_text, svg_markup, options_json, correct_index, explanation)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const q of oirQuestions) {
      insertOir.run(
        q.category,
        q.topic,
        q.difficulty,
        q.question_text,
        q.svg_markup,
        JSON.stringify(q.options),
        q.correct_index,
        q.explanation
      );
    }
  }

  const picCount = db.prepare('SELECT COUNT(*) as c FROM picture_prompts').get().c;
  if (picCount === 0) {
    const insertPic = db.prepare(`
      INSERT INTO picture_prompts (test_type, title, theme_hint, svg_markup, difficulty)
      VALUES (?, ?, ?, ?, ?)
    `);
    for (const p of picturePrompts) {
      insertPic.run(p.test_type, p.title, p.theme_hint, p.svg_markup, p.difficulty);
    }
  }

  const watCount = db.prepare('SELECT COUNT(*) as c FROM wat_words').get().c;
  if (watCount === 0) {
    const insertWat = db.prepare('INSERT OR IGNORE INTO wat_words (word, difficulty, category) VALUES (?, ?, ?)');
    for (const [word, diff, cat] of watWords) {
      insertWat.run(word, diff, cat);
    }
  }

  const srtCount = db.prepare('SELECT COUNT(*) as c FROM srt_situations').get().c;
  if (srtCount === 0) {
    const insertSrt = db.prepare('INSERT OR IGNORE INTO srt_situations (situation, difficulty, olq_focus) VALUES (?, ?, ?)');
    for (const [sit, diff, olq] of srtSituations) {
      insertSrt.run(sit, diff, olq);
    }
  }
}
