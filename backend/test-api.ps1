ev
run d# Test API Script
$ErrorActionPreference = 'Continue'
$token = ""

# Auto-detect backend port between 3000 and 3010 (picks first open TCP port)
$foundPort = $null
foreach ($p in 3000..3010) {
    if (Test-NetConnection -ComputerName 'localhost' -Port $p -InformationLevel Quiet) {
        $foundPort = $p
        break
    }
}
if (-not $foundPort) {
    Write-Host "No backend port found in 3000-3010, defaulting to 3000" -ForegroundColor Yellow
    $foundPort = 3000
}
$baseUrl = "http://localhost:$foundPort/api"
Write-Host "Using backend baseUrl: $baseUrl" -ForegroundColor Cyan

Write-Host "1. Testing User Registration and Authentication" -ForegroundColor Green

# Test Registration (use /signup with required fields: name, email, address, password)
$regBody = @{
    name = "Test User"
    email = "testuser1@example.com"
    address = "1 Test Ave"
    password = "TestPass1!"
} | ConvertTo-Json

Write-Host "`nRegistering new user (signup)..." -ForegroundColor Yellow
$headers = @{ "Content-Type" = "application/json" }
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/auth/signup" -Method Post -Body $regBody -Headers $headers -TimeoutSec 10
    Write-Host "Registration successful!" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 3
} catch {
    Write-Host "Registration failed: $($_.Exception.Response.StatusCode.Value__): $($_.Exception.Response.Content)" -ForegroundColor Red -ErrorAction SilentlyContinue
}

# Test Login
$loginBody = @{
    email = "testuser1@example.com"
    password = "TestPass1!"
} | ConvertTo-Json

Write-Host "`nTesting login..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $loginBody -Headers $headers -TimeoutSec 10
    $token = $response.token
    Write-Host "Login successful!" -ForegroundColor Green
    Write-Host "Token received: $token"
} catch {
    if ($_.Exception.Response) {
        Write-Host "Login failed: $($_.Exception.Response.StatusCode.Value__): $($_.Exception.Response.Content)" -ForegroundColor Red
    } else {
        Write-Host "Login failed: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Add authentication header for subsequent requests
$authHeaders = @{ "Content-Type" = "application/json" }
if ($token) { $authHeaders.Authorization = "Bearer $token" }

Write-Host "`n2. Testing Store Operations (read-only)" -ForegroundColor Green

# Get all stores (requires auth)
Write-Host "`nFetching all stores..." -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$baseUrl/stores" -Method Get -Headers $authHeaders -TimeoutSec 10
    Write-Host "Stores retrieved successfully!" -ForegroundColor Green
    $stores = $null
    if ($response -and $response.stores) { $stores = $response.stores } elseif ($response -is [System.Array]) { $stores = $response } else { $stores = @() }
    Write-Output ($stores | ConvertTo-Json -Depth 3)
} catch {
    if ($_.Exception.Response) { Write-Host "Failed to fetch stores: $($_.Exception.Response.StatusCode.Value__): $($_.Exception.Response.Content)" -ForegroundColor Red } else { Write-Host "Failed to fetch stores: $($_.Exception.Message)" -ForegroundColor Red }
    $stores = @()
}

Write-Host "`n3. Testing Ratings" -ForegroundColor Green

# If there is at least one store, submit a rating as the logged-in user
if ($stores.Count -gt 0 -and $token) {
    $storeId = $stores[0].id
    $ratingBody = @{ storeId = $storeId; rating = 4; comment = "Great test store!" } | ConvertTo-Json
    Write-Host "`nAdding rating to store id $storeId..." -ForegroundColor Yellow
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/ratings" -Method Post -Body $ratingBody -Headers $authHeaders -TimeoutSec 10
        Write-Host "Rating added successfully!" -ForegroundColor Green
        $response | ConvertTo-Json -Depth 3
    } catch {
        if ($_.Exception.Response) { Write-Host "Failed to add rating: $($_.Exception.Response.StatusCode.Value__): $($_.Exception.Response.Content)" -ForegroundColor Red } else { Write-Host "Failed to add rating: $($_.Exception.Message)" -ForegroundColor Red }
    }

    # Get store ratings
    Write-Host "`nFetching store ratings..." -ForegroundColor Yellow
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/ratings/store/$storeId" -Method Get -Headers $authHeaders -TimeoutSec 10
        Write-Host "Ratings retrieved successfully!" -ForegroundColor Green
        $response | ConvertTo-Json -Depth 3
    } catch {
        if ($_.Exception.Response) { Write-Host "Failed to fetch ratings: $($_.Exception.Response.StatusCode.Value__): $($_.Exception.Response.Content)" -ForegroundColor Red } else { Write-Host "Failed to fetch ratings: $($_.Exception.Message)" -ForegroundColor Red }
    }
} else {
    Write-Host "No stores available to rate or not logged in; skipping rating tests." -ForegroundColor Yellow
}

Write-Host "`nAPI Testing Complete!" -ForegroundColor Green