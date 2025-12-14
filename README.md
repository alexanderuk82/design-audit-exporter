# Design Audit Exporter — Figma Plugin

A Figma plugin that exports component data in the exact format needed for accessibility audits and developer handoff.

## Installation

### Option 1: Quick Install (Development)

1. **Download the plugin folder** to your computer

2. **Open Figma Desktop App**

3. **Go to Plugins:**
   - Menu → Plugins → Development → Import plugin from manifest...
   - Or press `Cmd/Ctrl + Shift + P` and search "Import plugin"

4. **Select the `manifest.json`** file from this folder

5. **Done!** The plugin will appear in Plugins → Development → Design Audit Exporter

### Option 2: Build from TypeScript

If you want to modify the plugin:

```bash
# Install TypeScript
npm install -g typescript

# Navigate to plugin folder
cd figma-plugin

# Compile TypeScript to JavaScript
npx tsc code.ts --target ES2017 --lib ES2017,DOM --outFile code.js

# Or use the provided tsconfig
npx tsc
```

## Usage

### 1. Select a Component

In Figma, select one of:
- A **Component** (main component)
- A **Component Set** (with variants)
- An **Instance** (will find its main component)

### 2. Run the Plugin

- Menu → Plugins → Development → Design Audit Exporter
- Choose "Export Component JSON" or "Export with Screenshot"

### 3. Copy the Output

- Click "Copy JSON to Clipboard"
- Paste into your audit request

## What Gets Exported

The plugin extracts:

| Data | Description |
|------|-------------|
| **name** | Component name |
| **atomicLevel** | atom / molecule / organism (auto-detected) |
| **figmaUrl** | Direct link to the component in Figma |
| **propertyDefinitions** | All component properties (BOOLEAN, TEXT, VARIANT, INSTANCE_SWAP) |
| **variants** | Each variant with its CSS-like properties |

### Variant CSS Properties

For each variant, the plugin extracts:

- **spacing**: padding, gap (with token names if bound)
- **colors**: background, border, text colors (with tokens)
- **typography**: fontFamily, fontSize, fontWeight, lineHeight
- **layout**: flexDirection, alignItems, justifyContent, width, height
- **effects**: boxShadow, borderRadius, blur

## Example Output

```json
{
  "name": "Menu Item",
  "atomicLevel": "molecule",
  "figmaUrl": "https://www.figma.com/file/abc123?node-id=123:456",
  "propertyDefinitions": [
    {
      "name": "State",
      "type": "VARIANT",
      "variantOptions": ["Default", "Hover", "Disabled"]
    },
    {
      "name": "Has Icon",
      "type": "BOOLEAN",
      "defaultValue": true
    }
  ],
  "variants": [
    {
      "name": "State=Default",
      "properties": { "State": "Default" },
      "css": {
        "colors": {
          "color": "#1E1E1E",
          "colorToken": "--color-text-default"
        },
        "typography": {
          "fontFamily": "Inter",
          "fontSize": "16px",
          "fontWeight": "400"
        }
      }
    }
  ]
}
```

## Design Tokens

The plugin automatically detects bound variables (design tokens) and includes both:
- The **raw value** (e.g., `"#1E1E1E"`)
- The **token name** (e.g., `"--color-text-default"`)

This helps auditors verify token usage compliance.

## Troubleshooting

### "Please select a Component" error
Make sure you've selected a Component, Component Set, or Instance — not a regular frame or group.

### Empty variant CSS
Some CSS properties may be empty if they use default values or aren't applicable to that node type.

### Token names not showing
Tokens only appear if the property is bound to a Figma variable. Raw color/spacing values that aren't tokenized will only show the computed value.

## Requirements

- Figma Desktop App (recommended) or Figma in Chrome
- Plugin API version 1.0.0+
- `documentAccess: "dynamic-page"` enabled

## Files

```
figma-plugin/
├── manifest.json    # Plugin configuration
├── code.ts          # Main plugin logic (TypeScript)
├── code.js          # Compiled JavaScript (for Figma)
├── ui.html          # Plugin UI
└── README.md        # This file
```

## License

MIT — Free to use and modify.

---

*Created for the Design System Accessibility Audit workflow*
