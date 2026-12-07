import { Editor, Plugin, PluginSettingTab, Setting, type App } from 'obsidian';
import { EditorView } from '@codemirror/view';
import { findMathAt, findMathNear } from './find-math';
import { EquationSession, type SessionHost } from './session';
import { spacerExtension } from './spacer';

interface Settings {
	clickToEdit: boolean;
	showAllChars: boolean;
}

const DEFAULTS: Settings = { clickToEdit: true, showAllChars: false };

export default class AbittiMathPlugin extends Plugin implements SessionHost {
	settings: Settings = { ...DEFAULTS };
	private session: EquationSession | null = null;

	get showAllChars(): boolean {
		return this.settings.showAllChars;
	}

	async onload(): Promise<void> {
		this.settings = { ...DEFAULTS, ...(await this.loadData()) };

		this.addCommand({
			id: 'insert-equation',
			name: '插入或编辑公式（Lisää kaava）',
			icon: 'sigma',
			editorCallback: (editor) => this.toggle(editor, false),
		});
		// The gap under the equation that the editor panel sits in.
		this.registerEditorExtension(spacerExtension);

		this.addCommand({
			id: 'insert-display-equation',
			name: '插入独立公式块 $$…$$',
			icon: 'sigma-square',
			editorCallback: (editor) => this.toggle(editor, true),
		});

		// Click on a rendered equation in Live Preview opens it in the editor, as in Abitti.
		// Obsidian's own handlers would select the source and take focus, so the whole click is swallowed.
		this.registerDomEvent(window, 'mousedown', (e) => this.onMathPointer(e, false), { capture: true });
		this.registerDomEvent(window, 'mouseup', (e) => this.onMathPointer(e, false), { capture: true });
		this.registerDomEvent(window, 'click', (e) => this.onMathPointer(e, true), { capture: true });

		this.addSettingTab(new AbittiMathSettingTab(this.app, this));
	}

	onunload(): void {
		this.session?.close('stay');
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	saveShowAllChars(value: boolean): void {
		this.settings.showAllChars = value;
		void this.saveSettings();
	}

	onClosed(session: EquationSession): void {
		if (this.session === session) this.session = null;
	}

	openOnNextLine(view: EditorView, pos: number): void {
		view.dispatch({ changes: { from: pos, insert: '\n' }, selection: { anchor: pos + 1 }, userEvent: 'input' });
		this.open(view, { from: pos + 1, to: pos + 1, latex: '', display: false });
	}

	private toggle(editor: Editor, display: boolean): void {
		if (this.session && !this.session.isClosed()) {
			this.session.close('after');
			return;
		}
		const view = (editor as unknown as { cm?: EditorView }).cm;
		if (!view) return;
		const sel = view.state.selection.main;
		const text = view.state.doc.toString();

		const existing = sel.empty ? findMathAt(text, sel.head) : null;
		if (existing) {
			this.open(view, existing);
			return;
		}
		// A selection becomes the new equation's LaTeX.
		const selected = view.state.sliceDoc(sel.from, sel.to);
		this.open(view, { from: sel.from, to: sel.to, latex: '', display }, selected);
	}

	private open(
		view: EditorView,
		range: { from: number; to: number; latex: string; display: boolean },
		initialLatex?: string,
	): void {
		this.session?.close('stay');
		this.session = new EquationSession({ view, ...range }, this);
		if (initialLatex) this.session.setLatex(initialLatex, 'history');
	}

	private onMathPointer(e: MouseEvent, openNow: boolean): void {
		if (!this.settings.clickToEdit || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
		const target = e.target as HTMLElement | null;
		if (!target || target.closest('.abitti-math-editor')) return;
		const mathEl = target.closest('.cm-editor .math, .cm-editor mjx-container') as HTMLElement | null;
		if (!mathEl) return;
		const editorEl = mathEl.closest('.cm-editor') as HTMLElement | null;
		const view = editorEl ? EditorView.findFromDOM(editorEl) : null;
		if (!view) return;

		const host = (mathEl.closest('.math') as HTMLElement | null) ?? mathEl;
		let pos: number;
		try {
			pos = view.posAtDOM(host);
		} catch {
			return;
		}
		const range = findMathNear(view.state.doc.toString(), pos);
		if (!range) return;
		e.preventDefault();
		e.stopImmediatePropagation();
		if (openNow) this.open(view, range);
	}
}

class AbittiMathSettingTab extends PluginSettingTab {
	constructor(app: App, private readonly plugin: AbittiMathPlugin) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		containerEl.createEl('p', {
			text: 'Ctrl+E：插入公式；光标在公式里时打开该公式。左边是可视化编辑框，右边是 LaTeX 框，两边同步。Esc，或在 LaTeX 框里按 Tab：关闭并把光标放到公式后面；Shift+Tab：关闭并放到公式前面；Enter：在下一行开始新公式；Ctrl+Z / Ctrl+Y：在公式内撤销或重做。快捷键可在 设置 → 快捷键 里改。',
		});
		new Setting(containerEl)
			.setName('点击公式即可编辑')
			.setDesc('在实时预览中点击已渲染的公式，会用公式编辑器打开它。')
			.addToggle((t) =>
				t.setValue(this.plugin.settings.clickToEdit).onChange(async (v) => {
					this.plugin.settings.clickToEdit = v;
					await this.plugin.saveSettings();
				}),
			);
		new Setting(containerEl)
			.setName('显示全部特殊字符')
			.setDesc('关闭时工具栏只显示常用字符，点 ▾ 展开其余字符。')
			.addToggle((t) =>
				t.setValue(this.plugin.settings.showAllChars).onChange(async (v) => {
					this.plugin.settings.showAllChars = v;
					await this.plugin.saveSettings();
				}),
			);
	}
}
