// Independent physics check of the V6 original exercises.
// Each family's answer is recomputed from the numbers in the prompt with an
// independently written formula; mismatches and unchecked families are reported.
// Usage: node tools/physics-check.mjs [chapters]
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const practice = JSON.parse(readFileSync(join(root, 'data/v6/practice.json'), 'utf8'));
const chapters = (process.argv[2] || '5,6,7,8').split(',').map(Number);
const g = 10;
const nums = s => (s.match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g) || []).map(Number);
const after = (s, re) => { const m = s.match(re); if (!m) throw Error('pattern ' + re); return Number(m[1]); };
const mu = (s, k) => after(s, new RegExp('μ_?' + k + '\\s*=\\s*(\\d+(?:\\.\\d+)?)'));

// Family checkers: return the expected answer (number/boolean), or undefined if the
// prompt is outside the template (then it is listed for manual review).
export const checks = {
  'accelerated-frame': s => { const A = after(s, /right at ([\d.]+) m\/s²/); return mu(s, 'k') * g - A; },
  'windshield': s => { const A = after(s, /right at ([\d.]+) m\/s²/); return mu(s, 'k') * A - g; },
  'stacked-blocks': s => { const [m1, m2] = [after(s, /A (\d+) kg block lies/), after(s, /on a (\d+) kg block/)]; const F = after(s, /rightward (\d+) N/); return (F - mu(s, 'k') * m1 * g) / m2; },
  'friction-threshold': s => after(s, /A (\d+) kg block/) * mu(s, 's') * g,
  'accelerating-incline': s => { const A = after(s, /accelerates right at ([\d.]+) m\/s²/); return g * 0.6 - A * 0.8; },
  'connected-friction': s => { const m = s.match(/Two (\d+) kg and (\d+) kg/); const F = after(s, /horizontal (\d+) N force/); return +m[1] * F / (+m[1] + +m[2]); },
  // Chapter 6 — gravitation and orbits
  'kepler-period': s => after(s, /semimajor axis ([\d.]+) AU/) ** 1.5,
  'ellipse-geometry': s => 2 * after(s, /semimajor axis ([\d.]+) AU/) - after(s, /perihelion ([\d.]+) AU/),
  'apsis-speed': s => { const m = s.match(/distances are ([\d.]+) AU and ([\d.]+) AU/); return m[2] / m[1]; },
  'circular-orbit': s => Math.sqrt(after(s, /radius ([\d.e+]+) m/) * after(s, /gravity is ([\d.]+) m\/s²/)),
  'gravity-scaling': s => after(s, /radius r is ([\d.]+) m\/s²/) * after(s, /at r\/(\d+)/) ** 2,
  'orbit-energy': s => -0.5 * after(s, /mass (\d+) kg/) * (after(s, /speed (\d+) km\/s/) * 1e3) ** 2 / 1e6,
  'elliptic-flight': s => after(s, /speed is ([\d.]+) km\/s/) * after(s, /radius ([\d.]+) planet radii/) / after(s, /apoapsis at ([\d.]+) planet/),
  // Chapter 7 — work and power
  'dot-work': s => { const v = [...s.matchAll(/\(([^)]*)\)/g)].map(m => m[1].split(',').map(Number)); return v[0].reduce((t, a, i) => t + a * v[1][i], 0); },
  'power': s => { const v = [...s.matchAll(/\(([^)]*)\)/g)].map(m => m[1].split(',').map(Number)); return v[0].reduce((t, a, i) => t + a * v[1][i], 0); },
  'work-budget': s => { const m = after(s, /A (\d+) kg/), k = after(s, /k=(\d+)/), F = after(s, /horizontal (\d+) N/), d = after(s, /pulls it ([\d.]+) m/), u = mu(s, 'k'); return Math.sqrt(2 * (F * d - 0.5 * k * d * d - u * m * g * d) / m); },
  'variable-work': s => { const [, a, b] = s.match(/=(-?\d+)x([+-]\d+)/); const x0 = after(s, /from x=(-?[\d.]+)/), x1 = after(s, /to x=(-?[\d.]+)/); const W = x => +a * x * x / 2 + +b * x; return W(x1) - W(x0); },
  // Chapter 8 — energy
  'escape': s => Math.sqrt(2 * after(s, /radius ([\d.e+]+) m/) * after(s, /acceleration of a planet is ([\d.]+)/)),
  'spring-constraint': s => { const m = after(s, /mass (\d+) kg/), x = after(s, /x=([\d.]+) m/), v = after(s, /speed ([\d.]+) m\/s/), k = after(s, /k=(\d+)/); return 0.5 * m * v * v + 0.5 * k * (2 * x) ** 2; },
  'two-springs': s => after(s, /at x=([\d.]+) m/) * Math.sqrt(2 * after(s, /constant (\d+) N\/m/) / after(s, /A (\d+) kg/)),
  'vertical-springs': s => -2 * after(s, /A (\d+) kg/) * g / (2 * after(s, /k=(\d+)/)),
  'pendulum-energy': s => Math.sqrt(2 * g * after(s, /length ([\d.]+) m/) * after(s, /cos θ=([\d.]+)/)),
  'potential-gradient': s => { const a = after(s, /=−(\d+)x²/), x = after(s, /at \((\d+),/); return 2 * a * x; },
  'loop-contact': s => Math.sqrt(g * after(s, /radius ([\d.]+) m/)),
  'slack-string': s => Math.sqrt(g * after(s, /g×(\d+(?:\.\d+)?)/) * after(s, /length ([\d.]+) m/)),
  'spring-launch': s => { const k = after(s, /k=(\d+)/), x = after(s, /compression ([\d.]+) m/), m1 = after(s, /mass (\d+) kg left/), m2 = after(s, /and (\d+) kg right/); return Math.sqrt(k * x * x * m1 / (m2 * (m1 + m2))); },
  'collision-energy': s => { const m = s.match(/Two blocks (\d+) kg and (\d+) kg/), v = s.match(/speeds (-?\d+) and (-?\d+)/); const mu_ = m[1] * m[2] / (+m[1] + +m[2]); return 0.5 * mu_ * (v[1] - v[2]) ** 2; },
  'incline-spring-energy': s => { const m = after(s, /A (\d+) kg/), h = after(s, /height (\d+) m/), run = after(s, /run (\d+) m/), k = after(s, /spring of (\d+) N\/m/); return Math.sqrt(2 * (m * g * h - mu(s, 'k') * m * g * run) / k); },
  'hoop-energy': s => Math.sqrt(2 * g * after(s, /radius ([\d.]+) m/) * (1 + after(s, /cosθ=(-?[\d.]+)/))),
  'rolling-energy': s => Math.sqrt(2 * g * after(s, /height ([\d.]+) m/) / (1 + after(s, /I=([\d.]+)mR²/))),
};
// Hand-verified individually (heterogeneous prompts): id -> independent computation
export const manual = {
  'original-angled-pull-1': 0.5 * 5 * g / (0.8 + 0.5 * 0.6),
  'original-angled-pull-2': 6 * g / 0.5,
  'original-angled-pull-3': (50 * 0.8 - 0.2 * (100 - 50 * 0.6)) / 10,
  'original-no-slip-coupling-1': 2 * 15 / 5,
  'original-no-slip-coupling-2': (2 + 4) * (0.4 * 2 * g / 4),
  'original-no-slip-coupling-3': (1 * (12 - 3) / 3) / (1 * g),
  // conceptual True/False originals, reviewed statement by statement
  'original-weightlessness-1': true, 'original-weightlessness-2': false, 'original-weightlessness-3': true,
  'original-friction-1': false, 'original-friction-2': true, 'original-friction-3': true,
  // Chapter 6
  'original-constant-density-gravity-1': 3,              // g = (4/3)πGρR ∝ R
  'original-constant-density-gravity-2': Math.sqrt(2.5 * 2.5), // v = √(2gR), R ∝ g
  'original-constant-density-gravity-3': 8 * 0.5,        // interior g ∝ r
  'original-orbital-mass-1': true, 'original-orbital-mass-2': false, 'original-orbital-mass-3': true,
  'original-kepler-area-1': true, 'original-kepler-area-2': false, 'original-kepler-area-3': true,
  'original-orbit-classification-1': true, 'original-orbit-classification-2': true,
  'original-orbit-classification-3': 0.5 * 4 - 1 < 0,   // E/(GMm/r) = ½·(2v_c)²/(GM/r) − 1 = +1
  // Chapter 7 conceptual
  'original-friction-work-1': true, 'original-friction-work-2': false, 'original-friction-work-3': true,
  'original-constraint-work-1': true, 'original-constraint-work-2': true, 'original-constraint-work-3': false,
  'original-energy-frame-1': true, 'original-energy-frame-2': false, 'original-energy-frame-3': true,
  'original-work-sign-1': true, 'original-work-sign-2': false, 'original-work-sign-3': true,
  // Chapter 8
  'original-oscillator-energy-1': 0.5 * 2 * 9, 'original-oscillator-energy-2': 4 * Math.sqrt(0.5 / 800), 'original-oscillator-energy-3': -2 * Math.sqrt(3 / 300),
  'original-radial-escape-boost-1': Math.sqrt(2 * 16 - 16), 'original-radial-escape-boost-2': (Math.SQRT2 - 1) * 6, 'original-radial-escape-boost-3': Math.sqrt(9 + 16 - 2 * 9),
  'original-pendulum-force-1': 2 * g * 0.5 + 2 * (2 * g * 0.5), 'original-pendulum-force-2': 3 * g + 3 * 16 / 2, 'original-pendulum-force-3': g * 0.5,
  'original-spring-force-equilibrium-1': -2 * 80 * 0.25 / 2, 'original-spring-force-equilibrium-2': -4 * g / 200, 'original-spring-force-equilibrium-3': -4 * 50 * 0.4 / 5,
  'original-energy-speed-position-1': Math.sqrt(2 * (25 - 13) / 2), 'original-energy-speed-position-2': Math.sqrt(2 * (0.5 * 240 * (0.25 - 0.0625)) / 3), 'original-energy-speed-position-3': Math.sqrt(18 / 2),
  'original-conservative-force-1': true, 'original-conservative-force-2': false, 'original-conservative-force-3': false,
  'original-potential-reference-1': false, 'original-potential-reference-2': true, 'original-potential-reference-3': false,
  'original-energy-conservation-1': false, 'original-energy-conservation-2': true, 'original-energy-conservation-3': true,
  'original-equilibrium-1': true, 'original-equilibrium-2': false, 'original-equilibrium-3': false,
};

let bad = 0, ok = 0; const unchecked = [];
for (const p of practice.filter(p => chapters.includes(p.chapter))) {
  let exp = p.id in manual ? manual[p.id] : undefined;
  if (exp === undefined && checks[p.type]) { try { exp = checks[p.type](p.prompt); } catch { exp = undefined; } }
  if (exp === undefined) { unchecked.push(p.id); continue; }
  const pass = typeof exp === 'boolean' ? exp === p.answer : Math.abs(exp - p.answer) <= Math.max(1e-9, Math.abs(exp) * 1e-6);
  if (pass) ok++; else { bad++; console.log('MISMATCH', p.id, 'stored', p.answer, 'independent', exp); }
}
console.log(`chapters ${chapters}: ${ok} confirmed, ${bad} mismatched, ${unchecked.length} unchecked`);
if (unchecked.length) console.log('unchecked:', unchecked.join(' '));
process.exitCode = bad ? 1 : 0;
