package main

import (
	"log"
	"net/http"
	"os"
	"path/filepath"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	// Load environment variables
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, using system environment variables")
	}

	// Set Gin mode based on environment
	if os.Getenv("GIN_MODE") == "" {
		if os.Getenv("ENV") == "production" {
			gin.SetMode(gin.ReleaseMode)
		} else {
			gin.SetMode(gin.DebugMode)
		}
	}

	// Initialize database
	if err := InitDB(); err != nil {
		log.Fatal("Failed to initialize database:", err)
	}
	log.Println("✓ Database initialized successfully")

	// Initialize storage
	if err := InitStorage(); err != nil {
		log.Fatal("Failed to initialize storage:", err)
	}
	log.Println("✓ Storage initialized successfully")

	// Initialize MCP client
	if err := InitMCPClient(); err != nil {
		log.Fatal("Failed to initialize MCP client:", err)
	}
	log.Println("✓ MCP client initialized successfully")

	// Setup router
	r := gin.New()

	// Add middleware (Logger and Recovery)
	r.Use(gin.Logger())
	r.Use(gin.Recovery())

	// Configure CORS
	r.Use(func(c *gin.Context) {
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	})

	// Set trusted proxies (empty for local development, set for production)
	r.SetTrustedProxies(nil)

	// Health check
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "healthy"})
	})

	// File serving endpoint (for Python worker to download files)
	r.GET("/api/v1/files/:filename", func(c *gin.Context) {
		filename := c.Param("filename")
		filePath := filepath.Join(uploadDir, filename)

		// Security: validate filename doesn't contain path traversal
		if filepath.Base(filename) != filename {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid filename"})
			return
		}

		// Check if file exists
		if _, err := os.Stat(filePath); os.IsNotExist(err) {
			c.JSON(http.StatusNotFound, gin.H{"error": "File not found"})
			return
		}

		c.File(filePath)
	})

	// API routes
	api := r.Group("/api/v1")
	{
		// Authentication routes (public)
		auth := api.Group("/auth")
		{
			auth.POST("/register", HandleRegister)
			auth.POST("/login", HandleLogin)
			auth.POST("/logout", HandleLogout)
			auth.GET("/me", AuthMiddleware(), HandleGetCurrentUser)
		}

		// Protected routes (require authentication)
		protected := api.Group("")
		protected.Use(AuthMiddleware())
		{
			// Upload document
			protected.POST("/upload", HandleUpload)

			// Get task status
			protected.GET("/tasks/:task_id", GetTaskStatus)

			// Get industry profile
			protected.GET("/profiles/:profile_id", GetProfileHandler)

			// Get matches for a profile
			protected.GET("/profiles/:profile_id/matches", GetMatches)

			// Generate test matches (for development/testing) - must come before /matches/:match_id
			protected.POST("/matches/generate", GenerateTestMatches)

			// Confirm match
			protected.POST("/matches/:match_id/confirm", ConfirmMatch)

			// List all profiles
			protected.GET("/profiles", ListProfiles)

			// Get match statistics
			protected.GET("/matches/stats", GetMatchesStats)

			// Remove duplicate matches
			protected.POST("/matches/remove-duplicates", RemoveDuplicates)

			// Delete profile
			protected.DELETE("/profiles/:profile_id", DeleteProfileHandler)

			// Delete all profiles
			protected.DELETE("/profiles", DeleteAllProfilesHandler)
		}
	}

	// Serve static files from frontend build (for production)
	// In development, Vite dev server handles this
	if _, err := os.Stat("./frontend/dist"); err == nil {
		r.Static("/assets", "./frontend/dist/assets")
		r.StaticFile("/favicon.ico", "./frontend/dist/favicon.ico")
		r.LoadHTMLFiles("./frontend/dist/index.html")
		r.NoRoute(func(c *gin.Context) {
			c.HTML(200, "index.html", nil)
		})
	}

	// Start server
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("🚀 Server starting on port %s", port)
	log.Println("📡 API endpoints available at http://localhost:" + port + "/api/v1")
	if err := r.Run(":" + port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}
