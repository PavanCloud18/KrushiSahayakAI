# Krushi Sahayak AI - Deployment Script
# This script deploys the entire application to AWS

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Krushi Sahayak AI - Deployment Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Build and Deploy SAM Application
Write-Host "Step 1: Building SAM application..." -ForegroundColor Yellow
sam build

if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed! Please check errors above." -ForegroundColor Red
    exit 1
}

Write-Host "Step 2: Deploying to AWS..." -ForegroundColor Yellow
sam deploy --guided

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Backend deployment complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Note down the API Gateway URL from the outputs above" -ForegroundColor White
Write-Host "2. Update frontend/app.js with the API endpoint" -ForegroundColor White
Write-Host "3. Run deploy-frontend.ps1 to deploy the website" -ForegroundColor White
