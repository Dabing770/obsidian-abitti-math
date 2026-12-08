# Abitti Math Editor for Obsidian

**[Suomi](#suomi) · [English](#english) · [中文](#中文)**

---

## Suomi

Tämä lisäosa tuo Obsidianiin Abittin kaltaisen kaavaeditorin.
Paina **Ctrl+E**: vasemmalla kirjoitat kaavan, oikealla näet sen LaTeXina. Molemmat muuttuvat yhdessä.
Yläpalkissa on samat merkit ja komennot kuin Abitissa.

Tarvitset vain [Obsidianin](https://obsidian.md) (versio 1.4 tai uudempi).

### Asennus

1. Paina tällä sivulla vihreää **Code**-nappia → **Download ZIP**. Pura ZIP-tiedosto.
2. Puretussa kansiossa on kansio **`abitti-math`**. Kopioi se holvisi (vault) kansioon `.obsidian/plugins/`.
   Lopuksi tämän tiedoston pitää olla tässä: `holvisi/.obsidian/plugins/abitti-math/main.js`
   - Jos `plugins`-kansiota ei ole, tee se.
   - Mac: näytä piilokansiot Finderissa painamalla **Cmd+Shift+.**
3. Avaa Obsidian → **Asetukset → Community plugins**. Laita yhteisön lisäosat päälle.
   Laita sitten **Abitti Math Editor** päälle. (Jos et näe sitä, paina päivitä-kuvaketta.)
4. Pikanäppäin: **Asetukset → Hotkeys** → kirjoita `Abitti` → anna komennolle *Lisää kaava* näppäin **Ctrl+E**.
   Obsidian käyttää Ctrl+E:tä myös lukunäkymään. Poista se sieltä, jos Obsidian sanoo näppäimen olevan jo käytössä.

Valmis! Sama `abitti-math`-kansio toimii millä tahansa koneella: kopioi se vaikka muistitikulla.

### Käyttö

| Näppäin | Mitä tapahtuu |
| --- | --- |
| **Ctrl+E** | Uusi kaava. Jos kursori on kaavassa, se kaava avautuu. |
| Klikkaa kaavaa | Kaava avautuu muokattavaksi |
| **Esc** | Sulje (kursori kaavan perään) |
| **Tab** LaTeX-kentässä | Sulje (kursori kaavan perään) |
| **Shift+Tab** | Sulje (kursori kaavan eteen) |
| **Enter** | Uusi kaava seuraavalle riville |
| **Ctrl+Z / Ctrl+Y** | Kumoa / tee uudelleen |

- Kaava omalle rivilleen (`$$…$$`): paina **Ctrl+P**, kirjoita `Abitti` ja valitse `$$`-komento.
- Kaavat tallentuvat muistiinpanoon tavallisena LaTeXina: `$…$`.
- Macissa paina Ctrl:n sijaan Cmd.
- Komentojen nimet ja asetussivu ovat toistaiseksi kiinaksi.

### Päivitys ja poisto

- **Päivitys:** lataa uusi ZIP, kopioi `abitti-math`-kansio vanhan päälle ja käynnistä Obsidian uudelleen.
- **Poisto:** **Asetukset → Community plugins → Abitti Math Editor →** roskakori-kuvake.

---

## English

This plugin adds an Abitti-style equation editor to Obsidian.
Press **Ctrl+E**: you write the equation on the left and see its LaTeX on the right. Both stay in sync.
The toolbar has the same symbols and commands as Abitti.

All you need is [Obsidian](https://obsidian.md) (version 1.4 or newer).

### Install

1. On this page, click the green **Code** button → **Download ZIP**. Unzip it.
2. Inside, find the folder **`abitti-math`**. Copy it into your vault's `.obsidian/plugins/` folder.
   When you are done, this file should exist: `your-vault/.obsidian/plugins/abitti-math/main.js`
   - If there is no `plugins` folder, create it.
   - Mac: press **Cmd+Shift+.** in Finder to see hidden folders.
3. Open Obsidian → **Settings → Community plugins**. Turn on community plugins.
   Then turn on **Abitti Math Editor**. (If you don't see it, click the refresh icon.)
4. Hotkey: **Settings → Hotkeys** → type `Abitti` → give the *Lisää kaava* command the key **Ctrl+E**.
   Obsidian also uses Ctrl+E for reading view. If Obsidian says the key is taken, remove it there.

Done! The same `abitti-math` folder works on any computer: just copy it, for example with a USB stick.

### How to use

| Key | What it does |
| --- | --- |
| **Ctrl+E** | New equation. If the cursor is in an equation, opens that one. |
| Click an equation | Opens it for editing |
| **Esc** | Close (cursor after the equation) |
| **Tab** in the LaTeX box | Close (cursor after the equation) |
| **Shift+Tab** | Close (cursor before the equation) |
| **Enter** | New equation on the next line |
| **Ctrl+Z / Ctrl+Y** | Undo / redo |

- Equation on its own line (`$$…$$`): press **Ctrl+P**, type `Abitti` and pick the `$$` command.
- Equations are saved in your note as normal LaTeX: `$…$`.
- On a Mac, use Cmd instead of Ctrl.
- Command names and the settings page are in Chinese for now.

### Update and remove

- **Update:** download the new ZIP, copy the `abitti-math` folder over the old one, and restart Obsidian.
- **Remove:** **Settings → Community plugins → Abitti Math Editor →** trash icon.

---

## 中文

这个插件让 Obsidian 有和 Abitti 一样的公式编辑器。
按 **Ctrl+E**：左边直接写公式，右边显示 LaTeX，两边同步。
工具栏里的符号和命令跟 Abitti 一样。

只需要 [Obsidian](https://obsidian.md)（1.4 或更新版本）。

### 安装

1. 在本页点绿色的 **Code** 按钮 → **Download ZIP**，然后解压。
2. 解压后的文件夹里有一个 **`abitti-math`** 文件夹。把它复制到你仓库（vault）的 `.obsidian/plugins/` 里。
   复制好以后，这个文件应该在这里：`你的仓库/.obsidian/plugins/abitti-math/main.js`
   - 没有 `plugins` 文件夹就新建一个。
   - Mac：在“访达”里按 **Cmd+Shift+.** 显示隐藏文件夹。
3. 打开 Obsidian → **设置 → 第三方插件**，先打开社区插件，再打开 **Abitti Math Editor**。
   （看不到的话，点一下刷新图标。）
4. 设置快捷键：**设置 → 快捷键** → 输入 `Abitti` → 给“插入或编辑公式”设成 **Ctrl+E**。
   Obsidian 本来用 Ctrl+E 切换阅读视图，如果提示按键冲突，就把那边的 Ctrl+E 删掉。

完成！这个 `abitti-math` 文件夹在任何电脑上都能用，用 U 盘拷过去就行。

### 用法

| 按键 | 作用 |
| --- | --- |
| **Ctrl+E** | 新建公式。光标在公式里时，打开这个公式。 |
| 点击公式 | 打开公式进行编辑 |
| **Esc** | 关闭（光标到公式后面） |
| 在 LaTeX 框里按 **Tab** | 关闭（光标到公式后面） |
| **Shift+Tab** | 关闭（光标到公式前面） |
| **Enter** | 在下一行新建公式 |
| **Ctrl+Z / Ctrl+Y** | 撤销 / 重做 |

- 单独一行的公式（`$$…$$`）：按 **Ctrl+P**，输入 `Abitti`，选 `$$` 那条命令。
- 公式会以普通 LaTeX 保存在笔记里：`$…$`。
- Mac 上把 Ctrl 换成 Cmd。

### 更新和删除

- **更新：** 下载新的 ZIP，用新的 `abitti-math` 文件夹覆盖旧的，再重启 Obsidian。
- **删除：** **设置 → 第三方插件 → Abitti Math Editor →** 垃圾桶图标。

---

### Developers

Needs [Node.js](https://nodejs.org). `npm install`, then `npm run build` writes the plugin to `abitti-math/` (commit it, so others get the new version).
`node install.mjs` copies it into every vault Obsidian knows about (Windows; elsewhere add `--only <vault>`) and binds Ctrl+E. Close Obsidian first.

MIT · Uses [MathQuill](https://github.com/digabi/mathquill) (MPL-2.0) and symbol lists from [digabi/rich-text-editor](https://github.com/digabi/rich-text-editor) (MIT).
Not an official Abitti / YTL product. · Ei YTL:n virallinen tuote. · 不是 Abitti / YTL 官方产品。
