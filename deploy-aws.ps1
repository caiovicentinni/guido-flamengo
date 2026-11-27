param(
  [string]$BucketName = "guido-flamengo-matchday-prod",
  [string]$Region = "sa-east-1"
)

$ErrorActionPreference = "Stop"

Write-Host "======================================================" -ForegroundColor Red
Write-Host "  GUIDO x FLAMENGO — Deploy Automatizado Amazon AWS" -ForegroundColor White
Write-Host "======================================================" -ForegroundColor Red

Write-Host "`n[1/4] Verificando credenciais AWS CLI..." -ForegroundColor Cyan
$identity = aws sts get-caller-identity --output json | ConvertFrom-Json
if (-not $identity) {
  throw "Credenciais AWS nao configuradas. Execute 'aws configure' ou 'aws login' primeiro."
}
Write-Host "Autenticado na conta AWS: $($identity.Account) ($($identity.Arn))" -ForegroundColor Green

Write-Host "`n[2/4] Criando/Verificando Bucket S3 '$BucketName' na regiao '$Region'..." -ForegroundColor Cyan
$bucketExists = aws s3api head-bucket --bucket $BucketName 2>&1
if ($LASTEXITCODE -ne 0) {
  if ($Region -eq "us-east-1") {
    aws s3api create-bucket --bucket $BucketName --region $Region
  } else {
    aws s3api create-bucket --bucket $BucketName --region $Region --create-bucket-configuration LocationConstraint=$Region
  }
}

Write-Host "`n[3/4] Configurando hospedagem web estatica e acesso publico no S3..." -ForegroundColor Cyan
aws s3 website "s3://$BucketName/" --index-document index.html --error-document index.html
aws s3api put-public-access-block --bucket $BucketName --public-access-block-configuration "BlockPublicAcls=false,IgnorePublicAcls=false,BlockPublicPolicy=false,RestrictPublicBuckets=false"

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
aws s3api put-bucket-policy --bucket $BucketName --policy "file://$policyFile"

Write-Host "`n[4/4] Sincronizando arquivos de producao para o S3..." -ForegroundColor Cyan
aws s3 sync . "s3://$BucketName/" --exclude ".git/*" --exclude "node_modules/*" --exclude "*.ps1" --exclude "data/*"

$url = "http://$BucketName.s3-website-$Region.amazonaws.com"
Write-Host "`n======================================================" -ForegroundColor Green
Write-Host "  DEPLOY CONCLUIDO COM SUCESSO NA AWS!" -ForegroundColor Green
Write-Host "  App do Torcedor: $url/index.html" -ForegroundColor White
Write-Host "  Painel Admin:    $url/admin.html" -ForegroundColor White
Write-Host "======================================================" -ForegroundColor Green
