# Match Card UI Example

This shows how a match appears in the frontend interface.

## Visual Layout

```
┌─────────────────────────────────────────────────────────────────────┐
│  Steel Rolling Mill A ↔ Chemical Processing Plant B    [✓ Confirmed]│
│  Match ID: match-123... • Created: Jan 15, 2024          [85 Score] │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │  Waste → Resource Mapping                                    │  │
│  │                                                               │  │
│  │  ┌──────────────────────┐    ┌──────────────────────┐        │  │
│  │  │ 🔴 Producer Waste    │    │ 🟢 Consumer Input   │        │  │
│  │  │ cooling water       │ →  │ cooling water       │        │  │
│  │  │ 500 litres/day      │    │ 400 litres/day      │        │  │
│  │  │ liquid              │    │ liquid              │        │  │
│  │  └──────────────────────┘    └──────────────────────┘        │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  [Liquid State] [Direct Use] [Local Match]                        │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │ 💡 AI Reasoning Summary                                      │  │
│  │ Excellent match identified. The steel mill's cooling water   │  │
│  │ discharge perfectly matches the chemical plant's cooling    │  │
│  │ water input requirements. Both facilities are located       │  │
│  │ within 12.5 km, making transportation cost-effective.         │  │
│  │ [Show Full Reasoning ▼]                                      │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │ 🔄 Conversion Needed: No • EASY                              │  │
│  │ Type: N/A (Direct use)                                      │  │
│  │ Estimated Cost: $0                                           │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │ 📍 Distance Between Companies                                 │  │
│  │                                                               │  │
│  │  12.5 km                                                     │  │
│  │  Steel Rolling Mill A → Chemical Processing Plant B         │  │
│  │                                                               │  │
│  │  [Map Preview Placeholder]                                   │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │ 📊 Match Confidence Breakdown                                │  │
│  │                                                               │  │
│  │ Waste Similarity        95% ████████████████████ (35%)      │  │
│  │ Quantity Compatibility  80% ████████████████░░░░ (25%)      │  │
│  │ Location Proximity     100% ████████████████████ (25%)      │  │
│  │ Hazard Match           100% ████████████████████ (15%)      │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐  │
│  │ 📋 Side-by-Side Comparison                                   │  │
│  │                                                               │  │
│  │ Feature          │ Producer              │ Consumer           │  │
│  │ ─────────────────┼──────────────────────┼───────────────────│  │
│  │ Waste/Input Type │ cooling water        │ cooling water      │  │
│  │ Quantity         │ 500 litres/day       │ 400 litres/day     │  │
│  │ State            │ liquid               │ liquid             │  │
│  │ Hazard           │ None                 │ None               │  │
│  │ Distance         │ Steel Rolling Mill A │ Chemical Plant B   │  │
│  │                  │                      │ (12.5 km away)     │  │
│  └─────────────────────────────────────────────────────────────┘  │
│                                                                     │
│  [View Details] [Contact Company]              [Confirm Match ✓]    │
└─────────────────────────────────────────────────────────────────────┘
```

## Color Coding

### Score Meter Colors:
- **Red (< 50):** Poor match
- **Yellow (50-75):** Moderate match  
- **Green (> 75):** High-quality match

### Conversion Difficulty:
- **Green (Easy):** Simple processing
- **Yellow (Medium):** Moderate complexity
- **Red (Hard):** Complex conversion

## Interactive Features

1. **Expandable Reasoning:** Click "Show Full Reasoning" to see detailed AI analysis
2. **Confirm Match:** Button to confirm and track the match
3. **View Details:** Navigate to detailed match view (placeholder)
4. **Contact Company:** Future feature to initiate communication

## Responsive Design

- **Desktop:** Full card with all sections visible
- **Tablet:** Stacked layout with collapsible sections
- **Mobile:** Compact view with key information prioritized

