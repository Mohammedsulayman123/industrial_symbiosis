package main

import (
	"math"
	"strings"
)

// CalculateDistance calculates the distance between two locations using the Haversine formula
// Returns distance in kilometers
func CalculateDistance(loc1, loc2 Location) float64 {
	const earthRadiusKm = 6371.0

	lat1Rad := loc1.Lat * math.Pi / 180
	lat2Rad := loc2.Lat * math.Pi / 180
	deltaLat := (loc2.Lat - loc1.Lat) * math.Pi / 180
	deltaLng := (loc2.Lng - loc1.Lng) * math.Pi / 180

	a := math.Sin(deltaLat/2)*math.Sin(deltaLat/2) +
		math.Cos(lat1Rad)*math.Cos(lat2Rad)*
			math.Sin(deltaLng/2)*math.Sin(deltaLng/2)
	c := 2 * math.Atan2(math.Sqrt(a), math.Sqrt(1-a))

	return earthRadiusKm * c
}

// CalculateConfidenceBreakdown calculates confidence scores for different match factors
func CalculateConfidenceBreakdown(match *MatchRecommendation, producer, consumer *IndustryProfile) MatchConfidenceBreakdown {
	// Find the waste output from producer
	var wasteOutput *Output
	for i := range producer.Outputs {
		if strings.Contains(strings.ToLower(producer.Outputs[i].Name), strings.ToLower(match.WasteID)) ||
			producer.Outputs[i].Name == match.WasteID {
			wasteOutput = &producer.Outputs[i]
			break
		}
	}

	// Find matching input from consumer
	var matchingInput string
	for _, input := range consumer.Inputs {
		if strings.Contains(strings.ToLower(input), strings.ToLower(match.WasteID)) ||
			strings.Contains(strings.ToLower(input), strings.ToLower(wasteOutput.Name)) {
			matchingInput = input
			break
		}
	}

	// Calculate waste similarity (0-100)
	wasteSimilarity := 0.0
	if wasteOutput != nil && matchingInput != "" {
		// Simple similarity based on name matching
		wasteName := strings.ToLower(wasteOutput.Name)
		inputName := strings.ToLower(matchingInput)
		if wasteName == inputName {
			wasteSimilarity = 100.0
		} else if strings.Contains(wasteName, inputName) || strings.Contains(inputName, wasteName) {
			wasteSimilarity = 75.0
		} else {
			// Check for common keywords
			commonWords := []string{"waste", "water", "heat", "metal", "chemical", "slag", "cooling"}
			for _, word := range commonWords {
				if strings.Contains(wasteName, word) && strings.Contains(inputName, word) {
					wasteSimilarity = 60.0
					break
				}
			}
		}
	}

	// Calculate quantity compatibility (0-100)
	quantityCompatible := 50.0 // Default moderate compatibility
	if wasteOutput != nil {
		// Simple heuristic: if quantities are mentioned, try to match
		// In a real system, this would parse and compare quantities
		quantityCompatible = 70.0 // Assume moderate compatibility
	}

	// Calculate location proximity (0-100)
	distance := CalculateDistance(producer.Location, consumer.Location)
	locationProximity := 100.0
	if distance > 0 {
		// Score decreases with distance
		// 0-10km: 100, 10-50km: 80, 50-100km: 60, 100-200km: 40, >200km: 20
		if distance <= 10 {
			locationProximity = 100.0
		} else if distance <= 50 {
			locationProximity = 80.0
		} else if distance <= 100 {
			locationProximity = 60.0
		} else if distance <= 200 {
			locationProximity = 40.0
		} else {
			locationProximity = 20.0
		}
	}

	// Calculate hazard match (0-100)
	hazardMatch := 80.0 // Default: assume compatible
	if wasteOutput != nil {
		// Check if both have hazard tags
		hasHazard := false
		for _, tag := range wasteOutput.Tags {
			if strings.Contains(strings.ToLower(tag), "hazard") ||
				strings.Contains(strings.ToLower(tag), "toxic") ||
				strings.Contains(strings.ToLower(tag), "dangerous") {
				hasHazard = true
				break
			}
		}
		if hasHazard {
			// If hazardous, check if consumer can handle it
			hazardMatch = 60.0 // More careful matching for hazardous materials
		}
	}

	// Weights for each factor (should sum to 1.0)
	return MatchConfidenceBreakdown{
		WasteSimilarity:    wasteSimilarity,
		QuantityCompatible: quantityCompatible,
		LocationProximity:  locationProximity,
		HazardMatch:        hazardMatch,
		WasteSimilarityWeight:    0.35,
		QuantityCompatibleWeight: 0.25,
		LocationProximityWeight:  0.25,
		HazardMatchWeight:        0.15,
	}
}

// ExtractReasoningSummary extracts a short 1-2 line summary from the full reasoning
func ExtractReasoningSummary(fullReasoning string) string {
	if fullReasoning == "" {
		return "Match identified based on waste compatibility and location proximity."
	}

	// Split by sentences and take first 2 sentences
	sentences := strings.Split(fullReasoning, ".")
	if len(sentences) >= 2 {
		return strings.TrimSpace(sentences[0]) + ". " + strings.TrimSpace(sentences[1]) + "."
	}
	return strings.TrimSpace(sentences[0]) + "."
}

