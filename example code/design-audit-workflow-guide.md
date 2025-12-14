# Design Audit Workflow Guide

## What You Need to Provide

For each component audit, send me these **3 things**:

---

### 1. Component JSON from Figma

Export or copy the component data in this structure:

```json
{
  "ComponentName": {
    "name": "Component Name",
    "description": "Keywords or description",
    "atomicLevel": "atom | molecule | organism",
    "figmaUrl": "https://www.figma.com/file/...",
    "propertyDefinitions": [
      {
        "name": "PropertyName",
        "type": "BOOLEAN | TEXT | VARIANT | INSTANCE_SWAP"
      }
    ],
    "variants": [
      {
        "name": "State=Default",
        "properties": { "State": "Default" },
        "css": {
          "spacing": { "gap": "...", "padding": "..." },
          "colors": { "color": "...", "background": "..." },
          "typography": { 
            "fontSize": "...", 
            "fontFamily": "...", 
            "fontWeight": "...", 
            "lineHeight": "..." 
          }
        }
      }
    ]
  }
}
```

**Minimum required fields:**
- `name` — Component name
- `atomicLevel` — atom, molecule, or organism
- `variants` — Array of state variants with CSS values
- `propertyDefinitions` — Component properties (booleans, text, etc.)

---

### 2. Screenshot(s) of the Component

Upload one or more images showing:

| Image | Purpose |
|-------|---------|
| **Component overview** | All variants/states visible if possible |
| **State variants** | If states are on separate frames |
| **Context usage** | Optional: component in real UI context |

**Tips for screenshots:**
- Include the Figma frame/layer names visible if possible
- Show all designed states (Default, Hover, Disabled, etc.)
- If there's a focus state, include it
- Dark mode variant? Include it

---

### 3. Platform Target

Tell me which platforms this is for:

- [ ] **Web only**
- [ ] **Mobile Native only** (iOS + Android)
- [ ] **Web + Mobile Native** (both)

This affects:
- Touch target requirements (44px vs 48dp)
- Whether Hover state is needed
- Accessibility API specs (ARIA vs UIAccessibility vs AccessibilityNodeInfo)
- Keyboard interaction section (Web only)

---

## Example Request Format

```
Hey Claude, please audit this component:

**Component:** [Name]
**Platforms:** Web + Mobile Native
**JSON:** [paste or attach file]
**Screenshots:** [attach images]

Any specific concerns: [optional - e.g., "not sure about the contrast on hover state"]
```

---

## What You'll Receive

A complete HTML audit report with:

| Section | Content |
|---------|---------|
| **Score Card** | Design readiness score (0-100) based on states, contrast, tokens |
| **Component Data** | Parsed from your JSON — metadata, properties, tokens |
| **State Variants** | Visual preview + specs for each state, missing states flagged |
| **Platform Requirements** | Web vs iOS vs Android differences |
| **WCAG Compliance** | Contrast ratios, touch targets, font sizes |
| **Screen Reader Announcements** | What AT should announce per platform |
| **ARIA Attributes** | Web accessibility implementation specs |
| **Keyboard Interaction** | Required keyboard behaviors (Web only) |
| **Action Items** | Prioritized checklist: Critical → High → Optional |

---

## Scoring System

The Design Readiness score is calculated as:

| Criteria | Points |
|----------|--------|
| Default state designed | +20 |
| Hover state designed | +20 (Web) / +10 (Mobile) |
| Focus state designed | +20 |
| Disabled state designed | +15 |
| Pressed state designed | +10 (Mobile) / +5 (Web) |
| Uses design tokens | +15 |
| Colour contrast passes | +10 |
| Touch targets ≥44/48px | +10 |
| Component properties defined | +10 |

**Deductions:**
- Missing Focus state: −12 to −20 (critical)
- Missing Hover state (Web): −10
- Contrast failure: −6 per failure
- No tokens used: −15

**Score interpretation:**
- **90-100:** Ready for handoff ✅
- **75-89:** Almost ready, minor fixes needed 🟡
- **50-74:** Needs work before handoff 🟠
- **<50:** Not ready, major gaps 🔴

---

## Quick Checklist Before Sending

Before requesting an audit, verify you have:

- [ ] Component JSON with variants and CSS values
- [ ] Screenshot(s) of the component
- [ ] Confirmed which platforms (Web/Mobile/Both)
- [ ] Noted any specific concerns or questions

---

## Optional: Figma Plugin for JSON Export

If you need a consistent way to export component data, consider:

1. **Design Tokens** plugin — exports tokens
2. **Figma to JSON** — exports component structure
3. **Custom plugin** — we could build one that exports exactly what we need

Let me know if you want to explore building a custom export plugin.

---

## File Naming Convention

Reports will be named:
```
{component-name}-audit-{version}.html
```

Examples:
- `menu-item-audit-v1.html`
- `button-audit-v2.html`
- `checkbox-group-audit-v1.html`

---

*Template Version: 1.0 | Last Updated: December 2024*
