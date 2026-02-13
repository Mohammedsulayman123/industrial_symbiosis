package main

import (
	"time"

	"github.com/google/uuid"
)

// Location represents geographical coordinates
type Location struct {
	Lat float64 `json:"lat"`
	Lng float64 `json:"lng"`
}

// Output represents an output stream from an industry
type Output struct {
	Name     string  `json:"name"`
	State    string  `json:"state"` // solid, liquid, gas
	Quantity string  `json:"quantity"`
	Tags     []string `json:"tags,omitempty"`
}

// IndustryProfile represents a company's I/O profile
type IndustryProfile struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Location  Location  `json:"location"`
	Inputs    []string  `json:"inputs"`
	Outputs   []Output  `json:"outputs"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// MatchRecommendation represents a potential symbiotic match
type MatchRecommendation struct {
	ID                     string    `json:"id"`
	WasteID                string    `json:"waste_id"`
	ProducerID             string    `json:"producer_id"`
	CandidateID            string    `json:"candidate_id"`
	ConversionNeeded       bool      `json:"conversion_needed"`
	ConversionDescription  string    `json:"conversion_description,omitempty"`
	RecommendedConverter   string    `json:"recommended_converter"` // producer, consumer, third-party
	Score                  float64   `json:"score"`
	Reasoning              string    `json:"reasoning"`
	EstimatedCost          string    `json:"estimated_cost,omitempty"`
	CreatedAt              time.Time `json:"created_at"`
	Confirmed              bool      `json:"confirmed"`
	ConfirmedAt            *time.Time `json:"confirmed_at,omitempty"`
}

// MatchConfidenceBreakdown represents the confidence scores for different match factors
type MatchConfidenceBreakdown struct {
	WasteSimilarity    float64 `json:"waste_similarity"`    // 0-100
	QuantityCompatible float64 `json:"quantity_compatible"` // 0-100
	LocationProximity  float64 `json:"location_proximity"`  // 0-100
	HazardMatch        float64 `json:"hazard_match"`        // 0-100
	WasteSimilarityWeight    float64 `json:"waste_similarity_weight"`
	QuantityCompatibleWeight float64 `json:"quantity_compatible_weight"`
	LocationProximityWeight  float64 `json:"location_proximity_weight"`
	HazardMatchWeight        float64 `json:"hazard_match_weight"`
}

// WasteResourceMapping represents the mapping between producer waste and consumer input
type WasteResourceMapping struct {
	ProducerWaste struct {
		Name     string `json:"name"`
		Quantity string `json:"quantity"`
		State    string `json:"state"`
		Hazard   string `json:"hazard,omitempty"`
	} `json:"producer_waste"`
	ConsumerInput struct {
		Name     string `json:"name"`
		Quantity string `json:"quantity"`
		State    string `json:"state"`
		Hazard   string `json:"hazard,omitempty"`
	} `json:"consumer_input"`
}

// ConversionDetails represents details about conversion requirements
type ConversionDetails struct {
	Needed     bool   `json:"needed"`
	Type       string `json:"type,omitempty"`
	Difficulty string `json:"difficulty,omitempty"` // easy, medium, hard
	Cost       string `json:"cost,omitempty"`
}

// EnrichedMatchResponse represents a match with all enriched data for the frontend
type EnrichedMatchResponse struct {
	MatchRecommendation
	ProducerName     string                  `json:"producer_name"`
	ConsumerName     string                  `json:"consumer_name"`
	ProducerLocation Location                `json:"producer_location"`
	ConsumerLocation Location                `json:"consumer_location"`
	Distance         float64                 `json:"distance"` // in km
	WasteMapping     WasteResourceMapping    `json:"waste_mapping"`
	Conversion       ConversionDetails       `json:"conversion"`
	Confidence       MatchConfidenceBreakdown `json:"confidence"`
	ReasoningSummary string                  `json:"reasoning_summary"` // Short 1-2 line summary
	FullReasoning    string                  `json:"full_reasoning"`    // Full detailed reasoning
	CompatibilityTags []string               `json:"compatibility_tags,omitempty"`
}

// Task represents an asynchronous processing task
type Task struct {
	ID          string    `json:"id"`
	Status      string    `json:"status"` // pending, processing, completed, failed
	Type        string    `json:"type"`   // document_parse, match_generation
	FileURL     string    `json:"file_url,omitempty"`
	ProfileID   string    `json:"profile_id,omitempty"`
	Error       string    `json:"error,omitempty"`
	Result      interface{} `json:"result,omitempty"`
	CreatedAt   time.Time `json:"created_at"`
	CompletedAt *time.Time `json:"completed_at,omitempty"`
}

// MCPToolCall represents a call to an MCP tool
type MCPToolCall struct {
	Tool   string                 `json:"tool"`
	Params map[string]interface{} `json:"params"`
}

// MCPToolResponse represents the response from an MCP tool
type MCPToolResponse struct {
	Success bool                   `json:"success"`
	Data    map[string]interface{} `json:"data,omitempty"`
	Error   string                 `json:"error,omitempty"`
}

// NewIndustryProfile creates a new industry profile with generated ID
func NewIndustryProfile(name string, location Location, inputs []string, outputs []Output) *IndustryProfile {
	now := time.Now()
	return &IndustryProfile{
		ID:        uuid.New().String(),
		Name:      name,
		Location:  location,
		Inputs:    inputs,
		Outputs:   outputs,
		CreatedAt: now,
		UpdatedAt: now,
	}
}

// NewTask creates a new task
func NewTask(taskType string) *Task {
	return &Task{
		ID:        uuid.New().String(),
		Status:    "pending",
		Type:      taskType,
		CreatedAt: time.Now(),
	}
}

// NewMatchRecommendation creates a new match recommendation
func NewMatchRecommendation(wasteID, producerID, candidateID string) *MatchRecommendation {
	return &MatchRecommendation{
		ID:          uuid.New().String(),
		WasteID:     wasteID,
		ProducerID:  producerID,
		CandidateID: candidateID,
		CreatedAt:   time.Now(),
		Confirmed:   false,
	}
}

// User represents a user account
type User struct {
	ID           string    `json:"id"`
	Email        string    `json:"email"`
	Name         string    `json:"name"`
	Company      string    `json:"company"`
	PasswordHash string    `json:"-"` // Don't include in JSON
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// NewUser creates a new user with generated ID
func NewUser(email, name, company string) *User {
	now := time.Now()
	return &User{
		ID:        uuid.New().String(),
		Email:     email,
		Name:      name,
		Company:   company,
		CreatedAt: now,
		UpdatedAt: now,
	}
}