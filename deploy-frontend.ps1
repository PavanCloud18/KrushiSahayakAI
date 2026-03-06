# Deploy Frontend to S3
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Deploying Frontend to S3..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$BUCKET_NAME = "krushi-sahayak-web-264263332738"

# Upload files to S3
Write-Host "Uploading files..." -ForegroundColor Yellow
aws s3 cp frontend/index.html s3://$BUCKET_NAME/index.html --content-type "text/html"
aws s3 cp frontend/styles.css s3://$BUCKET_NAME/styles.css --content-type "text/css"
aws s3 cp frontend/app.js s3://$BUCKET_NAME/app.js --content-type "application/javascript"
aws s3 cp frontend/script.js s3://$BUCKET_NAME/script.js --content-type "application/javascript"

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Frontend Deployment Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Your website is live at:" -ForegroundColor Cyan
Write-Host "https://dc88w539byy93.cloudfront.net" -ForegroundColor White
Write-Host ""
Write-Host "API Endpoint:" -ForegroundColor Cyan
Write-Host "https://453t7i74b2.execute-api.us-east-1.amazonaws.com/prod/" -ForegroundColor White
