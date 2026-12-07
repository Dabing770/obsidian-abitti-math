# Abitti Math Editor for Obsidian

**[Suomi](#suomi) · [English](#english) · [中文](#中文)**

---

## Suomi

Tämä lisäosa tuo Obsidianiin Abittin kaltaisen kaavaeditorin.
Paina **Ctrl+E**: vasemmalla kirjoitat kaavan, oikealla näet sen LaTeXina. Molemmat muuttuvat yhdessä.
Yläpalkissa on samat merkit ja komennot kuin Abitissa.

### Tarvitset

- [Obsidian](https://obsidian.md) (versio 1.4 tai uudempi)
- [Node.js](https://nodejs.org) (valitse LTS-versio)

### Asennus

1. Avaa holvisi (vault) Obsidianissa ainakin kerran. Sulje sitten Obsidian.
2. Paina tällä sivulla vihreää **Code**-nappia → **Download ZIP**. Pura ZIP-tiedosto.
3. Avaa purettu kansio. Klikkaa kansiossa hiiren oikealla → **Avaa päätteessä**.
   (Mac: avaa Pääte, kirjoita `cd ` ja vedä kansio ikkunaan.)
4. Kirjoita nämä kolme komentoa, yksi kerrallaan, ja paina Enter jokaisen jälkeen:

   ```
   npm install
   npm run build
   node install.mjs
   ```

5. Avaa Obsidian. Jos lisäosat ovat pois päältä: **Asetukset → Community plugins → Turn on community plugins**.

Valmis! Lisäosa on nyt asennettu kaikkiin holveihisi ja päällä.

**Mac / Linux:** viimeinen komento tarvitsee holvin polun:

```
node install.mjs --only "/polku/holviisi"
```

Macissa paina Ctrl:n sijaan Cmd.

**Huom:** Obsidianissa Ctrl+E vaihtaa normaalisti lukunäkymään. Asennus antaa Ctrl+E:n kaavaeditorille.
Jos haluat pitää vanhan Ctrl+E:n, käytä `node install.mjs --no-hotkey` ja valitse oma näppäin kohdasta **Asetukset → Hotkeys**.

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
- Komentojen nimet ja asetussivu ovat toistaiseksi kiinaksi.

### Päivitys

Lataa uusi ZIP ja tee vaiheet 3–4 uudelleen.

### Poisto

**Asetukset → Community plugins → Abitti Math Editor →** roskakori-kuvake.

---

## English

This plugin adds an Abitti-style equation editor to Obsidian.
Press **Ctrl+E**: you write the equation on the left and see its LaTeX on the right. Both stay in sync.
The toolbar has the same symbols and commands as Abitti.

### You need

- [Obsidian](https://obsidian.md) (version 1.4 or newer)
- [Node.js](https://nodejs.org) (pick the LTS version)

### Install

1. Open your vault in Obsidian at least once. Then close Obsidian.
2. On this page, click the green **Code** button → **Download ZIP**. Unzip it.
3. Open the unzipped folder. Right-click inside it → **Open in Terminal**.
   (Mac: open Terminal, type `cd ` and drag the folder into the window.)
4. Type these three commands, one at a time, and press Enter after each:

   ```
   npm install
   npm run build
   node install.mjs
   ```

5. Open Obsidian. If plugins are off: **Settings → Community plugins → Turn on community plugins**.

Done! The plugin is now installed and turned on in all your vaults.

**Mac / Linux:** the last command needs the path to your vault:

```
node install.mjs --only "/path/to/your/vault"
```

On a Mac, use Cmd instead of Ctrl.

**Note:** In Obsidian, Ctrl+E normally switches to reading view. The installer gives Ctrl+E to the equation editor instead.
To keep the old Ctrl+E, run `node install.mjs --no-hotkey` and pick your own key in **Settings → Hotkeys**.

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
- Command names and the settings page are in Chinese for now.

### Update

Download the new ZIP and do steps 3–4 again.

### Remove

**Settings → Community plugins → Abitti Math Editor →** trash icon.

---

## 中文

这个插件让 Obsidian 有和 Abitti 一样的公式编辑器。
按 **Ctrl+E**：左边直接写公式，右边显示 LaTeX，两边同步。
工具栏里的符号和命令跟 Abitti 一样。

### 需要准备

- [Obsidian](https://obsidian.md)（1.4 或更新版本）
- [Node.js](https://nodejs.org)（下载 LTS 版本）

### 安装

1. 先用 Obsidian 打开你的仓库（vault）至少一次，然后关掉 Obsidian。
2. 在本页点绿色的 **Code** 按钮 → **Download ZIP**，然后解压。
3. 打开解压后的文件夹，在里面右键 → **在终端中打开**。
   （Mac：打开“终端”，输入 `cd `，再把文件夹拖进窗口。）
4. 输入下面三条命令，一次一条，每条后按回车：

   ```
   npm install
   npm run build
   node install.mjs
   ```

5. 打开 Obsidian。如果第三方插件是关着的：**设置 → 第三方插件 → 打开社区插件**（Turn on community plugins）。

完成！插件已经装进你所有的仓库，并且已经启用。

**Mac / Linux：** 最后一条命令要写上仓库的路径：

```
node install.mjs --only "/你的/仓库/路径"
```

Mac 上把 Ctrl 换成 Cmd。

**注意：** Obsidian 里 Ctrl+E 原本是切换阅读视图。安装后 Ctrl+E 会改成打开公式编辑器。
想保留原来的 Ctrl+E，就用 `node install.mjs --no-hotkey`，再到 **设置 → 快捷键** 里自己选一个键。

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

### 更新

下载新的 ZIP，再做一遍第 3–4 步。

### 删除

**设置 → 第三方插件 → Abitti Math Editor →** 垃圾桶图标。

---

MIT · Uses [MathQuill](https://github.com/digabi/mathquill) (MPL-2.0) and symbol lists from [digabi/rich-text-editor](https://github.com/digabi/rich-text-editor) (MIT).
Not an official Abitti / YTL product. · Ei YTL:n virallinen tuote. · 不是 Abitti / YTL 官方产品。
