// Copies abitti-math/ into every Obsidian vault the app knows about, turns the plugin on,
// and binds Ctrl+E (Mod+E) to it as in Abitti.
//   node install.mjs                 all vaults in %APPDATA%/obsidian/obsidian.json
//   node install.mjs --only <path>   one vault
//   node install.mjs --no-hotkey     leave hotkeys.json alone
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ID = 'abitti-math';
const COMMAND = `${ID}:insert-equation`;
const FILES = ['main.js', 'manifest.json', 'styles.css'];
const SRC = path.join(path.dirname(fileURLToPath(import.meta.url)), ID);

const args = process.argv.slice(2);
const only = args.includes('--only') ? path.resolve(args[args.indexOf('--only') + 1]) : null;
const setHotkey = !args.includes('--no-hotkey');

function readJson(file, fallback) {
	try {
		return JSON.parse(fs.readFileSync(file, 'utf8'));
	} catch {
		return fallback;
	}
}

function writeJson(file, value) {
	fs.writeFileSync(file, JSON.stringify(value, null, 2));
}

function vaultPaths() {
	if (only) return [only];
	const appData = process.env.APPDATA;
	const config = readJson(path.join(appData, 'obsidian', 'obsidian.json'), { vaults: {} });
	return Object.values(config.vaults).map((v) => v.path);
}

const isModE = (h) => h.key?.toUpperCase() === 'E' && h.modifiers?.length === 1 && h.modifiers[0] === 'Mod';

for (const vault of vaultPaths()) {
	const conf = path.join(vault, '.obsidian');
	if (!fs.existsSync(conf)) {
		console.log(`skip  ${vault}  (no .obsidian folder: never opened as a vault)`);
		continue;
	}
	const dir = path.join(conf, 'plugins', ID);
	fs.mkdirSync(dir, { recursive: true });
	for (const f of FILES) fs.copyFileSync(path.join(SRC, f), path.join(dir, f));

	const listFile = path.join(conf, 'community-plugins.json');
	const list = readJson(listFile, []);
	if (!list.includes(ID)) {
		list.push(ID);
		writeJson(listFile, list);
	}

	const notes = [];
	if (setHotkey) {
		const hkFile = path.join(conf, 'hotkeys.json');
		const hk = readJson(hkFile, {});
		// Free Ctrl+E from whatever else uses it, including Obsidian's default (toggle reading view).
		for (const [cmd, keys] of Object.entries(hk)) {
			if (cmd === COMMAND || !Array.isArray(keys)) continue;
			const kept = keys.filter((h) => !isModE(h));
			if (kept.length !== keys.length) {
				hk[cmd] = kept;
				notes.push(`Ctrl+E removed from ${cmd}`);
			}
		}
		if (!('markdown:toggle-preview' in hk)) {
			hk['markdown:toggle-preview'] = [];
			notes.push('Ctrl+E removed from markdown:toggle-preview (Obsidian default)');
		}
		hk[COMMAND] = [{ modifiers: ['Mod'], key: 'E' }];
		writeJson(hkFile, hk);
	}
	console.log(`ok    ${vault}${notes.length ? `  [${notes.join('; ')}]` : ''}`);
}
