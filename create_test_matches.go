package main

import (
	"fmt"
	"log"
	"strings"
)

// CreateTestMatches creates example matches for testing without requiring MCP client
// This is useful for development and demonstration purposes
func CreateTestMatches() {
	log.Println("Creating test matches...")

	// Get all profiles
	profiles, err := ListAllProfiles()
	if err != nil {
		log.Printf("Failed to list profiles: %v", err)
		return
	}

	if len(profiles) < 2 {
		log.Println("Need at least 2 profiles to create matches. Please upload more profiles first.")
		return
	}

	log.Printf("Found %d profiles. Creating matches...", len(profiles))
	
	// Count profiles with outputs/inputs
	profilesWithOutputs := 0
	profilesWithInputs := 0
	for _, p := range profiles {
		if len(p.Outputs) > 0 {
			profilesWithOutputs++
		}
		if len(p.Inputs) > 0 {
			profilesWithInputs++
		}
		log.Printf("Profile: %s - Outputs: %d, Inputs: %d", p.Name, len(p.Outputs), len(p.Inputs))
	}
	
	log.Printf("Profiles with outputs: %d, Profiles with inputs: %d", profilesWithOutputs, profilesWithInputs)

	matchCount := 0
	
	// Create matches between profiles
	for i, producer := range profiles {
		// Skip if no outputs
		if len(producer.Outputs) == 0 {
			log.Printf("Skipping %s: no outputs", producer.Name)
			continue
		}

		// Match with other profiles
		for j, consumer := range profiles {
			if i == j {
				continue // Skip self
			}

			// Skip if consumer has no inputs
			if len(consumer.Inputs) == 0 {
				log.Printf("Skipping consumer %s: no inputs", consumer.Name)
				continue
			}

			// For each output from producer, try to match with consumer inputs
			for _, output := range producer.Outputs {
				// Check if any consumer input matches
				matched := false
				matchedInput := ""
				for _, input := range consumer.Inputs {
					// Simple matching logic: check for similar keywords
					if isSimilar(output.Name, input) {
						matched = true
						matchedInput = input
						break
					}
				}

				if matched {
					// Check if match already exists
					exists, err := MatchExists(producer.ID, consumer.ID, output.Name)
					if err != nil {
						log.Printf("Failed to check if match exists: %v", err)
						continue
					}
					if exists {
						log.Printf("Skipping duplicate match: %s (%s) -> %s", producer.Name, output.Name, consumer.Name)
						continue
					}

					// Create a match
					match := NewMatchRecommendation(output.Name, producer.ID, consumer.ID)
					
					// Calculate a simple score based on distance and compatibility
					distance := CalculateDistance(producer.Location, consumer.Location)
					score := calculateSimpleScore(distance, output, consumer.Inputs)
					
					match.Score = score
					match.ConversionNeeded = false // Assume direct use for simplicity
					match.ConversionDescription = ""
					match.RecommendedConverter = "producer"
					match.EstimatedCost = ""
					match.Reasoning = generateSimpleReasoning(producer.Name, consumer.Name, output.Name, distance)
					match.Confirmed = false

					// Save match
					if err := SaveMatch(match); err != nil {
						// Ignore "already exists" errors as we've already checked
						if err.Error() != fmt.Sprintf("match already exists for producer %s, candidate %s, waste %s", 
							producer.ID, consumer.ID, output.Name) {
							log.Printf("Failed to save match: %v", err)
						}
					} else {
						matchCount++
						log.Printf("✓ Created match #%d: %s (%s) -> %s (%s) (score: %.1f%%, distance: %.1f km)",
							matchCount, producer.Name, output.Name, consumer.Name, matchedInput, score*100, distance)
					}
				}
			}
		}
	}

	// Remove any duplicate matches that might exist
	log.Println("Checking for and removing duplicate matches...")
	deleted, err := RemoveDuplicateMatches()
	if err != nil {
		log.Printf("Warning: Failed to remove duplicates: %v", err)
	} else if deleted > 0 {
		log.Printf("Removed %d duplicate matches", deleted)
	}

	if matchCount == 0 {
		log.Println("⚠ No new matches created. Possible reasons:")
		log.Println("  - All matches already exist (duplicates)")
		log.Println("  - Profiles don't have compatible outputs/inputs")
		log.Println("  - Output names don't match input names")
		log.Println("  - Check that profiles have both outputs and inputs defined")
	} else {
		log.Printf("✅ Test match creation completed! Created %d new matches.", matchCount)
	}
}

// isSimilar checks if two strings are similar (simple keyword matching)
func isSimilar(output, input string) bool {
	// Convert to lowercase for comparison
	outputLower := toLower(output)
	inputLower := toLower(input)

	// Remove common words for better matching
	outputClean := cleanString(outputLower)
	inputClean := cleanString(inputLower)

	// Check for exact match
	if outputClean == inputClean || outputLower == inputLower {
		return true
	}

	// Check for common keywords (expanded list)
	keywords := []string{
		"water", "cooling", "waste", "heat", "slag", "metal", "chemical",
		"scrap", "discharge", "thermal", "energy", "liquid", "solid", "gas",
		"process", "raw", "material", "organic", "electricity", "steel",
	}
	for _, keyword := range keywords {
		if contains(outputClean, keyword) && contains(inputClean, keyword) {
			return true
		}
	}

	// Check if output contains input or vice versa (more lenient)
	if len(outputClean) > 3 && len(inputClean) > 3 {
		if contains(outputClean, inputClean) || contains(inputClean, outputClean) {
			return true
		}
	}

	// Check for partial word matches (at least 4 characters)
	if len(outputClean) >= 4 && len(inputClean) >= 4 {
		for i := 0; i <= len(outputClean)-4; i++ {
			substr := outputClean[i : i+4]
			if contains(inputClean, substr) {
				return true
			}
		}
	}

	return false
}

// cleanString removes common words and punctuation for better matching
func cleanString(s string) string {
	// Remove common words
	commonWords := []string{"the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with", "by"}
	result := s
	for _, word := range commonWords {
		result = strings.ReplaceAll(result, " "+word+" ", " ")
		result = strings.ReplaceAll(result, word+" ", " ")
		result = strings.ReplaceAll(result, " "+word, " ")
	}
	
	// Remove punctuation and extra spaces
	result = strings.ReplaceAll(result, ",", "")
	result = strings.ReplaceAll(result, ".", "")
	result = strings.ReplaceAll(result, "(", "")
	result = strings.ReplaceAll(result, ")", "")
	result = strings.TrimSpace(result)
	
	return result
}

// calculateSimpleScore calculates a match score without MCP
func calculateSimpleScore(distance float64, output Output, inputs []string) float64 {
	score := 0.5 // Base score

	// Distance bonus (closer = better)
	if distance <= 10 {
		score += 0.3
	} else if distance <= 50 {
		score += 0.2
	} else if distance <= 100 {
		score += 0.1
	}

	// State compatibility (assume compatible if same state)
	// This is simplified - in real system would check actual compatibility
	score += 0.1

	// Cap at 1.0
	if score > 1.0 {
		score = 1.0
	}

	return score
}

// generateSimpleReasoning creates a simple reasoning text
func generateSimpleReasoning(producer, consumer, waste string, distance float64) string {
	return fmt.Sprintf("Match identified between %s and %s. The producer generates %s which can be utilized by the consumer. Distance: %.1f km. This represents a potential industrial symbiosis opportunity with environmental and economic benefits.",
		producer, consumer, waste, distance)
}

// Helper functions
func toLower(s string) string {
	return strings.ToLower(s)
}

func contains(s, substr string) bool {
	return strings.Contains(s, substr)
}

