# CSS Inspector & Gap Analyzer Monorepo 🎨⚖️

A unified design-to-development auditing suite consisting of a **Chrome Extension** and a **Figma Plugin**, sharing an intelligent **CSS Gap Analyzer** to eliminate discrepancies between Figma designs and live frontend code.

```text
css-inspector/
├── extension/             # Google Chrome Extension (Manifest V3)
├── figma-plugin/          # Figma Desktop Plugin (with Auto Layout & Gap Diff)
├── shared/                # Universal CSS Parser, Normalizer & Diff Engine
└── README.md
```

---

## 🌟 The Design Gap Solution

When translating Figma designs to live code, discrepancies frequently occur in **typography, spacing, colors, and shadows**. This monorepo gives you identical CSS extraction tools in both environments:

```mermaid
sequenceDiagram
    participant Figma as 🎨 Figma Plugin
    participant User as 👤 Designer / QA
    participant Web as 💻 Chrome Extension
    participant Diff as ⚖️ CSS Gap Analyzer

    User->>Figma: Select Layer & Copy All CSS
    User->>Web: Inspect Live Element & Copy All CSS
    User->>Diff: Paste both snippets & Run Audit
    Diff-->>User: Visual Diff (Matches / Mismatches / Variances)
    Diff-->>User: 1-Click Markdown Bug Report for Developers
```

---

## 📦 Packages

### 1. 🌐 [Chrome Extension (`extension/`)](extension/)
A lightweight Chrome extension to inspect live web elements, visualize box-model overlays (margin, padding, content), customize visible property sections, and export full CSS declarations.

**Installation in Chrome:**
1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Turn **Developer mode** ON (top-right).
3. Click **Load unpacked** and select the `extension/` directory (`d:\GitHub\css-inspector\extension`).
4. Pin **CSS Inspector** to your browser toolbar.

---

### 2. 🎨 [Figma Plugin (`figma-plugin/`)](figma-plugin/)
A Figma plugin that converts Auto Layout to Flexbox, translates typography and solid/gradient fills, and provides a built-in **Gap Analyzer (Diff)** tab.

**Installation in Figma:**
1. Open the **Figma Desktop App**.
2. Go to **Menu** $\rightarrow$ **Plugins** $\rightarrow$ **Development** $\rightarrow$ **Import plugin from manifest...**.
3. Select [`figma-plugin/manifest.json`](figma-plugin/manifest.json).
4. Run the plugin anytime from **Plugins $\rightarrow$ Development $\rightarrow$ CSS Inspector & Gap Analyzer**.

---

### 3. 🧩 [Shared CSS Diff Engine (`shared/css-diff.js`)](shared/css-diff.js)
An intelligent normalization engine that:
- Normalizes hex colors, RGB, and RGBA (`#00CD00` == `rgb(0, 205, 0)`).
- Normalizes font families, numeric font weights (`bold` == `700`), and units.
- Generates side-by-side discrepancy audits and Markdown bug tables.

---

## 🔍 How to Run a Gap Audit

1. In **Figma**, select a layer with the plugin open and click **"Copy All CSS"**.
2. On your **Live Website**, click the element with the Chrome extension active and click **"Copy All CSS"**.
3. In the Figma plugin's **"Gap Analyzer (Diff)"** tab, paste the Web CSS and click **"Run Design Gap Audit"**.
4. Click **"Copy Bug Report for Developers"** to generate a Markdown table ready for Jira or GitHub Issues:

```markdown
### 🔍 Design Gap Audit: `h1.text-3xl`
| Property | 🎨 Figma Design | 💻 Live Web | Status | Note |
| :--- | :--- | :--- | :---: | :--- |
| `font-size` | `36px` | `32px` | ❌ Mismatch | -4px on Web |
| `color` | `#00CD00` | `#10B981` | ❌ Mismatch | - |
| `font-weight` | `700` | `700` | ✅ Match | - |
| `letter-spacing` | `-0.9px` | `0px` | ⚠️ Missing on Web | - |
```

---

## 🤝 Contributing & Guidelines

- **Extension JS & CSS:** Keep content script selectors isolated under `.css-peeper-` prefixes.
- **Figma Code:** Keep Figma sandbox API calls inside `code.js` and render interactive elements in `ui.html`.
- **CSS Diff Engine:** Add new normalization rules into `shared/css-diff.js`.

---

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.