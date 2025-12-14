# 🎯 Prompt Template — Copy & Paste

Use this template each time you want a component audit:

---

## Template (Copy This)

```
## Component Audit Request

**Component Name:** [e.g., Button, Checkbox, Menu Item]

**Atomic Level:** [atom / molecule / organism]

**Platforms:** [Web only / Mobile Native only / Web + Mobile Native]

**JSON Data:**
[Paste the component JSON here OR attach as .json file]

**Screenshots:** [Attach images]

**Specific Concerns (optional):**
[e.g., "Not sure if contrast passes on hover", "Need to verify touch target size"]

---

Please generate a full Design Audit & Handoff report.
```

---

## Example Filled In

```
## Component Audit Request

**Component Name:** Checkbox

**Atomic Level:** atom

**Platforms:** Web + Mobile Native

**JSON Data:**
{
  "Checkbox": {
    "name": "Checkbox",
    "atomicLevel": "atom",
    "propertyDefinitions": [
      { "name": "Checked", "type": "BOOLEAN" },
      { "name": "Label", "type": "TEXT" },
      { "name": "State", "type": "VARIANT", "values": ["Default", "Hover", "Focus", "Disabled"] }
    ],
    "variants": [
      {
        "name": "State=Default, Checked=false",
        "css": {
          "colors": { "border": "#D1D5DB", "background": "#FFFFFF" }
        }
      },
      {
        "name": "State=Default, Checked=true",
        "css": {
          "colors": { "border": "#0B2130", "background": "#0B2130", "checkmark": "#FFFFFF" }
        }
      }
    ]
  }
}

**Screenshots:** [2 images attached showing unchecked and checked states]

**Specific Concerns:**
- Verify the checkmark icon has enough contrast
- Not sure if we need an indeterminate state

---

Please generate a full Design Audit & Handoff report.
```

---

## Minimal Request (Quick Audit)

If you just want a quick review:

```
Quick audit for [Component Name]:
- Platforms: [Web/Mobile/Both]
- JSON: [paste]
- Screenshot: [attach]
```

---

## Tips

1. **More JSON detail = better audit** — Include CSS values for accurate contrast checks
2. **Multiple screenshots help** — Show all states if they're on different frames
3. **Mention your concerns** — I'll prioritize checking those specific areas
4. **Attach vs paste** — For large JSON, attach as a .json file

---

*Save this file for reference when requesting audits.*
