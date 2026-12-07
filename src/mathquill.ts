// @ts-ignore: MathQuill ships no types; it pulls in jQuery through require('jquery').
import MathQuillGlobal from '@digabi/mathquill';

export interface MathField {
	latex(): string;
	latex(value: string): MathField;
	cmd(name: string): MathField;
	write(latex: string): MathField;
	typedText(text: string): MathField;
	keystroke(keys: string): MathField;
	focus(): MathField;
	blur(): MathField;
	moveToRightEnd(): MathField;
	revert(): void;
	el(): HTMLElement;
}

export interface MathFieldConfig {
	spaceBehavesLikeTab?: boolean;
	handlers?: {
		edit?: (mq: MathField) => void;
		enter?: (mq: MathField) => void;
	};
}

interface MathQuillInterface {
	MathField(el: HTMLElement, config?: MathFieldConfig): MathField;
}

export const MQ: MathQuillInterface = (MathQuillGlobal as { getInterface(v: number): MathQuillInterface }).getInterface(2);
