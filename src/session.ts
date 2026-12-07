import { finishRenderMath, renderMath } from 'obsidian';
import type { EditorView } from '@codemirror/view';
import { MQ, type MathField } from './mathquill';
import { wrapMath } from './find-math';
import { CHAR_GROUPS, LATEX_COMMANDS } from './toolbar-data';

export type CloseWhere = 'after' | 'after-plain' | 'before' | 'stay';

export interface SessionStart {
	view: EditorView;
	/** Where the equation's Markdown starts. */
	from: number;
	/** Where it ends now (== from for a new equation). */
	to: number;
	latex: string;
	display: boolean;
}

export interface SessionHost {
	onClosed(session: EquationSession): void;
	/** Enter in the visual field: open a new equation on the next line. */
	openOnNextLine(view: EditorView, pos: number): void;
	showAllChars: boolean;
	saveShowAllChars(value: boolean): void;
}

let labelCache: Map<string, HTMLElement> | null = null;

function renderLabel(latex: string): HTMLElement {
	labelCache ??= new Map();
	let el = labelCache.get(latex);
	if (!el) {
		el = renderMath(latex, false);
		labelCache.set(latex, el);
	}
	return el.cloneNode(true) as HTMLElement;
}

export class EquationSession {
	readonly view: EditorView;
	private from: number;
	private to: number;
	private latex: string;
	private readonly display: boolean;

	private readonly root: HTMLElement;
	private readonly mq: MathField;
	private readonly textarea: HTMLTextAreaElement;
	private readonly errorEl: HTMLElement;
	private readonly charsEl: HTMLElement;
	private syncing = false;
	private closed = false;

	private undoStack: string[] = [];
	private redoStack: string[] = [];

	private readonly cleanups: (() => void)[] = [];

	constructor(start: SessionStart, private readonly host: SessionHost) {
		this.view = start.view;
		this.from = start.from;
		this.to = start.to;
		this.latex = start.latex;
		this.display = start.display;

		const doc = this.view.dom.ownerDocument;
		this.root = doc.body.createDiv({ cls: 'abitti-math-editor' });
		this.root.setAttr('data-testid', 'equation-editor');

		// Toolbar: special characters, then LaTeX commands.
		const toolbar = this.root.createDiv({ cls: 'abitti-math-toolbar' });
		this.charsEl = toolbar.createDiv({ cls: 'abitti-math-chars' });
		this.renderChars();
		const cmds = toolbar.createDiv({ cls: 'abitti-math-commands' });
		for (const command of LATEX_COMMANDS) {
			const b = cmds.createEl('button', { cls: 'abitti-math-btn abitti-math-cmd', attr: { title: command.title, type: 'button' } });
			b.appendChild(renderLabel(command.label));
			this.onButton(b, () => {
				command.insert(this.mq);
				this.mq.focus();
			});
		}
		finishRenderMath();

		// The two editing fields, side by side as in Abitti.
		const fields = this.root.createDiv({ cls: 'abitti-math-fields' });
		const mqEl = fields.createSpan({ cls: 'abitti-math-visual' });
		this.textarea = fields.createEl('textarea', {
			cls: 'abitti-math-latex',
			attr: { rows: '1', placeholder: 'LaTeΧ', spellcheck: 'false' },
		});
		this.errorEl = this.root.createDiv({ cls: 'abitti-math-error' });

		this.mq = MQ.MathField(mqEl, {
			handlers: {
				edit: () => {
					if (this.syncing) return;
					this.setLatex(this.mq.latex(), 'visual');
				},
				enter: () => this.onEnter(),
			},
		});
		this.syncing = true;
		this.mq.latex(this.latex);
		this.syncing = false;
		this.textarea.value = this.latex;
		this.checkVisual();
		this.autosize();

		this.textarea.addEventListener('input', () => this.setLatex(this.textarea.value, 'latex'));
		this.root.addEventListener('keydown', (e) => this.onKeyDown(e));
		this.root.addEventListener('focusout', (e) => this.onFocusOut(e));

		const reposition = () => this.position();
		this.view.scrollDOM.addEventListener('scroll', reposition, { passive: true });
		const win = doc.defaultView ?? window;
		win.addEventListener('resize', reposition);
		this.cleanups.push(() => {
			this.view.scrollDOM.removeEventListener('scroll', reposition);
			win.removeEventListener('resize', reposition);
		});

		this.position();
		this.mq.focus();
		this.mq.moveToRightEnd();
	}