// DetermineConversionDifficulty determines the difficulty level based on conversion description
func DetermineConversionDifficulty(conversionDesc string) string {
	if conversionDesc == "" {
		return "easy"
	}

	desc := strings.ToLower(conversionDesc)
	if strings.Contains(desc, "complex") || strings.Contains(desc, "difficult") ||
		strings.Contains(desc, "requires") || strings.Contains(desc, "special") {
		return "hard"
	} else if strings.Contains(desc, "moderate") || strings.Contains(desc, "some") {
		return "medium"
	}
	return "easy"
}

// ExtractCompatibilityTags extracts compatibility tags from the match data
func ExtractCompatibilityTags(match *MatchRecommendation, producer, consumer *IndustryProfile) []string {
	tags := []string{}

	// Check state compatibility
	var wasteOutput *Output
	for i := range producer.Outputs {
		if strings.Contains(strings.ToLower(producer.Outputs[i].Name), strings.ToLower(match.WasteID)) {
			wasteOutput = &producer.Outputs[i]
			break
		}
	}

	if wasteOutput != nil {
		tags = append(tags, strings.Title(wasteOutput.State)+" State")
	}

	// Check if conversion needed
	if match.ConversionNeeded {
		tags = append(tags, "Requires Conversion")
	} else {
		tags = append(tags, "Direct Use")
	}

	// Check distance
	distance := CalculateDistance(producer.Location, consumer.Location)
	if distance <= 50 {
		tags = append(tags, "Local Match")
	}

	// Check hazard level
	if wasteOutput != nil {
		for _, tag := range wasteOutput.Tags {
			if strings.Contains(strings.ToLower(tag), "hazard") {
				tags = append(tags, "Hazardous Material")
				break
			}
		}
	}

	return tags
}

// EnrichMatch enriches a match with all required data for the frontend
func EnrichMatch(match *MatchRecommendation) (*EnrichedMatchResponse, error) {
	// Get producer and consumer profiles
	producer, err := GetProfile(match.ProducerID)
	if err != nil {
		return nil, err
	}

	consumer, err := GetProfile(match.CandidateID)
	if err != nil {
		return nil, err
	}

	// Find the waste output
	var wasteOutput *Output
	for i := range producer.Outputs {
		if strings.Contains(strings.ToLower(producer.Outputs[i].Name), strings.ToLower(match.WasteID)) ||
			producer.Outputs[i].Name == match.WasteID {
			wasteOutput = &producer.Outputs[i]
			break
		}
	}

	// Find matching input
	var matchingInput string
	var inputQuantity string
	for _, input := range consumer.Inputs {
		if wasteOutput != nil {
			if strings.Contains(strings.ToLower(input), strings.ToLower(match.WasteID)) ||
				strings.Contains(strings.ToLower(input), strings.ToLower(wasteOutput.Name)) {
				matchingInput = input
				// Try to extract quantity from input string
				inputQuantity = "Variable"
				break
			}
		}
	}

	// Build waste mapping
	wasteMapping := WasteResourceMapping{}
	if wasteOutput != nil {
		wasteMapping.ProducerWaste.Name = wasteOutput.Name
		wasteMapping.ProducerWaste.Quantity = wasteOutput.Quantity
		wasteMapping.ProducerWaste.State = wasteOutput.State
		// Extract hazard from tags
		for _, tag := range wasteOutput.Tags {
			if strings.Contains(strings.ToLower(tag), "hazard") {
				wasteMapping.ProducerWaste.Hazard = tag
				break
			}
		}
	} else {
		wasteMapping.ProducerWaste.Name = match.WasteID
		wasteMapping.ProducerWaste.Quantity = "Unknown"
		wasteMapping.ProducerWaste.State = "Unknown"
	}

	wasteMapping.ConsumerInput.Name = matchingInput
	if matchingInput == "" {
		wasteMapping.ConsumerInput.Name = "Compatible Input"
	}
	wasteMapping.ConsumerInput.Quantity = inputQuantity
	if wasteOutput != nil {
		wasteMapping.ConsumerInput.State = wasteOutput.State // Assume same state
	}

	// Calculate distance
	distance := CalculateDistance(producer.Location, consumer.Location)

	// Calculate confidence breakdown
	confidence := CalculateConfidenceBreakdown(match, producer, consumer)

	// Build conversion details
	conversion := ConversionDetails{
		Needed:     match.ConversionNeeded,
		Type:       match.ConversionDescription,
		Difficulty: DetermineConversionDifficulty(match.ConversionDescription),
		Cost:       match.EstimatedCost,
	}

	// Extract reasoning
	reasoningSummary := ExtractReasoningSummary(match.Reasoning)
	fullReasoning := match.Reasoning
	if fullReasoning == "" {
		fullReasoning = "Detailed reasoning not available."
	}

	// Extract compatibility tags
	compatibilityTags := ExtractCompatibilityTags(match, producer, consumer)

	// Build enriched response
	enriched := &EnrichedMatchResponse{
		MatchRecommendation: *match,
		ProducerName:        producer.Name,
		ConsumerName:        consumer.Name,
		ProducerLocation:    producer.Location,
		ConsumerLocation:    consumer.Location,
		Distance:            distance,
		WasteMapping:        wasteMapping,
		Conversion:          conversion,
		Confidence:          confidence,
		ReasoningSummary:    reasoningSummary,
		FullReasoning:       fullReasoning,
		CompatibilityTags:   compatibilityTags,
	}

	return enriched, nil
}

