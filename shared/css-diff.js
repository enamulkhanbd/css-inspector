/**
 * CSS Diff Engine & Gap Analyzer
 * Normalizes and compares CSS declarations from Figma vs. Live Web.
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CSSDiff = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  function rgbToHex(rgbStr) {
    if (!rgbStr) return '';
    const match = rgbStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
    if (!match) return rgbStr;
    const r = parseInt(match[1], 10);
    const g = parseInt(match[2], 10);
    const b = parseInt(match[3], 10);
    const a = match[4] !== undefined ? parseFloat(match[4]) : 1;
    
    const hex = ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
    if (a < 1) {
      const alphaHex = Math.round(a * 255).toString(16).padStart(2, '0').toUpperCase();
      return `#${hex}${alphaHex}`;
    }
    return `#${hex}`;
  }

  function normalizeColor(val) {
    if (!val) return '';
    val = val.trim();
    if (val.startsWith('rgb')) {
      return rgbToHex(val);
    }
    if (val.startsWith('#')) {
      if (val.length === 4) {
        // #RGB -> #RRGGBB
        return ('#' + val[1] + val[1] + val[2] + val[2] + val[3] + val[3]).toUpperCase();
      }
      return val.toUpperCase();
    }
    return val;
  }

  function normalizeFontWeight(val) {
    if (!val) return '';
    val = val.trim().toLowerCase();
    const map = {
      'thin': '100',
      'extralight': '200',
      'extra light': '200',
      'light': '300',
      'normal': '400',
      'regular': '400',
      'medium': '500',
      'semibold': '600',
      'semi bold': '600',
      'bold': '700',
      'extrabold': '800',
      'extra bold': '800',
      'black': '900'
    };
    return map[val] || val;
  }

  function normalizeFontFamily(val) {
    if (!val) return '';
    return val.split(',')[0].replace(/['"]/g, '').trim().toLowerCase();
  }

  function normalizeValue(prop, val) {
    if (!val) return '';
    val = val.trim();

    if (prop.includes('color') || prop === 'fill' || prop === 'stroke' || prop === 'background-color') {
      return normalizeColor(val);
    }
    if (prop === 'font-weight') {
      return normalizeFontWeight(val);
    }
    if (prop === 'font-family') {
      return normalizeFontFamily(val);
    }
    if (prop === 'line-height' || prop === 'font-size' || prop === 'letter-spacing' || prop === 'width' || prop === 'height') {
      if (val.endsWith('px')) {
        return parseFloat(val).toFixed(1).replace(/\.0$/, '') + 'px';
      }
    }
    return val.replace(/\s+/g, ' ');
  }

  function parseCSS(cssText) {
    const result = {
      selector: 'element',
      declarations: {},
      raw: {}
    };

    if (!cssText || typeof cssText !== 'string') return result;

    const lines = cssText.split('\n');
    for (let line of lines) {
      line = line.trim();
      if (!line) continue;

      // Extract selector comment e.g. /* h1.title */
      const commentMatch = line.match(/\/\*\s*(.*?)\s*\*\//);
      if (commentMatch) {
        result.selector = commentMatch[1];
        continue;
      }

      // Extract property: value;
      const declMatch = line.match(/^([a-z0-9-]+)\s*:\s*([^;]+);?/i);
      if (declMatch) {
        const prop = declMatch[1].toLowerCase().trim();
        const rawVal = declMatch[2].trim();
        result.raw[prop] = rawVal;
        result.declarations[prop] = normalizeValue(prop, rawVal);
      }
    }

    return result;
  }

  function diffCSS(figmaCSS, webCSS) {
    const figma = parseCSS(figmaCSS);
    const web = parseCSS(webCSS);

    const allProps = Array.from(new Set([
      ...Object.keys(figma.declarations),
      ...Object.keys(web.declarations)
    ])).sort();

    const comparisons = [];
    let matchesCount = 0;
    let mismatchesCount = 0;
    let figmaOnlyCount = 0;
    let webOnlyCount = 0;

    for (const prop of allProps) {
      const figmaNorm = figma.declarations[prop];
      const webNorm = web.declarations[prop];
      const figmaRaw = figma.raw[prop] || '';
      const webRaw = web.raw[prop] || '';

      let status = 'match';
      let note = '';

      if (figmaNorm !== undefined && webNorm !== undefined) {
        if (figmaNorm === webNorm) {
          status = 'match';
          matchesCount++;
        } else {
          status = 'mismatch';
          mismatchesCount++;

          // Check if numeric difference
          const fNum = parseFloat(figmaNorm);
          const wNum = parseFloat(webNorm);
          if (!isNaN(fNum) && !isNaN(wNum)) {
            const diff = (wNum - fNum).toFixed(1).replace(/\.0$/, '');
            note = diff > 0 ? `+${diff}px on Web` : `${diff}px on Web`;
          }
        }
      } else if (figmaNorm !== undefined && webNorm === undefined) {
        status = 'figma-only';
        figmaOnlyCount++;
        note = 'Missing on Web';
      } else {
        status = 'web-only';
        webOnlyCount++;
        note = 'Missing in Figma';
      }

      comparisons.push({
        property: prop,
        status: status,
        figmaValue: figmaRaw || '-',
        webValue: webRaw || '-',
        note: note
      });
    }

    return {
      selector: web.selector !== 'element' ? web.selector : figma.selector,
      total: allProps.length,
      matches: matchesCount,
      mismatches: mismatchesCount,
      figmaOnly: figmaOnlyCount,
      webOnly: webOnlyCount,
      hasIssues: (mismatchesCount + figmaOnlyCount) > 0,
      comparisons: comparisons
    };
  }

  function generateMarkdownReport(diffResult) {
    if (!diffResult) return '';

    let md = `### 🔍 Design Gap Audit: \`${diffResult.selector}\`\n\n`;
    md += `**Summary:** ${diffResult.matches} Matches, ${diffResult.mismatches} Mismatches, ${diffResult.figmaOnly} Missing on Web\n\n`;
    md += `| Property | 🎨 Figma Design | 💻 Live Web | Status | Note |\n`;
    md += `| :--- | :--- | :--- | :---: | :--- |\n`;

    for (const item of diffResult.comparisons) {
      let icon = '✅';
      if (item.status === 'mismatch') icon = '❌ Mismatch';
      else if (item.status === 'figma-only') icon = '⚠️ Missing on Web';
      else if (item.status === 'web-only') icon = 'ℹ️ Web Only';
      else icon = '✅ Match';

      md += `| \`${item.property}\` | \`${item.figmaValue}\` | \`${item.webValue}\` | ${icon} | ${item.note || '-'} |\n`;
    }

    return md;
  }

  return {
    parseCSS: parseCSS,
    diffCSS: diffCSS,
    generateMarkdownReport: generateMarkdownReport,
    normalizeColor: normalizeColor,
    normalizeValue: normalizeValue
  };
}));
