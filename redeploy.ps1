# Quick Redeploy Script
Write-Host "Rebuilding and redeploying..." -ForegroundColor Cyan

# Build
sam build

# Deploy (no prompts this time)
sam deploy

# Upload frontend
Write-Host "Uploading frontend files..." -ForegroundColor Yellow
aws s3 cp frontend/index.html s3://krushi-sahayak-web-264263332738/index.html --content-type "text/html"
aws s3 cp frontend/styles.css s3://krushi-sahayak-web-264263332738/styles.css --content-type "text/css"
aws s3 cp frontend/app.js s3://krushi-sahayak-web-264263332738/app.js --content-type "application/javascript"

Write-Host ""
Write-Host "Deployment complete!" -ForegroundColor Green
Write-Host "Website: http://krushi-sahayak-web-264263332738.s3-website-us-east-1.amazonaws.com" -ForegroundColor White
