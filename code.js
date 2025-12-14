// Design Audit Exporter - Figma Plugin
// Extracts component data in the format needed for accessibility audits

figma.showUI(__html__, { 
  width: 600, 
  height: 650,
  themeColors: true 
});

if (figma.command === 'export-component') {
  handleExport(false);
} else if (figma.command === 'export-with-screenshot') {
  handleExport(true);
}

async function handleExport(includeScreenshot) {
  const selection = figma.currentPage.selection;
  
  if (selection.length === 0) {
    figma.ui.postMessage({ 
      type: 'error', 
      message: 'Please select a component or component set first.' 
    });
    return;
  }

  const node = selection[0];
  
  if (node.type !== 'COMPONENT' && node.type !== 'COMPONENT_SET' && node.type !== 'INSTANCE') {
    figma.ui.postMessage({ 
      type: 'error', 
      message: 'Please select a Component, Component Set, or Instance.' 
    });
    return;
  }

  try {
    const exportData = await extractComponentData(node);
    let screenshotData = null;
    
    if (includeScreenshot) {
      screenshotData = await exportScreenshot(node);
    }

    figma.ui.postMessage({ 
      type: 'success', 
      data: exportData,
      screenshot: screenshotData
    });
  } catch (error) {
    figma.ui.postMessage({ 
      type: 'error', 
      message: 'Export failed: ' + error 
    });
  }
}

async function extractComponentData(node) {
  let componentNode;

  if (node.type === 'INSTANCE') {
    const mainComponent = await node.getMainComponentAsync();
    if (!mainComponent) throw new Error('Could not find main component');
    
    if (mainComponent.parent && mainComponent.parent.type === 'COMPONENT_SET') {
      componentNode = mainComponent.parent;
    } else {
      componentNode = mainComponent;
    }
  } else if (node.type === 'COMPONENT') {
    if (node.parent && node.parent.type === 'COMPONENT_SET') {
      componentNode = node.parent;
    } else {
      componentNode = node;
    }
  } else {
    componentNode = node;
  }

  const propertyDefinitions = extractPropertyDefinitions(componentNode);
  const variants = await extractVariants(componentNode);
  const atomicLevel = determineAtomicLevel(componentNode, propertyDefinitions);

  return {
    name: componentNode.name,
    description: componentNode.description || '',
    atomicLevel: atomicLevel,
    figmaUrl: 'https://www.figma.com/file/' + figma.fileKey + '?node-id=' + encodeURIComponent(componentNode.id),
    figmaNodeId: componentNode.id,
    propertyDefinitions: propertyDefinitions,
    variants: variants,
    exportedAt: new Date().toISOString()
  };
}

function extractPropertyDefinitions(node) {
  const definitions = [];
  
  if (node.componentPropertyDefinitions) {
    for (const [fullName, def] of Object.entries(node.componentPropertyDefinitions)) {
      const propDef = { name: fullName, type: def.type };

      if (def.type === 'VARIANT' && def.variantOptions) {
        propDef.variantOptions = def.variantOptions;
        propDef.defaultValue = def.defaultValue;
      } else {
        propDef.defaultValue = def.defaultValue;
      }

      definitions.push(propDef);
    }
  }

  return definitions;
}

async function extractVariants(node) {
  const variants = [];

  if (node.type === 'COMPONENT_SET') {
    for (const child of node.children) {
      if (child.type === 'COMPONENT') {
        variants.push(await extractSingleVariant(child));
      }
    }
  } else if (node.type === 'COMPONENT') {
    variants.push(await extractSingleVariant(node));
  }

  return variants;
}

async function extractSingleVariant(component) {
  const properties = {};
  const nameParts = component.name.split(',').map(function(p) { return p.trim(); });
  
  for (const part of nameParts) {
    const parts = part.split('=').map(function(s) { return s.trim(); });
    if (parts[0] && parts[1]) {
      properties[parts[0]] = parts[1];
    }
  }

  return {
    name: component.name,
    properties: properties,
    css: {
      spacing: extractSpacing(component),
      colors: await extractColors(component),
      typography: extractTypography(component),
      layout: extractLayout(component),
      effects: extractEffects(component)
    }
  };
}

