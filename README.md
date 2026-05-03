# VoteIQ — Election Process Education Platform

VoteIQ is a complete, production-ready full-stack web application designed to educate citizens about the election process. It features comprehensive lessons, quizzes, visual timelines, and an AI-powered non-partisan assistant (CivicGuide) to answer voter questions.

 Live App: https://voteiq-client-478532845626.us-central1.run.app 

## Architecture

*   **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Zustand
*   **Backend**: Node.js 20, Express, TypeScript, pg
*   **Database**: PostgreSQL 15
*   **AI**: Anthropic Claude API (claude-sonnet-4-20250514)
*   **Infrastructure**: Google Cloud Run, Cloud SQL, Secret Manager, Cloud Build

```text
Browser → Cloud Run (voteiq-client / Nginx)
↓ API calls
Cloud Run (voteiq-server / Node.js)
↓ pg unix socket          ↓ HTTPS
Cloud SQL (PostgreSQL)    Anthropic API
↑
Secret Manager (DB URL, JWT, API Key)
```

## Setup & Deployment

### Prerequisites
*   Google Cloud Platform (GCP) account with a project created
*   `gcloud` CLI installed and authenticated (`gcloud auth login`)
*   Anthropic API Key

### One-time Setup
Run the setup script once. This provisions all required infrastructure on GCP, creates the database, and stores secrets securely.
```bash
git clone <repo>
cd voteiq
chmod +x infra/setup.sh
./infra/setup.sh
```

### Deploy
Run this every time you push changes to build and deploy to Cloud Run.
```bash
gcloud builds submit --config infra/cloudbuild.yaml
```

## What Happens Behind the Scenes

### `setup.sh` Automatically:
- Enables required GCP APIs (Cloud Run, Cloud SQL, Secret Manager, Cloud Build, Artifact Registry)
- Creates an Artifact Registry repository (`voteiq`)
- Provisions a Cloud SQL PostgreSQL 15 instance (`voteiq-db-instance`)
- Creates the `voteiq_db` database and `voteiq_user` user with a randomly generated secure password
- Generates a JWT secret
- Stores the `DATABASE_URL`, `JWT_SECRET`, and `ANTHROPIC_API_KEY` in Google Secret Manager
- Grants the Cloud Build service account necessary IAM roles

### `cloudbuild.yaml` Automatically:
- Builds the `voteiq-server` and `voteiq-client` Docker images
- Pushes images to Artifact Registry
- Deploys the server to Cloud Run, securely injecting secrets from Secret Manager and attaching the Cloud SQL connection
- Deploys the client to Cloud Run, injecting the live server URL during the build step
- Prints both the live Frontend and Backend URLs

### Server Startup & Migration
On a cold start, the backend automatically reads the `DATABASE_URL`, connects to PostgreSQL, and runs `migrate.ts`.
This creates all missing tables and seeds the database with:
- 6 Educational Topics
- 18 Lesson Modules
- 30 Quiz Questions
- 30 Timeline Events for US, India, and UK
