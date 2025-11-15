#!/bin/bash

# Script de configuración inicial del backend

echo "🚀 Configurando backend..."

# Verificar si Node.js está instalado
if ! command -v node &> /dev/null
then
    echo "❌ Node.js no está instalado. Por favor instálalo primero."
    exit 1
fi

# Verificar si npm está instalado
if ! command -v npm &> /dev/null
then
    echo "❌ npm no está instalado. Por favor instálalo primero."
    exit 1
fi

# Instalar dependencias
echo "📦 Instalando dependencias..."
npm install

# Copiar archivo de entorno
if [ ! -f .env ]; then
    echo "📝 Creando archivo .env..."
    cp env.example .env
    echo "⚠️  Por favor, edita el archivo .env con tus configuraciones."
fi

# Generar Prisma Client
echo "🔧 Generando Prisma Client..."
npm run prisma:generate

# Ejecutar migraciones
echo "🗄️  Ejecutando migraciones..."
npm run prisma:migrate

# Seed de datos iniciales (opcional)
read -p "¿Deseas ejecutar el seed de datos iniciales? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]
then
    echo "🌱 Ejecutando seed..."
    npm run prisma:seed
fi

echo "✅ Configuración completada!"
echo "🎉 Puedes iniciar el servidor con: npm run start:dev"

