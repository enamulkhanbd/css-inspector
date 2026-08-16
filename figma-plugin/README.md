# CSS Inspector & Gap Analyzer for Figma 🎨⚖️

A dedicated Figma plugin that inspects Figma layers (Auto Layout, Typography, Colors, Box Model) and converts them into standardized CSS declarations. Includes a built-in **Design Gap Analyzer** to compare Figma CSS against live web CSS and generate developer bug reports in Markdown.

---

## ✨ Features

- **Direct Selection Inspection:** Select any layer (Frame, Text, Component, Instance, Shape) in Figma to view its dimensions, layout, typography, colors, and box model.
- **Auto Layout to Flexbox Translation:** Automatically maps Figma Auto Layout (`HORIZONTAL` / `VERTICAL`, alignments, gap, and padding) to standard CSS `display: flex`.
- **Typography & Font Weight Mapping:** Converts Figma font style names (e.g., SemiBold, Bold) into standard numeric CSS font weights (`600`, `700`, etc.) and formats line-height and letter-spacing in pixels.
- **📋 One-Click "Copy All CSS":** Copy clean, formatted CSS rules to compare directly against browser implementation.
- **⚖️ Built-in Gap Analyzer (Diff Tool):** Paste CSS from the Chrome Extension to run an instant side-by-side gap audit:
  - Flags mismatches in red (❌) and matches in green (✅).
  - **📥 Save as HTML:** Downloads a standalone, interactive HTML audit report card.
  - **🖼️ Save as PNG:** Generates a 2x retina graphic card ready to paste into Jira, GitHub, or Slack.
  - **📋 Copy Markdown:** One-click copy for Markdown tables.

---

## 🚀 How to Install in Figma Desktop

1. Open the **Figma Desktop App**.
2. Open any design file.
3. Click the **Figma Menu (top-left)** $\rightarrow$ **Plugins** $\rightarrow$ **Development** $\rightarrow$ **Import plugin from manifest...**.
4. Navigate to this folder and select [`figma-plugin/manifest.json`](manifest.json).
5. The plugin is now imported! You can run it anytime from **Plugins $\rightarrow$ Development $\rightarrow$ CSS Inspector & Gap Analyzer**.

---

## 🔍 How to Run a Design Gap Audit

1. In **Figma**, open the plugin and select the element (e.g. Header, Button, Card). Click **"Copy All CSS"**.
2. In **Google Chrome**, open the live website, activate the **CSS Inspector** extension, click the matching element, and click **"Copy All CSS"**.
3. In the Figma plugin, switch to the **"Gap Analyzer (Diff)"** tab:
   - Paste the Web CSS into the **Live Web CSS** box.
   - Click **"Run Design Gap Audit"**.
4. Review the discrepancy report and click **"Copy Bug Report for Developers"** to share with your engineering team.
