# Translate Genie Web — Deployment Guide

## Environment Variables

Set the following environment variables in your hosting platform:

| Variable | Description |
|---|---|
| `AWS_ACCESS_KEY_ID` | AWS IAM access key with S3 permissions |
| `AWS_SECRET_ACCESS_KEY` | AWS IAM secret key |
| `AWS_REGION` | AWS region (e.g., `us-east-1`) |
| `AWS_S3_BUCKET` | S3 bucket name for storing translations and licenses |
| `AZURE_TRANSLATOR_KEY` | Azure Cognitive Services Translator key |
| `AZURE_TRANSLATOR_REGION` | Azure region (e.g., `eastus`) |
| `AZURE_TRANSLATOR_ENDPOINT` | Azure Translator endpoint URL |
| `SQUARE_ACCESS_TOKEN` | Square API access token |
| `SQUARE_WEBHOOK_SECRET` | Square webhook signature secret |
| `SQUARE_LOCATION_ID` | Square location ID for payment links |
| `NEXT_PUBLIC_APP_URL` | Public URL of the deployed app |

## Deploying to Vercel (Recommended)

1. Push your code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

## Deploying to AWS Amplify

1. Connect GitHub repository in Amplify console
2. Configure environment variables
3. Deploy

## S3 Bucket Setup

Create an S3 bucket and set up the following folder structure:
- `licenses/` — License JSON files
- `translations/` — Translation input/output/metadata
- `users/` — User data
- `logs/` — Payment/event logs

Set up IAM role with the following S3 permissions:
- `s3:GetObject`
- `s3:PutObject`
- `s3:DeleteObject`
- `s3:ListBucket`

## Square Webhook Setup

1. In Square Developer Dashboard, go to Webhooks
2. Add endpoint: `https://your-domain.com/api/square/webhook`
3. Subscribe to `payment.completed` events
4. Copy the webhook signature key to `SQUARE_WEBHOOK_SECRET`