	isClosed(): boolean {
		return this.closed;
	}

	// ---- toolbar ---------------------------------------------------------

	private renderChars(): void {
		this.charsEl.empty();
		const showAll = this.host.showAllChars;
		const groups = showAll
			? CHAR_GROUPS
			: [{ label: '', chars: CHAR_GROUPS.flatMap((g) => g.chars.filter((ch) => ch.popular)) }];
		const row = this.charsEl.createDiv({ cls: 'abitti-math-char-groups' });
		for (const group of groups) {
			const g = row.createDiv({ cls: 'abitti-math-char-group' });
			if (group.label) g.setAttr('title', group.label);
			for (const ch of group.chars) {
				const b = g.createEl('button', {
					cls: 'abitti-math-btn abitti-math-char',
					text: ch.char,
					attr: { title: ch.latex ?? ch.char, type: 'button' },
				});
				this.onButton(b, () => {
					this.mq.write(ch.latex ?? ch.char);
					this.mq.focus();
				});
			}
		}
		const toggle = this.charsEl.createEl('button', {
			cls: 'abitti-math-btn abitti-math-toggle',
			text: showAll ? '▴' : '▾',
			attr: { title: showAll ? '收起' : '显示全部字符', type: 'button' },
		});
		this.onButton(toggle, () => {
			this.host.saveShowAllChars(!this.host.showAllChars);
			this.renderChars();
			this.position();
			this.mq.focus();
		});
	}

	/** A toolbar button acts without taking focus away from the field being typed in. */
	private onButton(b: HTMLElement, act: () => void): void {
		b.addEventListener('mousedown', (e) => e.preventDefault());
		b.addEventListener('click', (e) => {
			e.preventDefault();
			act();
		});
	}

	// ---- editing ---------------------------------------------------------

	setLatex(latex: string, origin: 'visual' | 'latex' | 'history'): void {
		if (latex === this.latex) return;
		if (origin !== 'history') {
			this.undoStack.push(this.latex);
			if (this.undoStack.length > 200) this.undoStack.shift();
			this.redoStack = [];
		}
		this.latex = latex;
		if (origin !== 'latex') {
			this.textarea.value = latex;
			this.autosize();
		}
		if (origin !== 'visual') {
			this.syncing = true;
			this.mq.latex(latex);
			this.syncing = false;
		}
		this.checkVisual();
		this.writeToDocument();
	}

	/** If the visual field cannot show what was typed as LaTeX, say so and show a MathJax preview. */
	private checkVisual(): void {
		this.errorEl.empty();
		const typed = this.latex.trim();
		const broken = typed !== '' && this.mq.latex().trim() === '';
		this.root.toggleClass('has-error', broken);
		if (!broken) return;
		this.errorEl.createSpan({ text: '可视化编辑框无法显示这段 LaTeX，笔记里会原样保留。预览：' });
		try {
			this.errorEl.appendChild(renderMath(typed, false));
			finishRenderMath();
		} catch {
			// MathJax shows its own error marks; nothing more to do.
		}
	}

	private writeToDocument(): void {
		const text = this.latex.trim() ? wrapMath(this.latex, this.display) : '';
		this.view.dispatch({
			changes: { from: this.from, to: this.to, insert: text },
			userEvent: 'input.type',
		});
		this.to = this.from + text.length;
		this.position();
	}

	private undo(): void {
		const prev = this.undoStack.pop();
		if (prev === undefined) return;
		this.redoStack.push(this.latex);
		this.setLatex(prev, 'history');
	}

	private redo(): void {
		const next = this.redoStack.pop();
		if (next === undefined) return;
		this.undoStack.push(this.latex);
		this.setLatex(next, 'history');
	}

	// ---- keys and focus --------------------------------------------------

