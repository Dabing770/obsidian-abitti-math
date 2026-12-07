import { finishRenderMath, renderMath } from 'obsidian';
import type { EditorView } from '@codemirror/view';
import { MQ, type MathField } from './mathquill';
import { wrapMath } from './find-math';
import { onLayoutChange, setSpacer, spacerTop } from './spacer';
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

/** Space between the panel and the text above and below it. */
const GAP = 6;

interface Layout {
	top: number;
	left: number;
	width: number;
	/** New scroll position for the editor, when the panel or its equation is out of view. */
	scrollTop: number | null;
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
	/** Height of the gap left in the note for the panel (0: none yet). */
	private spacerHeight = 0;
	private revealPending = false;

	private undoStack: string[] = [];
	private redoStack: string[] = [];

	private readonly cleanups: (() => void)[] = [];

	constructor(start: SessionStart, private readonly host: SessionHost) {
		this.view = start.view;
		this.from = start.from;
		this.to = start.to;
		this.latex = start.latex;
		this.display = start.display;

		// The panel lives in the editor's scroller, in a gap left under the equation's line:
		// it scrolls with the note and pushes the text below it down instead of covering it.
		const win = this.view.dom.ownerDocument.defaultView ?? window;
		this.root = this.view.scrollDOM.createDiv({ cls: 'abitti-math-editor' });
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
		// Clicks in the panel are not clicks in the note: keep them from the editor around it.
		for (const type of ['mousedown', 'pointerdown', 'click', 'dblclick', 'contextmenu']) {
			this.root.addEventListener(type, (e) => e.stopPropagation());
		}

		const resize = new win.ResizeObserver(() => this.syncSpacer());
		resize.observe(this.root);
		const stopLayout = onLayoutChange(this.view, () => this.position());
		this.cleanups.push(() => {
			resize.disconnect();
			stopLayout();
		});

		// Lay out before focusing, or focus would scroll the note to wherever the panel was put first.
		this.applyLayout(this.readLayout());
		this.setSpacer(this.root.offsetHeight + 2 * GAP);
		this.revealPending = true;
		this.applyLayout(this.readLayout());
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
		const changes = this.view.state.changes({ from: this.from, to: this.to, insert: text });
		const to = this.from + text.length;
		const lineEnd = changes.apply(this.view.state.doc).lineAt(to).to;
		this.view.dispatch({
			changes,
			effects: setSpacer.of({ pos: lineEnd, height: this.spacerHeight }),
			userEvent: 'input.type',
		});
		this.to = to;
		this.position(true);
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

	/** End of the line the equation ends on: the gap for the panel goes there. */
	private lineEnd(): number {
		const doc = this.view.state.doc;
		return doc.lineAt(Math.min(this.to, doc.length)).to;
	}

	private setSpacer(height: number | null): void {
		this.spacerHeight = height ?? 0;
		try {
			this.view.dispatch({ effects: setSpacer.of(height === null ? null : { pos: this.lineEnd(), height }) });
		} catch {
			// The editor is gone; so is the gap.
		}
	}

	/** The panel changed size (toolbar expanded, error shown, LaTeX box grew): resize the gap to match. */
	private syncSpacer(): void {
		if (this.closed) return;
		const height = this.root.offsetHeight + 2 * GAP;
		if (Math.abs(height - this.spacerHeight) < 1) return;
		this.setSpacer(height);
		this.position(true);
	}

	/**
	 * Move the panel into its gap after the editor has measured itself.
	 * With `reveal`, also scroll so that the panel and its equation are in view.
	 */
	private position(reveal = false): void {
		if (this.closed) return;
		this.revealPending ||= reveal;
		this.view.requestMeasure({
			key: this,
			read: () => (this.closed ? null : this.readLayout()),
			write: (layout) => {
				if (layout && !this.closed) this.applyLayout(layout);
			},
		});
	}

	private readLayout(): Layout {
		const view = this.view;
		const scroller = view.scrollDOM;
		const win = this.root.ownerDocument.defaultView ?? window;
		// Asking for coordinates first also makes CodeMirror finish any measuring it still owes
		// (it does so on the spot), so the heights used below are current.
		const from = Math.min(this.from, view.state.doc.length);
		const caret = view.coordsAtPos(from);
		// The panel is positioned in the scroller's content, whose origin moves as the note scrolls.
		const box = scroller.getBoundingClientRect();
		const originTop = box.top + scroller.clientTop - scroller.scrollTop;
		const originLeft = box.left + scroller.clientLeft - scroller.scrollLeft;

		// As wide as the text column, but not too narrow for the toolbar.
		const content = view.contentDOM.getBoundingClientRect();
		const style = win.getComputedStyle(view.contentDOM);
		const padLeft = parseFloat(style.paddingLeft) || 0;
		const padRight = parseFloat(style.paddingRight) || 0;
		const room = Math.max(0, scroller.clientWidth - 8);
		const width = Math.min(room, Math.max(Math.min(360, room), content.width - padLeft - padRight));
		let left = content.left + padLeft - originLeft;
		left = Math.min(left, scroller.scrollLeft + scroller.clientWidth - width - 4);
		left = Math.max(left, scroller.scrollLeft + 4);

		const docTop = view.documentTop - originTop;
		const top = docTop + spacerTop(view, this.lineEnd()) + GAP;

		let scrollTop: number | null = null;
		if (this.revealPending) {
			this.revealPending = false;
			const eqTop = (caret?.top ?? view.documentTop + view.lineBlockAt(from).top) - originTop;
			const bottom = top + this.root.offsetHeight;
			const margin = 8;
			const height = scroller.clientHeight;
			let s = scroller.scrollTop;
			if (eqTop - margin < s) s = eqTop - margin; // the equation's line,
			if (bottom + GAP + margin > s + height) s = bottom + GAP + margin - height; // the whole panel below it,
			if (top - margin < s) s = top - margin; // and above all the panel's top
			if (Math.abs(s - scroller.scrollTop) >= 1) scrollTop = Math.max(0, s);
		}
		return { top, left, width, scrollTop };
	}

	private applyLayout(layout: Layout): void {
		this.root.style.top = `${layout.top}px`;
		this.root.style.left = `${layout.left}px`;
		this.root.style.width = `${layout.width}px`;
		if (layout.scrollTop !== null) this.view.scrollDOM.scrollTop = layout.scrollTop;
	}

	// ---- closing ---------------------------------------------------------

	close(where: CloseWhere): void {
		if (this.closed) return;
		this.closed = true;
		for (const fn of this.cleanups) fn();
		this.root.remove();
		this.setSpacer(null);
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
