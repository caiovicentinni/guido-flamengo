param(
  [string]$Profile = "save-match",
  [string]$Region = "us-east-2"
)

$ErrorActionPreference = "Stop"

$identity = aws sts get-caller-identity --profile $Profile --output json | ConvertFrom-Json
$accountId = $identity.Account
$BucketName = "guido-flamengo-app-$accountId"

aws s3 sync . "s3://$BucketName/" --exclude ".git/*" --exclude "node_modules/*" --exclude "*.ps1" --exclude "data/*" --profile $Profile

$url = "http://$BucketName.s3-website.$Region.amazonaws.com"
Write-Host "Deploy AWS concluido: $url" -ForegroundColor Green
