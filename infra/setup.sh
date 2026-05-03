#!/bin/bash
set -e

PROJECT_ID=$(gcloud config get-value project)
REGION=us-central1
DB_INSTANCE=voteiq-db-instance
DB_NAME=voteiq_db
DB_USER=voteiq_user
DB_PASS=$(openssl rand -base64 24)
JWT_SECRET=$(openssl rand -base64 48)
REPO=voteiq

echo "=== VoteIQ Cloud Infrastructure Setup ==="
echo "Project: $PROJECT_ID"

# Enable required APIs
gcloud services enable \
  run.googleapis.com \
  sqladmin.googleapis.com \
  secretmanager.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  --project=$PROJECT_ID

# Create Artifact Registry repo
gcloud artifacts repositories create $REPO \
  --repository-format=docker \
  --location=$REGION \
  --description="VoteIQ container images" \
  --project=$PROJECT_ID || echo "Repo already exists"

# Create Cloud SQL PostgreSQL instance
echo "Creating Cloud SQL instance (takes ~5 min)..."
gcloud sql instances create $DB_INSTANCE \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=$REGION \
  --storage-type=SSD \
  --storage-size=10GB \
  --no-backup \
  --project=$PROJECT_ID || echo "Instance already exists"

# Create database
gcloud sql databases create $DB_NAME \
  --instance=$DB_INSTANCE \
  --project=$PROJECT_ID || echo "DB already exists"

# Create user
gcloud sql users create $DB_USER \
  --instance=$DB_INSTANCE \
  --password=$DB_PASS \
  --project=$PROJECT_ID || echo "User already exists"

# Build Cloud SQL connection string (using Cloud SQL connector)
DB_CONNECTION_NAME=$(gcloud sql instances describe $DB_INSTANCE \
  --project=$PROJECT_ID \
  --format='value(connectionName)')

DATABASE_URL="postgresql://$DB_USER:$DB_PASS@localhost/$DB_NAME?host=/cloudsql/$DB_CONNECTION_NAME"

echo "DB Connection: $DB_CONNECTION_NAME"

if [ -z "$ANTHROPIC_API_KEY" ]; then
  echo "No ANTHROPIC_API_KEY found in environment. Using a placeholder."
  echo "IMPORTANT: You must update VOTEIQ_ANTHROPIC_API_KEY in GCP Secret Manager later for the AI to work."
  ANTHROPIC_API_KEY="dummy_key_update_in_secret_manager"
fi

# Store secrets in Secret Manager
echo -n "$DATABASE_URL" | gcloud secrets create VOTEIQ_DATABASE_URL \
  --data-file=- --project=$PROJECT_ID || \
  echo -n "$DATABASE_URL" | gcloud secrets versions add VOTEIQ_DATABASE_URL \
  --data-file=- --project=$PROJECT_ID

echo -n "$JWT_SECRET" | gcloud secrets create VOTEIQ_JWT_SECRET \
  --data-file=- --project=$PROJECT_ID || \
  echo -n "$JWT_SECRET" | gcloud secrets versions add VOTEIQ_JWT_SECRET \
  --data-file=- --project=$PROJECT_ID

echo -n "$ANTHROPIC_API_KEY" | gcloud secrets create ANTHROPIC_API_KEY \
  --data-file=- --project=$PROJECT_ID || \
  echo -n "$ANTHROPIC_API_KEY" | gcloud secrets versions add ANTHROPIC_API_KEY \
  --data-file=- --project=$PROJECT_ID

# Store DB_CONNECTION_NAME for cloudbuild
echo -n "$DB_CONNECTION_NAME" | gcloud secrets create VOTEIQ_DB_CONNECTION_NAME \
  --data-file=- --project=$PROJECT_ID || \
  echo -n "$DB_CONNECTION_NAME" | gcloud secrets versions add VOTEIQ_DB_CONNECTION_NAME \
  --data-file=- --project=$PROJECT_ID

# Grant Cloud Build SA access to secrets and Cloud SQL
CB_SA="$(gcloud projects describe $PROJECT_ID --format='value(projectNumber)')@cloudbuild.gserviceaccount.com"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:$CB_SA" \
  --role="roles/secretmanager.secretAccessor"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:$CB_SA" \
  --role="roles/cloudsql.client"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:$CB_SA" \
  --role="roles/run.admin"

gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:$CB_SA" \
  --role="roles/iam.serviceAccountUser"

echo ""
echo "=== Setup Complete ==="
echo "DB_CONNECTION_NAME: $DB_CONNECTION_NAME"
echo "Now run: gcloud builds submit --config infra/cloudbuild.yaml"
