package main

import (
	"fmt"
	"log"
	"net/http"
	"path/filepath"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// HandleUpload handles file upload and initiates processing
func HandleUpload(c *gin.Context) {
	file, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "No file uploaded"})
		return
	}

	// Validate file type
	ext := filepath.Ext(file.Filename)
	if ext != ".pdf" && ext != ".docx" && ext != ".txt" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Unsupported file type. Use PDF, DOCX, or TXT"})
		return
	}

	// Open file
	src, err := file.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to open file"})
		return
	}
	defer src.Close()

	// Generate unique filename
	filename := fmt.Sprintf("%s%s", uuid.New().String(), ext)

	// Upload to storage
	filePath, err := UploadFile(src, filename, file.Header.Get("Content-Type"), file.Size)
	if err != nil {
		log.Printf("Failed to upload file: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to upload file"})
		return
	}

	// Generate URL for the uploaded file (for Python worker to download)
	// Get base URL from request
	scheme := "http"
	if c.Request.TLS != nil {
		scheme = "https"
	}
	host := c.Request.Host
	if host == "" {
		host = "localhost:8080"
	}
	fileURL := fmt.Sprintf("%s://%s/api/v1/files/%s", scheme, host, filename)

	// Also store the relative path in task for reference
	_ = filePath

	// Create task
	task := NewTask("document_parse")
	task.FileURL = fileURL

	if err := SaveTask(task); err != nil {
		log.Printf("Failed to save task: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create task"})
		return
	}

	// Process asynchronously
	go ProcessDocument(task.ID, fileURL, filename)

	c.JSON(http.StatusOK, gin.H{
		"task_id":  task.ID,
		"file_url": fileURL,
		"status":   "pending",
	})
}

// GetTaskStatus returns the status of a task
func GetTaskStatus(c *gin.Context) {
	taskID := c.Param("task_id")

	task, err := GetTask(taskID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Task not found"})
		return
	}

	c.JSON(http.StatusOK, task)
}

// GetProfileHandler returns an industry profile
func GetProfileHandler(c *gin.Context) {
	profileID := c.Param("profile_id")

	profile, err := GetProfile(profileID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Profile not found"})
		return
	}

	c.JSON(http.StatusOK, profile)
}

// GetMatches returns all matches for a profile with enriched data
func GetMatches(c *gin.Context) {
	profileID := c.Param("profile_id")

	matches, err := GetMatchesByProfile(profileID)
	if err != nil {
		log.Printf("Failed to get matches: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve matches"})
		return
	}

	// Enrich each match with additional data
	enrichedMatches := make([]*EnrichedMatchResponse, 0, len(matches))
	for _, match := range matches {
		enriched, err := EnrichMatch(match)
		if err != nil {
			log.Printf("Failed to enrich match %s: %v", match.ID, err)
			// Continue with other matches even if one fails
			continue
		}
		enrichedMatches = append(enrichedMatches, enriched)
	}

	c.JSON(http.StatusOK, gin.H{
		"profile_id": profileID,
		"matches":    enrichedMatches,
	})
}

// ConfirmMatch confirms a match recommendation
func ConfirmMatch(c *gin.Context) {
	matchID := c.Param("match_id")

	if err := UpdateMatchConfirmation(matchID); err != nil {
		log.Printf("Failed to confirm match: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to confirm match"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"match_id":  matchID,
		"confirmed": true,
		"message":   "Match confirmed successfully",
	})
}

// ListProfiles returns all industry profiles
func ListProfiles(c *gin.Context) {
	profiles, err := ListAllProfiles()
	if err != nil {
		log.Printf("Failed to list profiles: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve profiles"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"count":    len(profiles),
		"profiles": profiles,
	})
}

// GenerateTestMatches manually triggers match generation for all profiles
// This is useful when MCP client is not available or for testing
func GenerateTestMatches(c *gin.Context) {
	// Check if we have at least 2 profiles
	profiles, err := ListAllProfiles()
	if err != nil {
		log.Printf("Failed to list profiles: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve profiles"})
		return
	}

	if len(profiles) < 2 {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Need at least 2 profiles to generate matches",
			"count": len(profiles),
		})
		return
	}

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
	}

	// Check if we have profiles with outputs and inputs
	if profilesWithOutputs == 0 {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":                 "No profiles with outputs found. Profiles need to have output/waste streams to create matches.",
			"total_profiles":        len(profiles),
			"profiles_with_outputs": profilesWithOutputs,
			"profiles_with_inputs":  profilesWithInputs,
		})
		return
	}

	if profilesWithInputs == 0 {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":                 "No profiles with inputs found. Profiles need to have input requirements to create matches.",
			"total_profiles":        len(profiles),
			"profiles_with_outputs": profilesWithOutputs,
			"profiles_with_inputs":  profilesWithInputs,
		})
		return
	}

	// Generate matches asynchronously
	go CreateTestMatches()

	c.JSON(http.StatusOK, gin.H{
		"message":               "Match generation started",
		"total_profiles":        len(profiles),
		"profiles_with_outputs": profilesWithOutputs,
		"profiles_with_inputs":  profilesWithInputs,
		"note":                  "Check backend logs for match creation progress",
	})
}

// GetMatchesStats returns statistics about all matches
func GetMatchesStats(c *gin.Context) {
	totalMatches, confirmedMatches, err := GetAllMatchesStats()
	if err != nil {
		log.Printf("Failed to get match stats: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve match statistics"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"total_matches":     totalMatches,
		"confirmed_matches": confirmedMatches,
	})
}

// RemoveDuplicates removes duplicate matches from the database
func RemoveDuplicates(c *gin.Context) {
	deleted, err := RemoveDuplicateMatches()
	if err != nil {
		log.Printf("Failed to remove duplicates: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to remove duplicate matches"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":       "Duplicate matches removed",
		"deleted_count": deleted,
	})
}

// DeleteProfileHandler deletes a profile and its associated data
func DeleteProfileHandler(c *gin.Context) {
	profileID := c.Param("profile_id")

	// Get the profile first to find the associated filename
	profile, err := GetProfile(profileID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Profile not found"})
		return
	}

	// Delete profile from database
	if err := DeleteProfile(profileID); err != nil {
		log.Printf("Failed to delete profile: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete profile"})
		return
	}

	// Attempt to delete uploaded file if metadata exists
	// Note: The filename would need to be stored in the profile metadata
	// For now, we'll log a message that the file should be manually cleaned up
	log.Printf("Profile %s (%s) deleted successfully. Associated matches also deleted.", profileID, profile.Name)

	c.JSON(http.StatusOK, gin.H{
		"message":    "Profile deleted successfully",
		"profile_id": profileID,
		"name":       profile.Name,
	})
}

// DeleteAllProfilesHandler deletes all profiles and associated data
func DeleteAllProfilesHandler(c *gin.Context) {
	deleted, err := DeleteAllProfiles()
	if err != nil {
		log.Printf("Failed to delete all profiles: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete profiles"})
		return
	}

	log.Printf("All %d profiles deleted successfully along with their matches and tasks.", deleted)

	c.JSON(http.StatusOK, gin.H{
		"message":         "All profiles deleted successfully",
		"deleted_count":   deleted,
		"matches_deleted": "all",
		"tasks_deleted":   "all",
	})
}
