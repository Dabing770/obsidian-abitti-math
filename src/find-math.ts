export interface MathRange {
	/** Offset of the opening `$` or `$$`. */
	from: number;
	/** Offset just after the closing `$` or `$$`. */
	to: number;
	latex: string;
	display: boolean;
}

// $$...$$ (may span lines) or $...$ on one line, with no space just inside the dollars.
const MATH_RE = /(?<!\\)\$\$([\s\S]*?)\$\$|(?<![\\$])\$(?![\s$])((?:\\[^\n]|[^$\\\n])*?)(?<![\s\\])\$/g;

export function findAllMath(text: string): MathRange[] {
	const out: MathRange[] = [];
	MATH_RE.lastIndex = 0;
	let m: RegExpExecArray | null;
	while ((m = MATH_RE.exec(text)) !== null) {
		const display = m[1] !== undefined;
		out.push({
			from: m.index,
			to: m.index + m[0].length,
			latex: (display ? m[1] : m[2]).trim(),
			display,
		});
	}
	return out;
}

/** The equation whose inside holds `pos`; a caret right before or after it does not count. */
export function findMathAt(text: string, pos: number): MathRange | null {
	for (const r of findAllMath(text)) {
		if (r.from < pos && pos < r.to) return r;
		if (r.from >= pos) break;
	}
	return null;
}

/** The equation that starts at or covers `pos`, the edges included (for clicks on rendered math). */
export function findMathNear(text: string, pos: number): MathRange | null {
	for (const r of findAllMath(text)) {
		if (r.from <= pos && pos <= r.to) return r;
		if (r.from > pos) break;
	}
	return null;
}

/** Turn editor LaTeX into the Markdown that stands for the equation. */
export function wrapMath(latex: string, display: boolean): string {
	if (display) {
		const body = latex.trim();
		return body.includes('\n') ? `$$\n${body}\n$$` : `$$${body}$$`;
	}
	// Inline math must stay on one line and cannot start or end with a space.
	const body = latex
		.replace(/\s*\n\s*/g, ' ')
		.replace(/^(?:\s|\\ )+/, '')
		.replace(/(?:\s|\\ )+$/, '');
	return body ? `$${body}$` : '';
}
