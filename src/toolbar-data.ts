// Character and command lists follow the Abitti / Digabi math editor
// (github.com/digabi/rich-text-editor, MIT): src/specialCharacters.ts and
// src/latexCommandsWithSvg.ts.

import type { MathField } from './mathquill';

export interface SpecialChar {
	char: string;
	latex?: string;
	popular?: boolean;
}

export interface CharGroup {
	label: string;
	chars: SpecialChar[];
}

const c = (char: string, latex?: string, popular = false): SpecialChar => ({ char, latex, popular });

export const CHAR_GROUPS: CharGroup[] = [
	{
		label: 'Perusmerkit ja kreikkalaiset aakkoset',
		chars: [
			c('°', '^{\\circ}', true), c('·', '\\cdot', true), c('×', '\\times', true), c('±', '\\pm', true),
			c('∞', '\\infty', true), c('²', '^2', true), c('³', '^3', true), c('½', '\\frac{1}{2}', true),
			c('⅓', '\\frac{1}{3}', true), c('π', '\\pi', true), c('‰', '‰', true), c('α', '\\alpha', true),
			c('β', '\\beta', true), c('Γ', '\\Gamma'), c('γ', '\\gamma'), c('Δ', '\\Delta'), c('δ', '\\delta'),
			c('ε', '\\varepsilon'), c('ζ', '\\zeta'), c('η', '\\eta'), c('θ', '\\theta'), c('ϑ', '\\vartheta'),
			c('ι', '\\iota'), c('κ', '\\kappa'), c('Λ', '\\Lambda'), c('λ', '\\lambda'), c('µ', '\\mu'),
			c('ν', '\\nu'), c('Ξ', '\\Xi'), c('ξ', '\\xi'), c('Π', '\\Pi'), c('ρ', '\\rho'), c('Σ', '\\Sigma'),
			c('σ', '\\sigma'), c('τ', '\\tau'), c('Υ', '\\Upsilon'), c('υ', '\\upsilon'), c('Φ', '\\Phi'),
			c('ϕ', '\\phi'), c('χ', '\\chi'), c('Ψ', '\\Psi'), c('ψ', '\\psi'), c('Ω', '\\Omega'),
			c('ω', '\\omega'), c('∂', '\\partial'), c('φ', '\\varphi'),
		],
	},
	{
		label: 'Algebra',
		chars: [
			c('≠', '\\neq', true), c('≈', '\\approx', true), c('≤', '\\leq', true), c('≥', '\\geq'),
			c('<', '<'), c('>', '>'), c('∼', '\\sim'), c('≡', '\\equiv'), c('≢', '\\not\\equiv'),
			c('∘', '\\circ'), c('…', '\\ldots'), c('∝', '\\propto'),
		],
	},
	{
		label: 'Geometria ja vektorioppi',
		chars: [
			c('∢', '\\sphericalangle', true), c('|', '\\mid', true), c('‖', '\\parallel', true),
			c('⇌', '\\rightleftharpoons'), c('⇅', '\\updownarrows'), c('∠', '\\angle'), c('↑', '\\uparrow'),
			c('↗', '\\nearrow'), c('↘', '\\searrow'), c('↓', '\\downarrow'), c('↔', '\\leftrightarrow'),
			c('⊥', '\\perp'),
		],
	},
	{
		label: 'Logiikka ja joukko-oppi',
		chars: [
			c('→', '\\rightarrow', true), c('⇒', '\\Rightarrow', true), c('⇔', '\\Leftrightarrow', true),
			c('∈', '\\in', true), c('ℤ', '\\mathbb{Z}', true), c('ℝ', '\\mathbb{R}', true), c('∃', '\\exists'),
			c('∀', '\\forall'), c('ℕ', '\\mathbb{N}'), c('ℚ', '\\mathbb{Q}'), c('∩', '\\cap'), c('∪', '\\cup'),
			c('∖', '\\setminus'), c('⊂', '\\subset'), c('⊄', '\\not\\subset'), c('∉', '\\notin'),
			c('∅', '\\varnothing'), c('∧', '\\wedge'), c('∨', '\\vee'), c('¬', '\\neg'), c('∇', '\\nabla'),
		],
	},
];

