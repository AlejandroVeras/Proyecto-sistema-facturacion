# Script de configuración inicial del backend (PowerShell)

Write-Host "🚀 Configurando backend..." -ForegroundColor Green

# Verificar si Node.js está instalado
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Node.js no está instalado. Por favor instálalo primero." -ForegroundColor Red
    exit 1
}

# Verificar si npm está instalado
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ npm no está instalado. Por favor instálalo primero." -ForegroundColor Red
    exit 1
}

# Instalar dependencias
Write-Host "📦 Instalando dependencias..." -ForegroundColor Yellow
npm install

# Copiar archivo de entorno
if (-not (Test-Path .env)) {
    Write-Host "📝 Creando archivo .env..." -ForegroundColor Yellow
    Copy-Item env.example .env
    Write-Host "⚠️  Por favor, edita el archivo .env con tus configuraciones." -ForegroundColor Yellow
}

# Generar Prisma Client
Write-Host "🔧 Generando Prisma Client..." -ForegroundColor Yellow
npm run prisma:generate

# Ejecutar migraciones
Write-Host "🗄️  Ejecutando migraciones..." -ForegroundColor Yellow
npm run prisma:migrate

# Seed de datos iniciales (opcional)
$seed = Read-Host "¿Deseas ejecutar el seed de datos iniciales? (y/n)"
if ($seed -eq "y" -or $seed -eq "Y") {
    Write-Host "🌱 Ejecutando seed..." -ForegroundColor Yellow
    npm run prisma:seed
}

Write-Host "✅ Configuración completada!" -ForegroundColor Green
Write-Host "🎉 Puedes iniciar el servidor con: npm run start:dev" -ForegroundColor Green