function extractSpacing(node) {
  const spacing = {};

  if (node.paddingLeft !== undefined) spacing.paddingLeft = node.paddingLeft + 'px';
  if (node.paddingRight !== undefined) spacing.paddingRight = node.paddingRight + 'px';
  if (node.paddingTop !== undefined) spacing.paddingTop = node.paddingTop + 'px';
  if (node.paddingBottom !== undefined) spacing.paddingBottom = node.paddingBottom + 'px';
  if (node.itemSpacing !== undefined) spacing.gap = node.itemSpacing + 'px';

  if (node.boundVariables) {
    if (node.boundVariables.paddingLeft) spacing.paddingLeftToken = getVariableName(node.boundVariables.paddingLeft);
    if (node.boundVariables.paddingRight) spacing.paddingRightToken = getVariableName(node.boundVariables.paddingRight);
    if (node.boundVariables.paddingTop) spacing.paddingTopToken = getVariableName(node.boundVariables.paddingTop);
    if (node.boundVariables.paddingBottom) spacing.paddingBottomToken = getVariableName(node.boundVariables.paddingBottom);
    if (node.boundVariables.itemSpacing) spacing.gapToken = getVariableName(node.boundVariables.itemSpacing);
  }

  return spacing;
}

async function extractColors(node) {
  const colors = {};

  if (node.fills && Array.isArray(node.fills)) {
    const solidFill = node.fills.find(function(f) { return f.type === 'SOLID' && f.visible !== false; });
    if (solidFill) {
      colors.background = rgbToHex(solidFill.color);
      colors.backgroundOpacity = Math.round((solidFill.opacity || 1) * 100) + '%';
    }
    if (node.boundVariables && node.boundVariables.fills) {
      colors.backgroundToken = getVariableName(node.boundVariables.fills);
    }
  }

  if (node.strokes && Array.isArray(node.strokes)) {
    const solidStroke = node.strokes.find(function(s) { return s.type === 'SOLID' && s.visible !== false; });
    if (solidStroke) colors.borderColor = rgbToHex(solidStroke.color);
  }

  const textNode = findTextNode(node);
  if (textNode && textNode.fills && Array.isArray(textNode.fills)) {
    const solidTextFill = textNode.fills.find(function(f) { return f.type === 'SOLID' && f.visible !== false; });
    if (solidTextFill) colors.color = rgbToHex(solidTextFill.color);
    if (textNode.boundVariables && textNode.boundVariables.fills) {
      colors.colorToken = getVariableName(textNode.boundVariables.fills);
    }
  }

  return colors;
}

function extractTypography(node) {
  const typography = {};
  const textNode = findTextNode(node);
  
  if (textNode && textNode.type === 'TEXT') {
    if (typeof textNode.fontSize === 'number') typography.fontSize = textNode.fontSize + 'px';
    if (textNode.fontName && textNode.fontName !== figma.mixed) {
      typography.fontFamily = textNode.fontName.family;
      typography.fontStyle = textNode.fontName.style;
    }
    if (typeof textNode.fontWeight === 'number') typography.fontWeight = textNode.fontWeight + '';
    if (textNode.lineHeight && textNode.lineHeight !== figma.mixed) {
      if (textNode.lineHeight.unit === 'PERCENT') typography.lineHeight = textNode.lineHeight.value + '%';
      else if (textNode.lineHeight.unit === 'PIXELS') typography.lineHeight = textNode.lineHeight.value + 'px';
      else typography.lineHeight = 'normal';
    }
    if (textNode.letterSpacing && textNode.letterSpacing !== figma.mixed) {
      if (textNode.letterSpacing.unit === 'PERCENT') typography.letterSpacing = textNode.letterSpacing.value + '%';
      else typography.letterSpacing = textNode.letterSpacing.value + 'px';
    }
  }

  return typography;
}

function extractLayout(node) {
  const layout = {};

  if (node.layoutMode && node.layoutMode !== 'NONE') {
    layout.display = 'flex';
    layout.flexDirection = node.layoutMode === 'HORIZONTAL' ? 'row' : 'column';
    
    if (node.primaryAxisAlignItems === 'MIN') layout.justifyContent = 'flex-start';
    else if (node.primaryAxisAlignItems === 'CENTER') layout.justifyContent = 'center';
    else if (node.primaryAxisAlignItems === 'MAX') layout.justifyContent = 'flex-end';
    else if (node.primaryAxisAlignItems === 'SPACE_BETWEEN') layout.justifyContent = 'space-between';
    
    if (node.counterAxisAlignItems === 'MIN') layout.alignItems = 'flex-start';
    else if (node.counterAxisAlignItems === 'CENTER') layout.alignItems = 'center';
    else if (node.counterAxisAlignItems === 'MAX') layout.alignItems = 'flex-end';
    else if (node.counterAxisAlignItems === 'BASELINE') layout.alignItems = 'baseline';
  }

  if (node.width !== undefined) layout.width = Math.round(node.width) + 'px';
  if (node.height !== undefined) layout.height = Math.round(node.height) + 'px';
  if (node.minWidth) layout.minWidth = node.minWidth + 'px';
  if (node.minHeight) layout.minHeight = node.minHeight + 'px';

  return layout;
}