export interface LatexCommand {
	/** Shown on the button, rendered with MathJax; □ marks an empty slot. */
	label: string;
	title: string;
	insert: (mq: MathField) => void;
}

const cmd = (name: string) => (mq: MathField) => mq.cmd(name);
const write = (latex: string) => (mq: MathField) => mq.write(latex);
const typed = (text: string) => (mq: MathField) => mq.typedText(text);

export const LATEX_COMMANDS: LatexCommand[] = [
	{ label: '\\sqrt{\\square}', title: '\\sqrt', insert: cmd('\\sqrt') },
	{ label: 'x^{\\square}', title: '^', insert: cmd('^') },
	{ label: '\\frac{\\square}{\\square}', title: '\\frac', insert: cmd('\\frac') },
	{ label: '\\int_{\\square}^{\\square}', title: '\\int', insert: cmd('\\int') },
	{
		label: '\\lim_{\\square}', title: '\\lim',
		insert: (mq) => { mq.cmd('\\lim'); mq.cmd('_'); },
	},
	{ label: '\\overrightarrow{\\square}', title: '\\overrightarrow', insert: cmd('\\overrightarrow') },
	{ label: '\\overleftarrow{\\square}', title: '\\overleftarrow', insert: cmd('\\overleftarrow') },
	{ label: '\\sin', title: '\\sin', insert: cmd('\\sin') },
	{ label: '\\cos', title: '\\cos', insert: cmd('\\cos') },
	{ label: '\\tan', title: '\\tan', insert: cmd('\\tan') },
	{ label: '\\left|\\square\\right|', title: '|', insert: typed('|') },
	{ label: '\\left(\\square\\right)', title: '(', insert: typed('(') },
	{ label: '\\left[\\square\\right]', title: '[', insert: typed('[') },
	{
		label: ']\\square]', title: ']x]',
		insert: (mq) => { mq.write(']]'); mq.keystroke('Left'); },
	},
	{
		label: ']\\square[', title: ']x[',
		insert: (mq) => { mq.write(']['); mq.keystroke('Left'); },
	},
	{
		label: '[\\square[', title: '[x[',
		insert: (mq) => { mq.write('[['); mq.keystroke('Left'); },
	},
	{ label: '\\begin{cases}\\square\\\\\\square\\end{cases}', title: '\\cases', insert: cmd('\\cases') },
	{ label: '\\begin{matrix}\\square&\\square\\\\\\square&\\square\\end{matrix}', title: '\\matrix', insert: cmd('\\matrix') },
	{ label: '\\binom{\\square}{\\square}', title: '\\binom', insert: cmd('\\binom') },
	{ label: '\\sqrt[\\square]{\\square}', title: '\\nthroot', insert: cmd('\\nthroot') },
	{ label: 'x_{\\square}', title: '_', insert: cmd('_') },
	{ label: '\\sum_{\\square}^{\\square}', title: '\\sum', insert: cmd('\\sum') },
	{
		label: '\\lim_{x\\rightarrow\\infty}', title: '\\lim_{x\\rightarrow\\infty}',
		insert: write('\\lim_{x\\rightarrow\\infty}'),
	},
	{ label: '\\underrightarrow{\\square}', title: '\\underrightarrow', insert: cmd('\\underrightarrow') },
	{ label: '\\overline{\\square}', title: '\\overline', insert: cmd('\\overline') },
	{ label: '\\bar{\\text{i}}', title: '\\bar{\\text{i}}', insert: write('\\bar{\\text{i}}') },
	{ label: '\\bar{\\text{j}}', title: '\\bar{\\text{j}}', insert: write('\\bar{\\text{j}}') },
	{ label: '\\bar{\\text{k}}', title: '\\bar{\\text{k}}', insert: write('\\bar{\\text{k}}') },
	{ label: '\\mathrm{T}', title: '\\mathrm', insert: cmd('\\mathrm') },
];
