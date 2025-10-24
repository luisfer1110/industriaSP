$ErrorActionPreference = "Stop"

# Login y obtención de token
$loginBody = @{ email='admin@industriasp.local'; password='AdminLocal2025_T7xY!' } | ConvertTo-Json
$access = Invoke-RestMethod -Uri http://localhost:3001/auth/login -Method Post -ContentType 'application/json' -Body $loginBody | Select-Object -ExpandProperty access_token
$headers = @{ Authorization = "Bearer $access" }

Write-Host "Token: $access"

# GET categorias
Write-Host "GET /categorias"
$cats = Invoke-RestMethod -Uri http://localhost:3001/categorias -Headers $headers -Method Get
$cats | ConvertTo-Json -Depth 4 | Write-Output

# POST crear categoria
Write-Host "POST /categorias"
$createBody = @{ nombre='Metales'; descripcion='Productos de metal' } | ConvertTo-Json
$created = Invoke-RestMethod -Uri http://localhost:3001/categorias -Headers $headers -Method Post -ContentType 'application/json' -Body $createBody
$created | ConvertTo-Json -Depth 4 | Write-Output

# GET categorias nuevamente
Write-Host "GET /categorias"
$cats2 = Invoke-RestMethod -Uri http://localhost:3001/categorias -Headers $headers -Method Get
$cats2 | ConvertTo-Json -Depth 4 | Write-Output