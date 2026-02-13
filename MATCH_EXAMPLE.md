# Match Example - Industrial Symbiosis Platform

This document shows an example of a complete match recommendation with all features.

## Example Match Scenario

**Producer:** Steel Rolling Mill A  
**Consumer:** Chemical Processing Plant B  
**Match Score:** 85/100 (High Quality Match)

---

## 1. Match Overview

```json
{
  "id": "match-123-456-789",
  "producer_name": "Steel Rolling Mill A",
  "consumer_name": "Chemical Processing Plant B",
  "score": 85,
  "distance": 12.5,
  "confirmed": false,
  "created_at": "2024-01-15T10:30:00Z"
}
```

---

## 2. Waste → Resource Mapping

### Producer Waste (Steel Rolling Mill A)
- **Name:** cooling water discharge
- **Quantity:** 500 litres/day
- **State:** liquid
- **Hazard:** None

### Consumer Input (Chemical Processing Plant B)
- **Name:** cooling water
- **Quantity:** 400 litres/day
- **State:** liquid
- **Hazard:** None

**Match Type:** Direct use (no conversion needed)

---

## 3. Match Score Breakdown

| Factor | Score | Weight | Contribution |
|--------|-------|--------|--------------|
| Waste Similarity | 95% | 35% | 33.25% |
| Quantity Compatibility | 80% | 25% | 20.00% |
| Location Proximity | 100% | 25% | 25.00% |
| Hazard Match | 100% | 15% | 15.00% |
| **Total Score** | **85%** | **100%** | **85.00%** |

---

## 4. AI Reasoning

### Summary (1-2 lines)
"Excellent match identified. The steel mill's cooling water discharge perfectly matches the chemical plant's cooling water input requirements. Both facilities are located within 12.5 km, making transportation cost-effective."

### Full Reasoning
"The match between Steel Rolling Mill A and Chemical Processing Plant B demonstrates strong industrial symbiosis potential. The producer generates 500 litres/day of cooling water discharge, which exceeds the consumer's requirement of 400 litres/day, ensuring adequate supply. Both materials are in liquid state with no hazardous properties, eliminating conversion requirements. The proximity of 12.5 km minimizes transportation costs and environmental impact. The waste similarity score of 95% indicates near-perfect material compatibility, while the quantity compatibility of 80% shows good supply-demand alignment. This match represents a high-value opportunity for circular economy implementation."

---

## 5. Conversion Details

- **Conversion Needed:** No
- **Type:** N/A (Direct use)
- **Difficulty:** N/A
- **Estimated Cost:** $0 (No conversion required)
- **Recommended Converter:** N/A

---

## 6. Distance & Location

- **Distance:** 12.5 km
- **Producer Location:** 12.34°N, 56.78°E
- **Consumer Location:** 12.45°N, 56.89°E
- **Transportation:** Local match (within 50 km)

---

## 7. Compatibility Tags

- ✅ Liquid State
- ✅ Direct Use
- ✅ Local Match
- ✅ High Compatibility

---

## 8. Side-by-Side Comparison

| Feature | Producer (Steel Rolling Mill A) | Consumer (Chemical Processing Plant B) |
|---------|--------------------------------|----------------------------------------|
| **Waste/Input Type** | cooling water discharge | cooling water |
| **Quantity** | 500 litres/day | 400 litres/day |
| **State** | liquid | liquid |
| **Hazard** | None | None |
| **Distance** | Steel Rolling Mill A | Chemical Processing Plant B (12.5 km away) |

---

## 9. Visual Representation

### Match Score Meter
```
    ╭─────────╮
    │   85    │  ← Circular meter showing 85/100
    │  Score  │     Color: Green (>75)
    ╰─────────╯
```

### Confidence Breakdown Bars
```
Waste Similarity:     ████████████████████ 95% (35% weight)
Quantity Compatible:  ████████████████░░░░ 80% (25% weight)
Location Proximity:   ████████████████████ 100% (25% weight)
Hazard Match:         ████████████████████ 100% (15% weight)
```

---

## 10. Example API Response