	private onKeyDown(e: KeyboardEvent): void {
		const inVisual = this.mq.el().contains(e.target as Node);
		const inLatex = e.target === this.textarea;
		const mod = e.ctrlKey || e.metaKey;
		const key = e.key.toLowerCase();

		if (mod && !e.altKey && (key === 'z' || key === 'y')) {
			e.preventDefault();
			e.stopPropagation();
			if (key === 'y' || e.shiftKey) this.redo();
			else this.undo();
			return;
		}
		if (e.key === 'Escape' && (inVisual || inLatex)) {
			e.preventDefault();
			e.stopPropagation();
			this.close('after');
			return;
		}
		if (e.key === 'Tab' && e.shiftKey && inVisual) {
			e.preventDefault();
			e.stopPropagation();
			this.close('before');
			return;
		}
		if (e.key === 'Tab' && !e.shiftKey && inLatex) {
			e.preventDefault();
			e.stopPropagation();
			this.close('after');
			return;
		}
		if (inLatex) {
			// Keep Obsidian's own shortcuts from acting on the note while typing LaTeX.
			e.stopPropagation();
			setTimeout(() => this.autosize(), 0);
		}
	}

	private onEnter(): void {
		const hadContent = this.latex.trim() !== '';
		const view = this.view;
		const end = this.to;
		this.close(hadContent && !this.display ? 'after-plain' : 'after');
		if (hadContent && !this.display) this.host.openOnNextLine(view, end);
	}

	private onFocusOut(e: FocusEvent): void {
		const next = e.relatedTarget as Node | null;
		if (next && this.root.contains(next)) return;
		// Focus can move between MathQuill's hidden textarea and ours without a relatedTarget.
		setTimeout(() => {
			if (this.closed) return;
			const active = this.root.ownerDocument.activeElement;
			if (active && this.root.contains(active)) return;
			this.close('stay');
		}, 0);
	}

	// ---- layout ----------------------------------------------------------

	private autosize(): void {
		const t = this.textarea;
		t.style.height = 'auto';
		t.style.height = `${t.scrollHeight}px`;
	}

	private position(): void {
		if (this.closed) return;
		const coords = this.view.coordsAtPos(Math.min(this.from, this.view.state.doc.length))
			?? this.view.coordsAtPos(Math.min(this.to, this.view.state.doc.length));
		const editorRect = this.view.scrollDOM.getBoundingClientRect();
		const win = this.root.ownerDocument.defaultView ?? window;
		const width = Math.min(760, Math.max(360, editorRect.width - 24));
		this.root.style.width = `${width}px`;
		const height = this.root.offsetHeight;

		// Below the whole line, so a tall equation (fraction, cases) is not covered.
		let lineBottom = coords?.bottom ?? editorRect.top + 34;
		try {
			const block = this.view.lineBlockAt(Math.min(this.to, this.view.state.doc.length));
			lineBottom = Math.max(lineBottom, this.view.documentTop + block.bottom);
		} catch {
			// keep the caret-based position
		}
		let top = lineBottom + 6;
		if (coords && top + height > win.innerHeight - 8 && coords.top - height - 6 > 8) {
			top = coords.top - height - 6;
		}
		let left = coords ? coords.left - 16 : editorRect.left + 12;
		left = Math.max(editorRect.left + 4, Math.min(left, editorRect.right - width - 4));
		left = Math.max(4, Math.min(left, win.innerWidth - width - 4));
		this.root.style.top = `${Math.max(4, top)}px`;
		this.root.style.left = `${left}px`;
	}

	// ---- closing ---------------------------------------------------------

	close(where: CloseWhere): void {
		if (this.closed) return;
		this.closed = true;
		for (const fn of this.cleanups) fn();
		this.root.remove();
		if (where === 'before' || where === 'after-plain') {
			const anchor = where === 'before' ? this.from : this.to;
			this.view.dispatch({ selection: { anchor }, scrollIntoView: true });
			this.view.focus();
		} else if (where === 'after') {
			// A caret touching the closing `$` makes Live Preview show the source again.
			// Step past a following space, or add one at the end of a line, so the equation
			// stays rendered as it does in Abitti.
			const next = this.view.state.sliceDoc(this.to, this.to + 1);
			const hasMath = this.to > this.from;
			if (hasMath && next === ' ') {
				this.view.dispatch({ selection: { anchor: this.to + 1 }, scrollIntoView: true });
			} else if (hasMath && (next === '' || next === '\n')) {
				this.view.dispatch({
					changes: { from: this.to, insert: ' ' },
					selection: { anchor: this.to + 1 },
					scrollIntoView: true,
					userEvent: 'input',
				});
			} else {
				this.view.dispatch({ selection: { anchor: this.to }, scrollIntoView: true });
			}
			this.view.focus();
		}
		this.host.onClosed(this);
	}
}
