# Industrial Symbiosis Prototype - Technical Documentation

## Table of Contents
1. [Implementation](#1-implementation)
2. [Proposed Methodology](#2-proposed-methodology)
3. [Algorithms Used](#3-algorithms-used)
4. [Tools and Technologies](#4-tools-and-technologies)
5. [Testing](#5-testing)

---

## 1. Implementation

### 1.1 Overview

The Industrial Symbiosis Prototype is an AI-powered platform that facilitates resource exchange between industries by matching waste outputs from one industry with input requirements of another. The system automates the discovery, classification, and recommendation of industrial symbiosis opportunities.

### 1.2 Core Components

#### 1.2.1 Backend Server (Go)

**File**: `main.go`, `handlers.go`, `database.go`

The backend is built using Go with the Gin web framework, providing:

- **RESTful API endpoints** for document upload, profile management, and match retrieval
- **Authentication system** with JWT tokens for secure access
- **CORS middleware** for cross-origin requests from the frontend
- **Database integration** with PostgreSQL for persistent storage
- **Asynchronous processing** for document parsing and match generation

**Key Features**:
- Multi-format document upload (PDF, DOCX, TXT)
- Real-time task status tracking
- Profile and match management APIs
- Statistical aggregation endpoints

#### 1.2.2 Document Processing Pipeline (Python)

**Files**: `python_worker/app.py`, `python_worker/document_parser.py`

A Flask-based microservice that handles document parsing:

- **Multi-format parsing**: Supports PDF (PyPDF2), DOCX (python-docx), and TXT files
- **Information extraction**: Uses regex patterns and keyword matching to extract:
  - Company names
  - Geographic locations (coordinates or city names)
  - Input materials/resources
  - Output products/waste streams with quantities and states
- **Structured output**: Returns JSON-formatted industry profiles

**Extraction Techniques**:
- Pattern matching for company names (first capitalized line or labeled fields)
- Coordinate extraction using regex patterns
- Keyword-based section identification (inputs vs outputs)
- List item extraction (bullet points, numbered lists, comma-separated)
- Quantity and state parsing for waste streams

#### 1.2.3 AI-Powered Matching Engine (MCP Client)

**File**: `mcp_client.go`

Integrates Google's Gemini AI API for intelligent processing:

- **Waste Classification**: Categorizes waste streams and generates relevant tags
- **Match Discovery**: Identifies potential consumer industries for waste outputs
- **Conversion Estimation**: Determines if processing is needed and estimates complexity/cost
- **Reasoning Generation**: Explains why matches are beneficial

**AI Capabilities**:
- Natural language understanding of industrial processes
- Contextual matching based on material properties
- Cost-benefit analysis for conversion requirements
- Symbiotic relationship explanation

#### 1.2.4 Match Scoring System

**File**: `processor.go` - `calculateMatchScore()`

A multi-factor scoring algorithm that evaluates match quality:

```
Base Score: 0.5

Factors:
+ 0.20 if no conversion needed
+ 0.15 if conversion complexity is low
+ 0.05 if conversion complexity is medium
- 0.10 if conversion complexity is high
+ 0.15 if distance < 100km
+ 0.05 if distance < 500km

Final Score: clamped to [0.0, 1.0]
```

#### 1.2.5 Frontend Application (React)

**Directory**: `frontend/src/`

A modern React-based single-page application featuring:

- **Dashboard**: Overview of profiles, matches, and statistics
- **Profile Management**: Upload and view industry profiles
- **Match Visualization**: Interactive display of symbiosis opportunities
- **AI Assistant**: Chat interface powered by Gemini AI
- **Responsive Design**: Tailwind CSS for mobile-friendly UI

### 1.3 Differences from Existing Solutions

| Feature | Traditional Approaches | Our Solution |
|---------|----------------------|--------------|
| **Document Processing** | Manual data entry | Automated multi-format parsing |
| **Matching Logic** | Rule-based, rigid categories | AI-powered semantic understanding |
| **Scalability** | Limited by manual review | Asynchronous processing, unlimited scale |
| **Intelligence** | Static rules | Dynamic learning via LLM |
| **User Experience** | Complex forms | Simple document upload |
| **Conversion Analysis** | Not included | Automated cost/complexity estimation |
| **Reasoning** | None provided | AI-generated explanations |
| **Geographic Consideration** | Often ignored | Built-in distance scoring |

### 1.4 Architecture Advantages

1. **Microservices Design**: Separation of concerns allows independent scaling
2. **Async Processing**: Non-blocking operations for better performance
3. **AI Integration**: Leverages state-of-the-art LLMs for intelligent matching
4. **Flexible Storage**: JSONB in PostgreSQL allows schema evolution
5. **Modern Stack**: Go for performance, Python for ML/parsing, React for UX

---

## 2. Proposed Methodology

### 2.1 System Workflow

```mermaid
graph TD
    A[User Uploads Document] --> B[Backend Receives File]
    B --> C[Store File Locally]
    C --> D[Create Processing Task]
    D --> E[Python Worker Parses Document]
    E --> F[Extract Company Profile]
    F --> G[Save Profile to Database]
    G --> H[Generate Matches Async]
    H --> I[AI Classifies Waste Streams]
    I --> J[AI Finds Potential Consumers]
    J --> K[AI Estimates Conversion Needs]
    K --> L[Calculate Match Scores]
    L --> M[Save Match Recommendations]
    M --> N[User Views Matches]
```

### 2.2 Document Processing Methodology

#### Phase 1: Document Upload
1. User uploads document via frontend
2. Backend validates file type and size
3. File stored in local filesystem
4. Unique task ID generated for tracking

#### Phase 2: Text Extraction
1. Python worker receives file URL
2. Downloads file to temporary location
3. Extracts text based on file type:
   - **PDF**: PyPDF2 page-by-page extraction
   - **DOCX**: Paragraph-level text extraction
   - **TXT**: Direct file read

#### Phase 3: Information Extraction
1. **Company Name**: First capitalized line or labeled field
2. **Location**: Regex pattern for coordinates or city names
3. **Inputs**: Keyword-based section identification + list parsing
4. **Outputs**: Keyword matching + quantity/state extraction

#### Phase 4: Profile Creation
1. Structured JSON profile created
2. UUID assigned
3. Timestamps added
4. Profile saved to PostgreSQL

### 2.3 Matching Methodology

#### Step 1: Waste Classification
- Each output/waste stream sent to Gemini AI
- AI returns: waste type, tags, potential uses
- Classification stored for future reference

#### Step 2: Candidate Identification
- All other profiles retrieved from database
- For each waste stream, AI evaluates all candidates
- Returns list of potentially matching industries

#### Step 3: Conversion Analysis
- For each match candidate, AI estimates:
  - Whether conversion is needed
  - Conversion process description
  - Recommended party to perform conversion
  - Estimated cost range
  - Complexity level (low/medium/high)

#### Step 4: Reasoning Generation
- AI explains the symbiotic benefit
- Considers material compatibility
- Accounts for conversion requirements
- Highlights environmental/economic advantages

#### Step 5: Score Calculation
- Multi-factor algorithm combines:
  - Conversion requirements
  - Geographic proximity
  - Material compatibility
- Final score normalized to 0-1 range

#### Step 6: Match Storage
- Match recommendations saved to database
- Linked to both producer and consumer profiles
- Status tracked (pending, confirmed, rejected)

### 2.4 Frontend Methodology

1. **Authentication**: JWT-based login/registration
2. **Data Fetching**: Axios for API communication
3. **State Management**: React Context API
4. **Real-time Updates**: Polling for task status
5. **AI Chat**: Direct Gemini API integration for assistance

---

## 3. Algorithms Used

### 3.1 Text Extraction Algorithms

#### 3.1.1 Keyword-Based Section Identification

```python
def _extract_items(text, keywords):
    items = []
    in_section = False
    
    for line in text.split('\n'):
        # Check if line contains keyword
        for keyword in keywords:
            if keyword.lower() in line.lower():
                in_section = True
                items.extend(extract_list_items(line))
        
        # Stop at next major section
        if in_section and is_different_section(line):
            break
    
    return deduplicate(items)
```

**Complexity**: O(n × m) where n = lines, m = keywords

#### 3.1.2 Regex Pattern Matching

**Coordinate Extraction**:
```regex
(-?\d+\.?\d*)\s*[,°]\s*(-?\d+\.?\d*)
```

**Quantity Extraction**:
```regex
(\d+\.?\d*)\s*(tons?|kg|litres?|m3)[/\s]*(month|year|day)?
```

**List Item Extraction**:
```regex
^[-\*•●◦▪▫]\s*(.+)  # Bullet points
^\d+[\.)])\s*(.+)    # Numbered lists
```

### 3.2 Match Scoring Algorithm

**Multi-Factor Weighted Scoring**:

```go
func calculateMatchScore(producer, consumer, waste, classification, conversionInfo) float64 {
    score := 0.5  // Base score
    
    // Conversion factor
    if !conversionInfo.conversion_needed {
        score += 0.2
    } else {
        switch conversionInfo.complexity {
        case "low":    score += 0.15
        case "medium": score += 0.05
        case "high":   score -= 0.10
        }
    }
    
    // Distance factor (Haversine approximation)
    distance := calculateDistance(producer.location, consumer.location)
    if distance < 100 {
        score += 0.15
    } else if distance < 500 {
        score += 0.05
    }
    
    return clamp(score, 0.0, 1.0)
}
```

**Complexity**: O(1) - constant time

### 3.3 Distance Calculation Algorithm

**Simplified Haversine Formula**:

```go
func calculateDistance(loc1, loc2) float64 {
    dlat := loc2.Lat - loc1.Lat
    dlng := loc2.Lng - loc1.Lng
    return sqrt(dlat*dlat + dlng*dlng) * 111.0  // km approximation
}
```

**Note**: This is a simplified version. Production systems should use full Haversine formula:

```
a = sin²(Δφ/2) + cos(φ1) × cos(φ2) × sin²(Δλ/2)
c = 2 × atan2(√a, √(1−a))
d = R × c
```

Where φ = latitude, λ = longitude, R = Earth's radius (6371 km)

### 3.4 AI Prompt Engineering

**Structured Prompting for Consistent Output**:

```go
prompt := fmt.Sprintf(`Classify this waste stream and provide relevant tags:
Waste: %s
State: %s

Provide classification, industry tags, and potential uses. Respond with JSON containing:
{
  "waste_type": "category",
  "tags": ["tag1", "tag2"],
  "potential_uses": ["use1", "use2"]
}`, wasteName, state)
```

**Benefits**:
- Consistent JSON output format
- Structured data extraction
- Error handling for malformed responses

### 3.5 Deduplication Algorithm

**Set-Based Deduplication**:

```python
seen = set()
unique_outputs = []
for output in outputs:
    if output['name'] not in seen:
        seen.add(output['name'])
        unique_outputs.append(output)
```

**Complexity**: O(n) average case

---

## 4. Tools and Technologies

### 4.1 Backend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Go** | 1.21+ | High-performance backend server |
| **Gin** | Latest | Web framework and routing |
| **PostgreSQL** | 12+ | Relational database with JSONB support |
| **lib/pq** | Latest | PostgreSQL driver for Go |
| **godotenv** | Latest | Environment variable management |
| **UUID** | Latest | Unique identifier generation |

**Why Go?**
- Excellent concurrency support (goroutines)
- Fast compilation and execution
- Strong typing for reliability
- Native HTTP server performance
- Low memory footprint

### 4.2 Python Worker Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **Python** | 3.11+ | Document processing runtime |
| **Flask** | Latest | Lightweight web framework |
| **PyPDF2** | Latest | PDF text extraction |
| **python-docx** | Latest | DOCX document parsing |
| **requests** | Latest | HTTP client for file downloads |

**Why Python?**
- Rich ecosystem for document processing
- Excellent regex and text manipulation
- Easy integration with ML libraries
- Rapid development for parsing logic

### 4.3 AI/ML Technologies

| Technology | Purpose |
|------------|---------|
| **Google Gemini AI** | Large language model for classification, matching, and reasoning |
| **Gemini 2.5 Flash** | Fast, cost-effective model with free tier |
| **Gemini API v1beta** | Latest API version with enhanced features |

**AI Capabilities Used**:
- Natural language understanding
- JSON-structured output generation
- Semantic similarity matching
- Cost estimation and reasoning

### 4.4 Frontend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 18+ | UI component library |
| **Vite** | Latest | Build tool and dev server |
| **React Router** | Latest | Client-side routing |
| **Tailwind CSS** | Latest | Utility-first CSS framework |
| **Axios** | Latest | HTTP client |

**Why React?**
- Component-based architecture
- Virtual DOM for performance
- Large ecosystem and community
- Excellent developer experience

### 4.5 Database Schema

**PostgreSQL with JSONB**:

```sql
-- Industry Profiles
CREATE TABLE industry_profiles (
    id UUID PRIMARY KEY,
    name VARCHAR(255),
    location JSONB,  -- {lat: float, lng: float}
    inputs JSONB,    -- Array of strings
    outputs JSONB,   -- Array of {name, state, quantity}
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

-- Match Recommendations
CREATE TABLE match_recommendations (
    id UUID PRIMARY KEY,
    waste_stream VARCHAR(255),
    producer_id UUID REFERENCES industry_profiles(id),
    consumer_id UUID REFERENCES industry_profiles(id),
    score FLOAT,
    conversion_needed BOOLEAN,
    conversion_description TEXT,
    recommended_converter VARCHAR(50),
    estimated_cost VARCHAR(100),
    reasoning TEXT,
    status VARCHAR(50),
    created_at TIMESTAMP
);

-- Processing Tasks
CREATE TABLE processing_tasks (
    id UUID PRIMARY KEY,
    status VARCHAR(50),
    profile_id UUID,
    result JSONB,
    error TEXT,
    created_at TIMESTAMP,
    completed_at TIMESTAMP
);

-- Users (Authentication)
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE,
    password_hash VARCHAR(255),
    created_at TIMESTAMP
);
```

### 4.6 Development Tools

| Tool | Purpose |
|------|---------|
| **Git** | Version control |
| **Docker** | Optional containerization for PostgreSQL |
| **npm** | Package management for frontend |
| **go mod** | Dependency management for Go |
| **pip** | Python package management |
| **curl** | API testing |
| **Postman** | Alternative API testing |

### 4.7 Deployment Architecture

```
┌─────────────────┐
│   Frontend      │
│   (Vite Build)  │
│   Port: 5173    │
└────────┬────────┘
         │
         ↓ HTTP/REST
┌─────────────────┐      ┌──────────────────┐
│   Go Backend    │ ←──→ │   PostgreSQL     │
│   Port: 8080    │      │   Port: 5432     │
└────────┬────────┘      └──────────────────┘
         │
         ↓ HTTP
┌─────────────────┐      ┌──────────────────┐
│  Python Worker  │ ←──→ │   Gemini API     │
│   Port: 5000    │      │   (HTTPS)        │
└─────────────────┘      └──────────────────┘
```

---

## 5. Testing

### 5.1 Testing Strategy

#### 5.1.1 Unit Testing

**Backend (Go)**:
```bash
# Test individual functions
go test ./... -v

# Test with coverage
go test ./... -cover

# Generate coverage report
go test ./... -coverprofile=coverage.out
go tool cover -html=coverage.out
```

**Key Test Areas**:
- Database operations (CRUD)
- Match scoring algorithm
- Distance calculation
- Helper functions (getBool, getString)

**Python Worker**:
```bash
# Run pytest
cd python_worker
pytest test_document_parser.py -v

# With coverage
pytest --cov=document_parser test_document_parser.py
```

**Key Test Areas**:
- PDF parsing accuracy
- DOCX parsing accuracy
- Regex pattern matching
- List extraction logic
- Profile structure validation

#### 5.1.2 Integration Testing

**API Endpoint Testing**:

```bash
# Health check
curl http://localhost:8080/health

# Upload document
curl -X POST http://localhost:8080/api/v1/upload \
  -F "file=@test_company.txt" \
  -H "Authorization: Bearer <token>"

# Check task status
curl http://localhost:8080/api/v1/tasks/{task_id} \
  -H "Authorization: Bearer <token>"

# Get matches
curl http://localhost:8080/api/v1/profiles/{profile_id}/matches \
  -H "Authorization: Bearer <token>"
```

**Expected Results**:
- ✅ 200 OK for successful requests
- ✅ 401 Unauthorized without token
- ✅ 404 Not Found for invalid IDs
- ✅ 500 Internal Server Error with descriptive messages

#### 5.1.3 End-to-End Testing

**Complete Workflow Test**:

1. **Setup**: Start all services (PostgreSQL, Go backend, Python worker)
2. **Register User**: Create account via `/auth/register`
3. **Login**: Obtain JWT token via `/auth/login`
4. **Upload Profile 1**: Steel mill document
5. **Upload Profile 2**: Cement factory document
6. **Verify Parsing**: Check profiles via `/profiles` endpoint
7. **Check Matches**: Retrieve matches for Profile 1
8. **Verify AI Reasoning**: Ensure reasoning is present
9. **Confirm Match**: Update match status
10. **Cleanup**: Delete test data

**Automated E2E Script** (PowerShell):

```powershell
# Start services
Start-Process -FilePath "go" -ArgumentList "run ." -WorkingDirectory "."
Start-Process -FilePath "python" -ArgumentList "app.py" -WorkingDirectory ".\python_worker"

# Wait for services
Start-Sleep -Seconds 5

# Register user
$registerResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/auth/register" `
  -Method POST -Body (@{email="test@example.com"; password="test123"} | ConvertTo-Json) `
  -ContentType "application/json"

# Login
$loginResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/auth/login" `
  -Method POST -Body (@{email="test@example.com"; password="test123"} | ConvertTo-Json) `
  -ContentType "application/json"

$token = $loginResponse.token

# Upload document
$uploadResponse = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/upload" `
  -Method POST -Headers @{Authorization="Bearer $token"} `
  -Form @{file=Get-Item "test_company.txt"}

Write-Host "Upload successful: $($uploadResponse.task_id)"
```

### 5.2 Test Cases

#### 5.2.1 Document Parsing Tests

| Test Case | Input | Expected Output |
|-----------|-------|-----------------|
| **TC-DP-01** | PDF with company profile | Extracted name, location, inputs, outputs |
| **TC-DP-02** | DOCX with bullet lists | Parsed list items as arrays |
| **TC-DP-03** | TXT with coordinates | Correct lat/lng extraction |
| **TC-DP-04** | Document with quantities | Parsed quantities with units |
| **TC-DP-05** | Malformed document | Graceful error handling |

#### 5.2.2 Matching Algorithm Tests

| Test Case | Scenario | Expected Result |
|-----------|----------|-----------------|
| **TC-MA-01** | Perfect match (no conversion) | Score ≥ 0.7 |
| **TC-MA-02** | Match with low complexity conversion | Score ≥ 0.6 |
| **TC-MA-03** | Match with high complexity conversion | Score ≤ 0.5 |
| **TC-MA-04** | Close proximity (<100km) | +0.15 bonus |
| **TC-MA-05** | Distant match (>500km) | No distance bonus |

#### 5.2.3 API Tests

| Test Case | Endpoint | Method | Expected Status |
|-----------|----------|--------|-----------------|
| **TC-API-01** | `/health` | GET | 200 OK |
| **TC-API-02** | `/api/v1/upload` | POST | 200 OK (with valid file) |
| **TC-API-03** | `/api/v1/upload` | POST | 400 Bad Request (no file) |
| **TC-API-04** | `/api/v1/tasks/:id` | GET | 200 OK (valid ID) |
| **TC-API-05** | `/api/v1/tasks/:id` | GET | 404 Not Found (invalid ID) |
| **TC-API-06** | `/api/v1/profiles` | GET | 200 OK (with auth) |
| **TC-API-07** | `/api/v1/profiles` | GET | 401 Unauthorized (no auth) |

### 5.3 Performance Testing

#### 5.3.1 Load Testing

**Tool**: Apache Bench (ab) or k6

```bash
# Test upload endpoint
ab -n 100 -c 10 -p test_company.txt -T multipart/form-data \
  http://localhost:8080/api/v1/upload

# Test profile listing
ab -n 1000 -c 50 http://localhost:8080/api/v1/profiles
```

**Performance Targets**:
- Upload endpoint: < 500ms response time
- Profile listing: < 200ms for 100 profiles
- Match generation: < 5s for 10 candidates
- Database queries: < 100ms

#### 5.3.2 Stress Testing

**Scenarios**:
1. **Concurrent Uploads**: 50 simultaneous document uploads
2. **Large Documents**: 100+ page PDF processing
3. **Many Profiles**: 1000+ profiles in database
4. **Complex Matching**: Profile with 20+ outputs vs 100+ candidates

**Monitoring**:
- CPU usage
- Memory consumption
- Database connection pool
- API response times
- Error rates

### 5.4 AI Testing

#### 5.4.1 Gemini API Tests

**Test Cases**:
- Waste classification accuracy
- Match identification precision
- Conversion estimation reliability
- Reasoning quality

**Sample Test**:

```go
func TestWasteClassification(t *testing.T) {
    result, err := mcpClient.ClassifyWaste("waste slag", "solid")
    
    assert.NoError(t, err)
    assert.NotEmpty(t, result["waste_type"])
    assert.NotEmpty(t, result["tags"])
    assert.NotEmpty(t, result["potential_uses"])
}
```

#### 5.4.2 Prompt Quality Tests

**Validation**:
- JSON parsing success rate
- Response completeness
- Hallucination detection
- Consistency across runs

### 5.5 Security Testing

**Test Areas**:
1. **Authentication**: JWT token validation
2. **Authorization**: User can only access own data
3. **Input Validation**: SQL injection prevention
4. **File Upload**: Malicious file detection
5. **API Rate Limiting**: Prevent abuse

**Security Checklist**:
- [ ] Password hashing (bcrypt)
- [ ] SQL injection protection (parameterized queries)
- [ ] XSS prevention (input sanitization)
- [ ] CSRF protection
- [ ] File type validation
- [ ] File size limits
- [ ] Rate limiting on API endpoints

### 5.6 User Acceptance Testing (UAT)

**Test Scenarios**:

1. **Upload and View Profile**
   - User uploads company document
   - System processes and displays profile
   - User verifies extracted information

2. **Discover Matches**
   - User views match recommendations
   - User reviews match scores and reasoning
   - User confirms or rejects matches

3. **Use AI Assistant**
   - User asks questions about matches
   - AI provides relevant insights
   - User finds answers helpful

**Success Criteria**:
- ✅ 90%+ parsing accuracy
- ✅ 80%+ match relevance
- ✅ < 30s processing time per document
- ✅ Intuitive UI (user feedback)

### 5.7 Regression Testing

**Automated Test Suite**:
```bash
# Run all tests
npm run test:all

# Backend tests
go test ./... -v

# Python tests
cd python_worker && pytest

# Frontend tests
cd frontend && npm test
```

**CI/CD Integration**:
- Run tests on every commit
- Block merges if tests fail
- Generate coverage reports
- Deploy only if all tests pass

---

## 6. Conclusion

The Industrial Symbiosis Prototype represents a modern, AI-powered approach to facilitating resource exchange between industries. By combining:

- **Automated document processing** (Python)
- **High-performance backend** (Go)
- **Intelligent matching** (Gemini AI)
- **Intuitive frontend** (React)

The system provides a scalable, efficient solution that outperforms traditional manual approaches.

### Key Innovations

1. **AI-Driven Intelligence**: Semantic understanding vs rigid rules
2. **Automated Extraction**: No manual data entry required
3. **Multi-Factor Scoring**: Holistic match evaluation
4. **Conversion Analysis**: Cost and complexity estimation
5. **Explainable AI**: Reasoning for every recommendation

### Future Enhancements

- Machine learning model training on historical matches
- Real-time collaboration features
- Mobile application
- Advanced geospatial analysis
- Blockchain for transaction tracking
- Integration with industry databases

---

**Document Version**: 1.0  
**Last Updated**: 2025-11-26  
**Author**: Industrial Symbiosis Development Team
