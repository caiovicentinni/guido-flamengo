param(
  [string]$Profile = "save-match",
  [string]$Region = "us-east-2"
)

$ErrorActionPreference = "Stop"

Write-Host "======================================================" -ForegroundColor Red
Write-Host "  GUIDO x FLAMENGO — Deploy AWS Free Tier (S3 Web)" -ForegroundColor White
Write-Host "======================================================" -ForegroundColor Red

Write-Host "`n[1/4] Verificando credenciais AWS CLI (Perfil: $Profile)..." -ForegroundColor Cyan
$identityJson = aws sts get-caller-identity --profile $Profile --output json
$identity = $identityJson | ConvertFrom-Json
if (-not $identity) {
  throw "Credenciais AWS nao encontradas para o perfil $Profile."
}
$accountId = $identity.Account
$BucketName = "guido-flamengo-app-$accountId"
Write-Host "Autenticado na conta AWS: $accountId ($($identity.Arn))" -ForegroundColor Green

Write-Host "`n[2/4] Criando/Verificando Bucket S3 Free Tier '$BucketName' em '$Region'..." -ForegroundColor Cyan
$ErrorActionPreference = "Continue"
$null = aws s3api head-bucket --bucket $BucketName --profile $Profile 2>&1
if ($LASTEXITCODE -ne 0) {
  if ($Region -eq "us-east-1") {
    aws s3api create-bucket --bucket $BucketName --region $Region --profile $Profile
  } else {
    aws s3api create-bucket --bucket $BucketName --region $Region --create-bucket-configuration LocationConstraint=$Region --profile $Profile
  }
}
$ErrorActionPreference = "Stop"

Write-Host "`n[3/4] Configurando hospedagem web estatica no S3 (AWS Free Tier)..." -ForegroundColor Cyan
aws s3 website "s3://$BucketName/" --index-document index.html --error-document index.html --profile $Profile
aws s3api put-public-access-block --bucket $BucketName --public-access-block-configuration "BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false" --profile $Profile

$policy = @"
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::$BucketName/*"
    }
  ]
}
"@
$policyFile = Join-Path $env:TEMP "guido_s3_policy.json"
$policy | Set-Content -Path $policyFile -Encoding UTF8
aws s3api put-bucket-policy --bucket $BucketName --policy "file://$policyFile" --profile $Profile

Write-Host "`n[4/4] Sincronizando arquivos de producao para o S3..." -ForegroundColor Cyan
aws s3 sync . "s3://$BucketName/" --exclude ".git/*" --exclude "node_modules/*" --exclude "*.ps1" --exclude "data/*" --profile $Profile

$url = "http://$BucketName.s3-website.$Region.amazonaws.com"
Write-Host "`n======================================================" -ForegroundColor Green
Write-Host "  DEPLOY CONCLUIDO NO AWS FREE TIER!" -ForegroundColor Green
Write-Host "  App do Torcedor: $url/index.html" -ForegroundColor White
Write-Host "  Painel Admin:    $url/admin.html" -ForegroundColor White
Write-Host "======================================================" -ForegroundColor Green