function extractEffects(node) {
  const effects = {};

  if (node.effects && Array.isArray(node.effects)) {
    const shadows = node.effects.filter(function(e) { 
      return (e.type === 'DROP_SHADOW' || e.type === 'INNER_SHADOW') && e.visible; 
    });
    
    if (shadows.length > 0) {
      const shadowStrings = shadows.map(function(shadow) {
        const inset = shadow.type === 'INNER_SHADOW' ? 'inset ' : '';
        const color = 'rgba(' + Math.round(shadow.color.r * 255) + ', ' + Math.round(shadow.color.g * 255) + ', ' + Math.round(shadow.color.b * 255) + ', ' + shadow.color.a.toFixed(2) + ')';
        return inset + shadow.offset.x + 'px ' + shadow.offset.y + 'px ' + shadow.radius + 'px ' + (shadow.spread || 0) + 'px ' + color;
      });
      effects.boxShadow = shadowStrings.join(', ');
    }

    const blur = node.effects.find(function(e) { return e.type === 'LAYER_BLUR' && e.visible; });
    if (blur) effects.filter = 'blur(' + blur.radius + 'px)';
  }

  if (node.cornerRadius !== undefined) {
    if (typeof node.cornerRadius === 'number' && node.cornerRadius > 0) {
      effects.borderRadius = node.cornerRadius + 'px';
    } else if (node.cornerRadius === figma.mixed) {
      effects.borderRadius = node.topLeftRadius + 'px ' + node.topRightRadius + 'px ' + node.bottomRightRadius + 'px ' + node.bottomLeftRadius + 'px';
    }
  }

  return effects;
}

function findTextNode(node) {
  if (node.type === 'TEXT') return node;
  if (node.children) {
    for (const child of node.children) {
      const textNode = findTextNode(child);
      if (textNode) return textNode;
    }
  }
  return null;
}

function rgbToHex(color) {
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  return '#' + r.toString(16).padStart(2, '0').toUpperCase() + g.toString(16).padStart(2, '0').toUpperCase() + b.toString(16).padStart(2, '0').toUpperCase();
}

function getVariableName(boundVar) {
  if (!boundVar) return '';
  try {
    const varId = Array.isArray(boundVar) ? boundVar[0].id : boundVar.id;
    if (varId) {
      const variable = figma.variables.getVariableById(varId);
      return variable ? variable.name : varId;
    }
  } catch (e) {}
  return '';
}

function determineAtomicLevel(node, properties) {
  let childCount = 0;
  let hasNestedComponents = false;
  
  if (node.children) {
    childCount = node.children.length;
    for (const child of node.children) {
      if (child.type === 'INSTANCE' || child.type === 'COMPONENT') {
        hasNestedComponents = true;
        break;
      }
      if (child.children) {
        for (const gc of child.children) {
          if (gc.type === 'INSTANCE' || gc.type === 'COMPONENT') {
            hasNestedComponents = true;
            break;
          }
        }
      }
    }
  }

  const propCount = properties.length;
  if (!hasNestedComponents && propCount <= 3 && childCount <= 5) return 'atom';
  if (hasNestedComponents || (propCount > 3 && propCount <= 8)) return 'molecule';
  if (propCount > 8 || childCount > 20) return 'organism';
  return 'molecule';
}

async function exportScreenshot(node) {
  try {
    const bytes = await node.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: 2 } });
    return 'data:image/png;base64,' + figma.base64Encode(bytes);
  } catch (e) {
    return '';
  }
}

figma.ui.onmessage = async function(msg) {
  if (msg.type === 'export') {
    await handleExport(msg.includeScreenshot || false);
  } else if (msg.type === 'close') {
    figma.closePlugin();
  }
};
