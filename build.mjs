import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const watch = process.argv.includes('--watch');
// The built plugin is committed, so people can copy this folder without building.
const outDir = 'abitti-math';
fs.mkdirSync(outDir, { recursive: true });

// styles.css = MathQuill's CSS (with the Symbola font inlined) + our own.
function buildCss() {
	const mqDir = 'node_modules/@digabi/mathquill/build';
	let mqCss = fs.readFileSync(path.join(mqDir, 'mathquill.css'), 'utf8');
	const font = fs.readFileSync(path.join(mqDir, 'fonts/Symbola.woff2')).toString('base64');
	mqCss = mqCss.replace(
		/@font-face\s*{[^}]*}/,
		`@font-face {\n  font-family: Symbola;\n  src: local("Symbola Regular"), local("Symbola"), url(data:font/woff2;base64,${font}) format("woff2");\n}`,
	);
	const own = fs.readFileSync('src/styles.css', 'utf8');
	fs.writeFileSync(path.join(outDir, 'styles.css'), `/* MathQuill (MPL-2.0), https://github.com/digabi/mathquill */\n${mqCss}\n\n${own}`);
}

const ctx = await esbuild.context({
	entryPoints: ['src/main.ts'],
	bundle: true,
	format: 'cjs',
	target: 'es2020',
	platform: 'browser',
	outfile: path.join(outDir, 'main.js'),
	external: ['obsidian', 'electron', '@codemirror/*', '@lezer/*'],
	sourcemap: watch ? 'inline' : false,
	minify: !watch,
	legalComments: 'eof',
	logLevel: 'info',
});

buildCss();
fs.copyFileSync('manifest.json', path.join(outDir, 'manifest.json'));

if (watch) {
	await ctx.watch();
	fs.watch('src/styles.css', buildCss);
} else {
	await ctx.rebuild();
	await ctx.dispose();
}
