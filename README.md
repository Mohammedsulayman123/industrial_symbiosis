# 🔄 SynBio — Industrial Symbiosis Engine

<div align="center">

![Platform](https://img.shields.io/badge/Platform-Industrial%20Symbiosis-10b981?style=for-the-badge&logo=leaf&logoColor=white)
![Go](https://img.shields.io/badge/Backend-Go%201.21+-00ADD8?style=for-the-badge&logo=go&logoColor=white)
![Python](https://img.shields.io/badge/Worker-Python%203.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Gemini AI](https://img.shields.io/badge/AI-Google%20Gemini-8E75C2?style=for-the-badge&logo=google&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%2015-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Deployment-Docker%20%2B%20AWS-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)

<p align="center">
  <b>An AI-driven circular economy platform that autonomously bridges industrial waste streams with raw material demand across cross-sector supply chains.</b>
</p>

[Key Features](#-key-features) •
[System Architecture](#-system-architecture) •
[Data Pipeline Flow](#-data-pipeline--symbiosis-lifecycle) •
[Matching Algorithm](#-intelligent-matching-algorithm) •
[Quick Start](#-quick-start) •
[API Reference](#-api-reference)

</div>

---

## 🌟 Executive Overview

**Industrial Symbiosis** is a collaborative resource-sharing strategy where waste or by-products of one industry become the feedstock of another. 

Traditional symbiosis discovery relies on manual audits, rigid classification schemas, and fragmented regional surveys. **SynBio** automates and elevates this discovery using:
- **Heterogeneous Document Parsing**: Ingests unstructured technical spec sheets, environmental disclosures, and product listings in PDF, DOCX, and TXT formats.
- **Multimodal LLM Semantic Matching**: Leverages Google Gemini AI to comprehend chemical, physical, and process compatibility beyond literal keyword matches.
- **Feasibility & Conversion Intelligence**: Calculates treatment requirements, cost estimates, and logistical viability factors.
- **Interactive Decision Workspace**: A high-performance React dashboard featuring dynamic score meters, material flow diagrams, and a conversational AI analyst.

---

## 🏗️ System Architecture

The platform follows a decoupled, resilient microservices architecture orchestrated by a high-throughput **Go API Gateway & Coordinator**, an asynchronous **Python Document Processing Engine**, a **PostgreSQL** persistence tier with flexible JSONB documents, and a responsive **React/Vite** client.

```mermaid
flowchart TD
    classDef clientStyle fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#f8fafc;
    classDef gatewayStyle fill:#1e293b,stroke:#0ea5e9,stroke-width:2px,color:#f8fafc;
    classDef workerStyle fill:#14532d,stroke:#22c55e,stroke-width:2px,color:#f8fafc;
    classDef aiStyle fill:#3b0764,stroke:#a855f7,stroke-width:2px,color:#f8fafc;
    classDef dataStyle fill:#1e1e38,stroke:#6366f1,stroke-width:2px,color:#f8fafc;

    subgraph ClientLayer ["Client & Interface Layer"]
        UI["React 18 + Vite SPA"]:::clientStyle
        Dashboard["Symbiosis Dashboard & Visualizer"]:::clientStyle
        ChatUI["SynBio AI Assistant"]:::clientStyle
        UploadZone["Document Dropzone (PDF/DOCX/TXT)"]:::clientStyle
    end

    subgraph GatewayLayer ["Go Backend Gateway & Orchestrator (Gin Engine)"]
        Router["RESTful Router & CORS Middleware"]:::gatewayStyle
        Auth["JWT Security & Auth Guard"]:::gatewayStyle
        UploadHandler["Multi-Part Storage Manager"]:::gatewayStyle
        TaskEngine["Async Task & Status Coordinator"]:::gatewayStyle
        MatchCoordinator["Symbiosis Pipeline Coordinator"]:::gatewayStyle
    end

    subgraph WorkerLayer ["Document Parsing Microservice (Python Flask)"]
        Parser["Document Extraction Engine"]:::workerStyle
        PDFEngine["PyPDF2 Extractor"]:::workerStyle
        DocxEngine["python-docx Extractor"]:::workerStyle
        RegexRules["Entities, Quantities & Coordinates Extractor"]:::workerStyle
    end

    subgraph AILayer ["AI Reasoning & Semantic Tier"]
        GeminiClient["MCP Gemini AI Integration"]:::aiStyle
        Classifier["Waste Taxonomy & Stream Categorizer"]:::aiStyle
        ConversionEstimator["Pre-treatment & Cost Analyzer"]:::aiStyle
        ExplanationEngine["Natural Language Justification Engine"]:::aiStyle
    end

    subgraph StorageLayer ["Persistence & File Storage Tier"]
        Postgres[(PostgreSQL 15 + JSONB Database)]:::dataStyle
        LocalDisk[("Secure Local File Storage / Uploads")]:::dataStyle
    end

    %% Interactions
    UI -->|"HTTP / REST API & JWT"| Router
    UploadZone -->|"Multipart Form Upload"| UploadHandler
    UploadHandler -->|"Save Raw Artifacts"| LocalDisk
    UploadHandler -->|"Enqueue Processing Task"| TaskEngine

    TaskEngine -->|"POST /parse (File Reference)"| Parser
    Parser --> PDFEngine
    Parser --> DocxEngine
    Parser --> RegexRules
    Parser -->|"Structured Profile JSON"| TaskEngine

    TaskEngine -->|"Persist Industry Profile"| Postgres
    TaskEngine -->|"Trigger Matching"| MatchCoordinator

    MatchCoordinator -->|"Query Candidate Feedstocks"| Postgres
    MatchCoordinator -->|"Semantic Evaluation Prompt"| GeminiClient
    GeminiClient --> Classifier
    GeminiClient --> ConversionEstimator
    GeminiClient --> ExplanationEngine

    MatchCoordinator -->|"Multi-factor Scoring & Geo-Filter"| MatchCoordinator
    MatchCoordinator -->|"Save Enriched Matches"| Postgres

    ChatUI -->|"Contextual Queries & Prompts"| GeminiClient
    Dashboard -->|"Fetch Recommendations & Stats"| Router
```

---

## ⚡ Data Pipeline & Symbiosis Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User as Industrial User / Plant Manager
    participant Web as React UI Client
    participant Go as Go Backend Server
    participant Storage as File Storage
    participant Py as Python Parser Worker
    participant Gemini as Gemini AI Engine
    participant DB as PostgreSQL Database

    User->>Web: Uploads technical manifest (PDF/DOCX/TXT)
    Web->>Go: POST /api/v1/upload (multipart/form-data)
    Go->>Storage: Store file securely on disk
    Go->>DB: Record Task ("pending", TaskID)
    Go-->>Web: Return 200 OK (TaskID, FileURL)

    Note over Go,Py: Asynchronous Ingestion & Processing Pipeline
    Go->>Py: POST /parse { filepath: "/uploads/manifest.pdf" }
    Py->>Py: Extract company name, location, inputs, outputs & waste
    Py-->>Go: Return Structured JSON (IndustryProfile)
    
    Go->>DB: INSERT into industry_profiles (name, location, inputs, outputs)
    Go->>DB: UPDATE tasks (status: "completed", profile_id)

    Note over Go,Gemini: AI-Powered Symbiosis Discovery
    Go->>DB: Fetch all existing cross-sector profiles
    Go->>Gemini: Classify streams & identify semantic matches
    Gemini-->>Go: Return compatibility, conversion requirements & reasoning
    
    Go->>Go: Compute Distance + Conversion Penalty (calculateMatchScore)
    Go->>DB: Save MatchRecommendation (score, reasoning, costs)
    
    User->>Web: Views Dashboard / Matches Tab
    Web->>Go: GET /api/v1/profiles/:id/matches
    Go->>DB: Retrieve matches & profile metadata
    Go-->>Web: Return Enriched Matches JSON
    Web->>User: Displays Circular Score Meter, Waste Flow & AI Justification
```

---

## 🧮 Intelligent Matching Algorithm

Matches are synthesized through a hybrid heuristic and deep semantic scoring pipeline:

$$\text{Final Score} = \text{clamp}\Big(S_{\text{base}} + \Delta S_{\text{conversion}} + \Delta S_{\text{geography}}, \; 0.0, \; 1.0\Big)$$

### 1. Base Semantic Affinity ($S_{\text{base}} = 0.50$)
Gemini evaluates chemical classification, thermodynamic feasibility, and regulatory permissibility to establish baseline viability.

### 2. Conversion Complexity Delta ($\Delta S_{\text{conversion}}$)
* **Direct Feedstock Compatibility (No conversion needed)**: `+0.20`
* **Low Conversion Required** (Simple sorting, dewatering, crushing): `+0.15`
* **Medium Conversion Required** (Thermal drying, pH neutralization, pelletizing): `+0.05`
* **High Conversion Required** (Pyrolysis, chemical refining, gasification): `-0.10`

### 3. Logistical & Geographic Delta ($\Delta S_{\text{geography}}$)
Calculated using the Haversine formula based on extracted coordinates:
* **Hyper-local (< 100 km)**: `+0.15` (High circular efficiency & low haul emissions)
* **Regional (< 500 km)**: `+0.05`
* **Long Haul (≥ 500 km)**: `+0.00`

---

## 🎯 Key Features

| Category | Capability | Details |
| :--- | :--- | :--- |
| 📄 **Document Ingestion** | Multi-Format Parsing | Supports industrial reports, environmental filings, and spreadsheets in PDF, DOCX, and TXT. |
| 🧠 **Semantic Intelligence** | Material Understanding | Evaluates inputs vs. outputs beyond syntax (e.g., slag $\to$ cement aggregate, spent grain $\to$ biogas substrate). |
| 🔄 **Conversion Profiling** | Pre-treatment Modeling | Flags whether byproducts need dewatering, shredding, pH balancing, or chemical processing. |
| 📊 **Interactive Analytics** | Glassmorphic React UI | Dynamic score meters, waste-to-resource flow visualizations, and interactive confidence gauges. |
| 💬 **SynBio AI Assistant** | Conversational Copilot | Interactive Gemini chat assistant embedded in the UI to answer material inquiries and supply-chain questions. |
| 🔐 **Enterprise Security** | JWT Authentication | Encrypted token authorization, path-traversal safeguards, and isolated file handling. |
| 🐳 **Cloud Ready** | Containerized Deployment | One-step Docker Compose orchestration and production-ready AWS ECS / EC2 deployment guides. |

---

## 💻 Tech Stack

```
Frontend               Backend Gateway            Worker Service          AI & Data
├── React 18           ├── Go 1.21+ (Gin)        ├── Python 3.11+        ├── Google Gemini 1.5/2.0
├── Vite               ├── JWT Auth (Golang-jwt) ├── Flask Microservice  ├── PostgreSQL 15
├── Tailwind CSS       ├── Database/sql & Lib/pq ├── PyPDF2 & Docx       ├── JSONB Schema Store
└── Lucide Icons       └── Async Goroutines      └── Regex Extractors    └── Docker Compose
```

---

## 📂 Repository Structure

```
.
├── main.go                     # API Gateway entrypoint & routing engine
├── handlers.go                 # HTTP controllers (upload, profiles, matches, chat)
├── models.go                   # Go data structures and JSON mappings
├── database.go                 # PostgreSQL connections, migrations & queries
├── processor.go                # Asynchronous document processing orchestrator
├── mcp_client.go               # Gemini AI API integration & prompt engine
├── match_utils.go              # Scoring calculations and distance matrix
├── storage.go                  # File storage operations
├── auth.go                     # JWT authentication middleware & password hashing
├── Dockerfile                  # Production container for Go backend
├── docker-compose.yml          # Multi-container orchestration (Go, Python, Postgres)
│
├── python_worker/              # Document Extraction Microservice
│   ├── app.py                  # Flask REST API endpoints
│   ├── document_parser.py      # PDF, DOCX & TXT semantic extraction logic
│   ├── requirements.txt        # Python dependency manifest
│   └── Dockerfile              # Container for Python parsing service
│
├── frontend/                   # Modern React Web Application
│   ├── src/
│   │   ├── components/         # UI components (ScoreMeter, MatchCard, Chat, etc.)
│   │   ├── pages/              # Dashboard, Profiles, Matches, Upload, Auth
│   │   ├── contexts/           # Auth and Theme application state
│   │   └── services/           # Axios API and Gemini AI client services
│   ├── package.json            # Node.js dependencies
│   └── vite.config.js          # Vite build configuration
│
└── docs/                       # Architecture, AWS & Deployment Guides
    ├── AWS_DEPLOYMENT.md       # Full AWS production architecture & walkthrough
    ├── DOCKER_SETUP.md         # Detailed container configuration guide
    └── TECHNICAL_DOCUMENTATION.md # In-depth algorithmic specifications
```

---

## 🚀 Quick Start

You can run the entire SynBio ecosystem either using **Docker Compose** (recommended) or **Native Local Development**.

### Option A: One-Command Docker Setup (Recommended)

Make sure [Docker Desktop](https://www.docker.com/) is installed and running.

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Mohammedsulayman123/industrial_symbiosis.git
   cd industrial_symbiosis
   ```

2. **Configure your environment**:
   ```bash
   cp .env.example .env
   ```
   Add your Google Gemini API Key in `.env`:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   ```

3. **Spin up all services**:
   ```bash
   docker-compose up -d --build
   ```

All three services will initialize automatically:
* 🌐 **Frontend Dashboard**: `http://localhost:5173`
* ⚙️ **Go API Gateway**: `http://localhost:8080`
* 🐍 **Python Worker**: `http://localhost:5000`
* 🗄️ **PostgreSQL**: `localhost:5432`

---

### Option B: Native Local Development

#### 1. Start PostgreSQL
Ensure PostgreSQL is running locally and create the database:
```sql
CREATE DATABASE industrial_symbiosis;
```

#### 2. Run the Python Extraction Worker
```bash
cd python_worker
python -m venv venv

# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
python app.py
```
*Worker runs on `http://localhost:5000`.*

#### 3. Run the Go API Server
From the root directory:
```bash
# Configure .env with your DB credentials & GEMINI_API_KEY
go mod tidy
go run main.go auth.go database.go handlers.go models.go storage.go mcp_client.go processor.go match_utils.go
```
*Backend runs on `http://localhost:8080`.*

#### 4. Run the React Frontend
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`.*

---

## 📡 API Reference

### Authentication & Users
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/v1/auth/register` | Register a new user | ❌ |
| `POST` | `/api/v1/auth/login` | Authenticate and obtain JWT token | ❌ |
| `GET` | `/api/v1/auth/me` | Fetch authenticated user profile | ✅ |

### Document Ingestion & Task Processing
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/v1/upload` | Upload PDF/DOCX/TXT manifest | ✅ |
| `GET` | `/api/v1/tasks/:task_id` | Check async parsing/matching progress | ❌ |
| `GET` | `/api/v1/files/:filename` | Retrieve stored source documents | ❌ |

### Profiles & Symbiotic Matches
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/v1/profiles` | List all industrial profiles | ❌ |
| `GET` | `/api/v1/profiles/:profile_id` | Get details of a single company profile | ❌ |
| `DELETE`| `/api/v1/profiles/:profile_id` | Delete profile and associated recommendations | ✅ |
| `GET` | `/api/v1/profiles/:profile_id/matches` | Get AI-enriched matches for a company | ❌ |
| `POST` | `/api/v1/matches/generate` | Manually trigger AI match generation | ❌ |
| `POST` | `/api/v1/matches/:match_id/confirm` | Confirm an established symbiosis partnership | ✅ |
| `GET` | `/api/v1/matches/stats` | Retrieve aggregate symbiosis metrics | ✅ |

---

## 🧪 Example Match Output

Below is an example of an AI-synthesized match returned by the platform:

```json
{
  "id": "m-8941f2a0-4c12",
  "waste_id": "out-slag-001",
  "producer_name": "Apex Steel Rolling Mill",
  "consumer_name": "EcoPortland Cement Industries",
  "waste_stream": "Blast Furnace Slag",
  "target_input": "Hydraulic Binding Aggregate",
  "score": 0.88,
  "conversion_needed": true,
  "conversion_description": "Granulation and pulverization to meet Blaine fineness standards (>400 m²/kg).",
  "recommended_converter": "Regional Mineral Processing Facility",
  "estimated_cost": "$18 - $24 per ton",
  "reasoning": "Blast furnace slag chemically substitutes 30-50% of Portland clinker, reducing embodied carbon by 0.8 metric tons CO₂ per ton of clinker substituted.",
  "confirmed": false
}
```

---

## 🛡️ Environment Variables Guide

| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Go HTTP Server listen port | `8080` |
| `DATABASE_URL` | PostgreSQL connection string | `postgres://postgres:postgres@localhost:5432/industrial_symbiosis?sslmode=disable` |
| `UPLOAD_DIR` | Directory for uploaded manifests | `./uploads` |
| `PYTHON_WORKER_URL` | Microservice URL for document parser | `http://localhost:5000` |
| `GEMINI_API_KEY` | Google Gemini API Key for matching & chat | *Required* |
| `JWT_SECRET` | Secret key for signing authorization tokens | `synbio-super-secret-key-change-in-prod` |

---

## 📜 License

This project is licensed under the **MIT License** — feel free to use, modify, and distribute for academic, open-source, or commercial purposes.
