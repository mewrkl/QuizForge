#!/usr/bin/env bash
# Deploys QuizForge to Google Cloud Run (region: Singapore, closest to Cebu).
# The Gemini API key is read from .env and stored in Secret Manager; it is never
# printed, committed or baked into the container image.
#
# Usage:  bash scripts/deploy-cloudrun.sh [PROJECT_ID]
set -euo pipefail

PROJECT="${1:-gen-lang-client-0249436644}"
REGION="asia-southeast1"
SERVICE="quizforge"
SECRET="gemini-api-key"

cd "$(dirname "$0")/.."

gcloud services enable run.googleapis.com cloudbuild.googleapis.com \
  artifactregistry.googleapis.com secretmanager.googleapis.com --project "$PROJECT"

# Create the secret (or add a new version) from the key in .env.
KEY="$(grep '^GEMINI_API_KEY=' .env | cut -d= -f2- | tr -d '\r\n')"
[ -n "$KEY" ] || { echo "GEMINI_API_KEY is missing from .env"; exit 1; }
if gcloud secrets describe "$SECRET" --project "$PROJECT" >/dev/null 2>&1; then
  printf '%s' "$KEY" | gcloud secrets versions add "$SECRET" --data-file=- --project "$PROJECT"
else
  printf '%s' "$KEY" | gcloud secrets create "$SECRET" --replication-policy=automatic --data-file=- --project "$PROJECT"
fi
unset KEY

# Let the Cloud Run runtime service account read the secret.
PN="$(gcloud projects describe "$PROJECT" --format='value(projectNumber)')"
gcloud secrets add-iam-policy-binding "$SECRET" --project "$PROJECT" --format=none \
  --member="serviceAccount:${PN}-compute@developer.gserviceaccount.com" \
  --role=roles/secretmanager.secretAccessor

# Build from the Dockerfile and deploy. One instance at most keeps the in-memory
# rate limits accurate and caps cost; scale to zero when idle.
gcloud run deploy "$SERVICE" --source . --project "$PROJECT" --region "$REGION" \
  --allow-unauthenticated --max-instances 1 --min-instances 0 \
  --memory 512Mi --timeout 120 \
  --set-env-vars "GEMINI_MODEL=gemini-3.5-flash-lite,GEMINI_THINKING_LEVEL=MEDIUM" \
  --set-secrets "GEMINI_API_KEY=${SECRET}:latest"

gcloud run services describe "$SERVICE" --project "$PROJECT" --region "$REGION" --format='value(status.url)'