```json
{
  "profile_id": "profile-producer-123",
  "matches": [
    {
      "id": "match-123-456-789",
      "waste_id": "cooling water discharge",
      "producer_id": "profile-producer-123",
      "candidate_id": "profile-consumer-456",
      "producer_name": "Steel Rolling Mill A",
      "consumer_name": "Chemical Processing Plant B",
      "producer_location": {
        "lat": 12.34,
        "lng": 56.78
      },
      "consumer_location": {
        "lat": 12.45,
        "lng": 56.89
      },
      "distance": 12.5,
      "score": 85,
      "waste_mapping": {
        "producer_waste": {
          "name": "cooling water discharge",
          "quantity": "500 litres/day",
          "state": "liquid",
          "hazard": ""
        },
        "consumer_input": {
          "name": "cooling water",
          "quantity": "400 litres/day",
          "state": "liquid",
          "hazard": ""
        }
      },
      "conversion": {
        "needed": false,
        "type": "",
        "difficulty": "",
        "cost": ""
      },
      "confidence": {
        "waste_similarity": 95,
        "quantity_compatible": 80,
        "location_proximity": 100,
        "hazard_match": 100,
        "waste_similarity_weight": 0.35,
        "quantity_compatible_weight": 0.25,
        "location_proximity_weight": 0.25,
        "hazard_match_weight": 0.15
      },
      "reasoning_summary": "Excellent match identified. The steel mill's cooling water discharge perfectly matches the chemical plant's cooling water input requirements. Both facilities are located within 12.5 km, making transportation cost-effective.",
      "full_reasoning": "The match between Steel Rolling Mill A and Chemical Processing Plant B demonstrates strong industrial symbiosis potential. The producer generates 500 litres/day of cooling water discharge, which exceeds the consumer's requirement of 400 litres/day, ensuring adequate supply. Both materials are in liquid state with no hazardous properties, eliminating conversion requirements. The proximity of 12.5 km minimizes transportation costs and environmental impact. The waste similarity score of 95% indicates near-perfect material compatibility, while the quantity compatibility of 80% shows good supply-demand alignment. This match represents a high-value opportunity for circular economy implementation.",
      "compatibility_tags": [
        "Liquid State",
        "Direct Use",
        "Local Match"
      ],
      "conversion_needed": false,
      "conversion_description": "",
      "recommended_converter": "",
      "estimated_cost": "",
      "created_at": "2024-01-15T10:30:00Z",
      "confirmed": false,
      "confirmed_at": null
    }
  ]
}
```

---

## 11. Another Example: Match Requiring Conversion

### Scenario: Waste Slag → Construction Material

**Producer:** Steel Rolling Mill A  
**Consumer:** Construction Company C  
**Match Score:** 72/100 (Medium-High Quality Match)

```json
{
  "id": "match-987-654-321",
  "producer_name": "Steel Rolling Mill A",
  "consumer_name": "Construction Company C",
  "score": 72,
  "distance": 45.2,
  "waste_mapping": {
    "producer_waste": {
      "name": "waste slag",
      "quantity": "200 tons/month",
      "state": "solid",
      "hazard": "Low toxicity"
    },
    "consumer_input": {
      "name": "aggregate material",
      "quantity": "180 tons/month",
      "state": "solid",
      "hazard": "None"
    }
  },
  "conversion": {
    "needed": true,
    "type": "Crushing and screening to produce construction aggregate",
    "difficulty": "medium",
    "cost": "$15,000 - $25,000"
  },
  "confidence": {
    "waste_similarity": 75,
    "quantity_compatible": 90,
    "location_proximity": 80,
    "hazard_match": 60
  },
  "reasoning_summary": "Good match with conversion required. Slag needs processing before use as construction aggregate. Medium difficulty conversion with moderate cost.",
  "compatibility_tags": [
    "Solid State",
    "Requires Conversion",
    "Regional Match"
  ]
}
```

---

## 12. Low Score Example

### Scenario: Incompatible Match

**Producer:** Steel Rolling Mill A  
**Consumer:** Food Processing Plant D  
**Match Score:** 35/100 (Low Quality Match)

```json
{
  "id": "match-111-222-333",
  "producer_name": "Steel Rolling Mill A",
  "consumer_name": "Food Processing Plant D",
  "score": 35,
  "distance": 250.5,
  "waste_mapping": {
    "producer_waste": {
      "name": "waste slag",
      "quantity": "200 tons/month",
      "state": "solid",
      "hazard": "Low toxicity"
    },
    "consumer_input": {
      "name": "organic materials",
      "quantity": "50 tons/month",
      "state": "solid",
      "hazard": "None"
    }
  },
  "conversion": {
    "needed": true,
    "type": "Complex chemical processing required - not recommended",
    "difficulty": "hard",
    "cost": "$100,000+"
  },
  "confidence": {
    "waste_similarity": 20,
    "quantity_compatible": 40,
    "location_proximity": 20,
    "hazard_match": 30
  },
  "reasoning_summary": "Poor match. Material incompatibility and high conversion costs make this symbiosis unfeasible.",
  "compatibility_tags": [
    "Solid State",
    "Requires Conversion",
    "Long Distance",
    "Hazardous Material"
  ]
}
```

---

## Summary

The matching system evaluates:
1. **Material Compatibility** - How well waste matches input needs
2. **Quantity Alignment** - Supply vs demand matching
3. **Geographic Proximity** - Transportation feasibility
4. **Safety & Hazard** - Risk assessment
5. **Conversion Requirements** - Processing needs and costs

Matches are scored 0-100 and color-coded:
- 🔴 **Red (< 50):** Poor match, not recommended
- 🟡 **Yellow (50-75):** Moderate match, requires evaluation
- 🟢 **Green (> 75):** High-quality match, recommended

