import { StateEffect, StateField } from '@codemirror/state';
import { Decoration, EditorView, WidgetType, type BlockInfo, type DecorationSet } from '@codemirror/view';

/**
 * An empty block under the line being edited, as tall as the equation editor.
 * The editor panel sits in this gap, so it pushes the following text down instead of covering it.
 */
class SpacerWidget extends WidgetType {
	constructor(readonly height: number) {
		super();
	}

	eq(other: SpacerWidget): boolean {
		return other.height === this.height;
	}

	toDOM(): HTMLElement {
		const el = document.createElement('div');
		el.className = 'abitti-math-spacer';
		el.setAttribute('aria-hidden', 'true');
		el.style.height = `${this.height}px`;
		return el;
	}

	updateDOM(dom: HTMLElement): boolean {
		dom.style.height = `${this.height}px`;
		return true;
	}

	get estimatedHeight(): number {
		return this.height;
	}
}

/** Put the gap at the end of the line holding `pos` (a position in the document after the transaction), or remove it. */
export const setSpacer = StateEffect.define<{ pos: number; height: number } | null>();

const spacerField = StateField.define<DecorationSet>({
	create: () => Decoration.none,
	update(deco, tr) {
		deco = deco.map(tr.changes);
		for (const e of tr.effects) {
			if (!e.is(setSpacer)) continue;
			deco = e.value
				? Decoration.set(Decoration.widget({ widget: new SpacerWidget(e.value.height), block: true, side: 1 }).range(e.value.pos))
				: Decoration.none;
		}
		return deco;
	},
	provide: (f) => EditorView.decorations.from(f),
});

const layoutListeners = new WeakMap<EditorView, () => void>();

/**
 * Call `listener` whenever the layout of `view` may have moved the gap, until the returned function is called.
 * This includes measurements CodeMirror makes on the spot while the panel is being set up.
 */
export function onLayoutChange(view: EditorView, listener: () => void): () => void {
	layoutListeners.set(view, listener);
	return () => {
		if (layoutListeners.get(view) === listener) layoutListeners.delete(view);
	};
}

/** The gap's state field, plus the listener that keeps the panel in it. */
export const spacerExtension = [
	spacerField,
	EditorView.updateListener.of((u) => {
		if (u.docChanged || u.heightChanged || u.geometryChanged) layoutListeners.get(u.view)?.();
	}),
];

/** Top of the gap that ends the line at `lineEnd`, from the top of the document. */
export function spacerTop(view: EditorView, lineEnd: number): number {
	const block = view.lineBlockAt(lineEnd);
	if (!Array.isArray(block.type)) return block.bottom;
	// A line followed by a block widget is one line block made of parts; the gap is the last of them.
	const parts = block.type as readonly BlockInfo[];
	const gap = parts.find((p) => p.widget instanceof SpacerWidget) ?? parts[parts.length - 1];
	return gap.top;
}
