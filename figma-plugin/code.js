// CSS Inspector for Figma - code.js
// Runs in Figma Plugin Sandbox

figma.showUI(__html__, {
  width: 360,
  height: 580,
  themeColors: true,
  title: "CSS Inspector & Gap Analyzer"
});

function rgbToHex(r, g, b) {
  const toHex = (n) => {
    const hex = Math.round(n * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function colorToCss(color, opacity = 1) {
  const hex = rgbToHex(color.r, color.g, color.b);
  if (opacity < 1 && opacity >= 0) {
    const alphaHex = Math.round(opacity * 255).toString(16).padStart(2, '0').toUpperCase();
    return `#${hex.slice(1)}${alphaHex}`;
  }
  return hex;
}

function parseFontWeight(styleStr) {
  if (!styleStr) return '400';
  const s = styleStr.toLowerCase();
  if (s.includes('thin') || s.includes('hairline')) return '100';
  if (s.includes('extra light') || s.includes('extralight') || s.includes('ultra light')) return '200';
  if (s.includes('light')) return '300';
  if (s.includes('regular') || s.includes('normal') || s.includes('book')) return '400';
  if (s.includes('medium')) return '500';
  if (s.includes('semi bold') || s.includes('semibold') || s.includes('demi bold')) return '600';
  if (s.includes('extra bold') || s.includes('extrabold') || s.includes('ultra bold')) return '800';
  if (s.includes('bold')) return '700';
  if (s.includes('black') || s.includes('heavy')) return '900';
  return '400';
}

function extractNodeStyles(node) {
  if (!node) return null;

  const data = {
    name: node.name,
    type: node.type,
    width: Math.round(node.width),
    height: Math.round(node.height),
    display: 'block',
    layout: null,
    typography: null,
    colors: [],
    borders: null,
    effects: [],
    cssRules: []
  };

  const tag = node.type === 'TEXT' ? 'span' : (node.layoutMode !== 'NONE' ? 'div' : 'div');
  const cleanName = node.name.replace(/[^a-zA-Z0-9-_]/g, '-').toLowerCase();
  const selector = `${tag}.${cleanName}`;

  const rules = [];

  // Dimensions
  if (node.width) rules.push(`  width: ${Math.round(node.width)}px;`);
  if (node.height) rules.push(`  height: ${Math.round(node.height)}px;`);
  rules.push(`  box-sizing: border-box;`);

  // Auto Layout / Flexbox
  if ('layoutMode' in node && node.layoutMode !== 'NONE') {
    data.display = 'flex';
    rules.unshift(`  display: flex;`);

    const isHorizontal = node.layoutMode === 'HORIZONTAL';
    const direction = isHorizontal ? 'row' : 'column';
    rules.push(`  flex-direction: ${direction};`);

    let justifyContent = 'flex-start';
    if (node.primaryAxisAlignItems === 'CENTER') justifyContent = 'center';
    else if (node.primaryAxisAlignItems === 'MAX') justifyContent = 'flex-end';
    else if (node.primaryAxisAlignItems === 'SPACE_BETWEEN') justifyContent = 'space-between';
    rules.push(`  justify-content: ${justifyContent};`);

    let alignItems = 'stretch';
    if (node.counterAxisAlignItems === 'CENTER') alignItems = 'center';
    else if (node.counterAxisAlignItems === 'MAX') alignItems = 'flex-end';
    else if (node.counterAxisAlignItems === 'MIN') alignItems = 'flex-start';
    else if (node.counterAxisAlignItems === 'BASELINE') alignItems = 'baseline';
    rules.push(`  align-items: ${alignItems};`);

    if (node.itemSpacing && node.itemSpacing > 0) {
      rules.push(`  gap: ${node.itemSpacing}px;`);
    }

    const pt = node.paddingTop || 0;
    const pr = node.paddingRight || 0;
    const pb = node.paddingBottom || 0;
    const pl = node.paddingLeft || 0;

    if (pt > 0 || pr > 0 || pb > 0 || pl > 0) {
      if (pt === pr && pt === pb && pt === pl) {
        rules.push(`  padding: ${pt}px;`);
      } else {
        rules.push(`  padding: ${pt}px ${pr}px ${pb}px ${pl}px;`);
      }
    }

    data.layout = {
      mode: direction,
      justifyContent,
      alignItems,
      gap: node.itemSpacing || 0,
      padding: { top: pt, right: pr, bottom: pb, left: pl }
    };
  } else {
    rules.unshift(`  display: block;`);
  }

  // Typography
  if (node.type === 'TEXT') {
    const fontName = node.fontName !== figma.mixed ? node.fontName : { family: 'Inter', style: 'Regular' };
    const fontSize = node.fontSize !== figma.mixed ? node.fontSize : 16;
    const fontWeight = parseFontWeight(fontName.style);
    
    rules.push(`  font-family: ${fontName.family}, sans-serif;`);
    rules.push(`  font-size: ${fontSize}px;`);
    if (fontWeight !== '400') rules.push(`  font-weight: ${fontWeight};`);

    let lineHeightStr = 'normal';
    if (node.lineHeight !== figma.mixed && node.lineHeight.unit !== 'AUTO') {
      if (node.lineHeight.unit === 'PIXELS') {
        lineHeightStr = `${Math.round(node.lineHeight.value)}px`;
        rules.push(`  line-height: ${lineHeightStr};`);
      } else if (node.lineHeight.unit === 'PERCENT') {
        lineHeightStr = `${Math.round(node.lineHeight.value)}%`;
        rules.push(`  line-height: ${lineHeightStr};`);
      }
    }

    let letterSpacingStr = '0px';
    if (node.letterSpacing !== figma.mixed && node.letterSpacing.value !== 0) {
      if (node.letterSpacing.unit === 'PIXELS') {
        letterSpacingStr = `${node.letterSpacing.value.toFixed(1)}px`;
        rules.push(`  letter-spacing: ${letterSpacingStr};`);
      } else if (node.letterSpacing.unit === 'PERCENT') {
        const pxVal = ((node.letterSpacing.value / 100) * fontSize).toFixed(1);
        letterSpacingStr = `${pxVal}px`;
        rules.push(`  letter-spacing: ${letterSpacingStr};`);
      }
    }

    if (node.textAlignHorizontal) {
      const align = node.textAlignHorizontal.toLowerCase();
      if (align !== 'left') rules.push(`  text-align: ${align};`);
    }

    data.typography = {
      family: fontName.family,
      style: fontName.style,
      size: fontSize,
      weight: fontWeight,
      lineHeight: lineHeightStr,
      letterSpacing: letterSpacingStr,
      textAlign: node.textAlignHorizontal ? node.textAlignHorizontal.toLowerCase() : 'left'
    };
  }

  // Fills & Colors
  if ('fills' in node && Array.isArray(node.fills) && node.fills.length > 0) {
    for (const fill of node.fills) {
      if (fill.visible !== false && fill.type === 'SOLID') {
        const hex = colorToCss(fill.color, fill.opacity);
        if (node.type === 'TEXT') {
          rules.push(`  color: ${hex};`);
          data.colors.push({ label: 'Text Color', hex });
        } else {
          rules.push(`  background-color: ${hex};`);
          data.colors.push({ label: 'Background', hex });
        }
      }
    }
  }

  // Strokes / Borders
  if ('strokes' in node && Array.isArray(node.strokes) && node.strokes.length > 0) {
    for (const stroke of node.strokes) {
      if (stroke.visible !== false && stroke.type === 'SOLID') {
        const strokeColor = colorToCss(stroke.color, stroke.opacity);
        const weight = node.strokeWeight || 1;
        rules.push(`  border: ${weight}px solid ${strokeColor};`);
        data.colors.push({ label: 'Border Color', hex: strokeColor });
        data.borders = { weight, color: strokeColor };
      }
    }
  }

  // Corner Radius
  if ('cornerRadius' in node && node.cornerRadius !== figma.mixed && node.cornerRadius > 0) {
    rules.push(`  border-radius: ${node.cornerRadius}px;`);
  } else if ('topLeftRadius' in node) {
    const { topLeftRadius: tl, topRightRadius: tr, bottomRightRadius: br, bottomLeftRadius: bl } = node;
    if (tl > 0 || tr > 0 || br > 0 || bl > 0) {
      rules.push(`  border-radius: ${tl}px ${tr}px ${br}px ${bl}px;`);
    }
  }

  // Effects / Shadows
  if ('effects' in node && Array.isArray(node.effects) && node.effects.length > 0) {
    const shadows = [];
    for (const effect of node.effects) {
      if (effect.visible !== false && (effect.type === 'DROP_SHADOW' || effect.type === 'INNER_SHADOW')) {
        const isInset = effect.type === 'INNER_SHADOW' ? 'inset ' : '';
        const color = colorToCss(effect.color, effect.color.a);
        const x = effect.offset.x;
        const y = effect.offset.y;
        const blur = effect.radius;
        const spread = effect.spread || 0;
        shadows.push(`${isInset}${x}px ${y}px ${blur}px ${spread}px ${color}`);
      }
    }
    if (shadows.length > 0) {
      rules.push(`  box-shadow: ${shadows.join(', ')};`);
    }
  }

  // Opacity
  if ('opacity' in node && node.opacity < 1 && node.opacity >= 0) {
    rules.push(`  opacity: ${node.opacity.toFixed(2)};`);
  }

  data.cssText = `/* ${selector} */\n` + rules.join('\n');
  return data;
}

function handleSelection() {
  const selection = figma.currentPage.selection;
  if (!selection || selection.length === 0) {
    figma.ui.postMessage({ type: 'SELECTION_EMPTY' });
    return;
  }

  const primaryNode = selection[0];
  const data = extractNodeStyles(primaryNode);
  figma.ui.postMessage({
    type: 'SELECTION_UPDATED',
    data: data
  });
}

// Event Listeners
figma.on('selectionchange', handleSelection);
figma.on('currentpagechange', handleSelection);

figma.ui.onmessage = (msg) => {
  if (msg.type === 'NOTIFY') {
    figma.notify(msg.message, { timeout: msg.timeout || 2000 });
  } else if (msg.type === 'REQUEST_CURRENT_SELECTION') {
    handleSelection();
  }
};

// Initial run
handleSelection();
