# Guía de Configuración - Sistema de Facturación

Esta guía te ayudará a configurar el sistema completo desde cero.

## 🚀 Inicio Rápido

### Opción 1: Configuración con Docker (Recomendado)

1. **Clonar el repositorio**:
   ```bash
   git clone <repository-url>
   cd Proyecto-sistema-facturacion
   ```

2. **Configurar variables de entorno**:
   ```bash
   # Crear archivo .env en la raíz
   cp backend/env.example backend/.env
   # Editar backend/.env con tus configuraciones
   ```

3. **Construir y levantar servicios**:
   ```bash
   docker-compose up -d --build
   ```

4. **Ver logs**:
   ```bash
   docker-compose logs -f
   ```

5. **Acceder a la aplicación**:
   - Frontend: http://localhost
   - Backend API: http://localhost:3000/api/v1
   - Swagger Docs: http://localhost:3000/api/v1/docs

### Opción 2: Configuración Local

#### Backend

1. **Navegar a la carpeta del backend**:
   ```bash
   cd backend
   ```

2. **Instalar dependencias**:
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**:
   ```bash
   cp env.example .env
   # Editar .env con tus configuraciones
   ```

4. **Inicializar base de datos**:
   ```bash
   # Opción A: Con Docker (solo PostgreSQL)
   docker-compose -f ../docker-compose.dev.yml up -d
   
   # Opción B: PostgreSQL local
   # Asegúrate de tener PostgreSQL instalado y configurado
   ```

5. **Configurar Prisma**:
   ```bash
   # Generar Prisma Client
   npm run prisma:generate
   
   # Ejecutar migraciones
   npm run prisma:migrate
   
   # (Opcional) Ejecutar seed
   npm run prisma:seed
   ```

6. **Iniciar servidor de desarrollo**:
   ```bash
   npm run start:dev
   ```

   El backend estará disponible en `http://localhost:3000`

#### Frontend

1. **Navegar a la carpeta del frontend**:
   ```bash
   cd frontend
   ```

2. **Instalar dependencias**:
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**:
   ```bash
   # Crear archivo .env.local
   echo "VITE_API_URL=http://localhost:3000/api/v1" > .env.local
   ```

4. **Iniciar servidor de desarrollo**:
   ```bash
   npm run dev
   ```

   El frontend estará disponible en `http://localhost:5173`

## 📋 Requisitos Previos

### Desarrollo Local

- **Node.js**: 20.x o superior
- **npm**: 10.x o superior
- **PostgreSQL**: 16.x o superior (si no usas Docker)
- **Git**: Para clonar el repositorio

### Docker

- **Docker**: 24.x o superior
- **Docker Compose**: 2.x o superior

## 🔧 Configuración Detallada

### Backend

#### Variables de Entorno

```env
# Server
PORT=3000
NODE_ENV=development
API_VERSION=v1

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/sistema_facturacion?schema=public

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_REFRESH_EXPIRES_IN=7d

# Frontend
FRONTEND_URL=http://localhost:5173

# NCF Configuration (República Dominicana)
NCF_ENVIRONMENT=test
NCF_API_URL=https://api.dgii.gov.do

# Logging
LOG_LEVEL=info
```

#### Base de Datos

1. **Crear base de datos**:
   ```sql
   CREATE DATABASE sistema_facturacion;
   ```

2. **Ejecutar migraciones**:
   ```bash
   npm run prisma:migrate
   ```

3. **Generar Prisma Client**:
   ```bash
   npm run prisma:generate
   ```

4. **Seed de datos iniciales** (opcional):
   ```bash
   npm run prisma:seed
   ```

   **Usuarios de prueba**:
   - Email: `admin@example.com`
   - Password: `admin123`
   - Email: `user@example.com`
   - Password: `user123`

### Frontend

#### Variables de Entorno

```env
VITE_API_URL=http://localhost:3000/api/v1
```

#### Configuración

El frontend está configurado para conectarse al backend automáticamente. Si usas Docker, el proxy está configurado en `nginx.conf`.

## 🐳 Docker

### Desarrollo

```bash
# Iniciar solo PostgreSQL
docker-compose -f docker-compose.dev.yml up -d

# Detener PostgreSQL
docker-compose -f docker-compose.dev.yml down
```

### Producción

```bash
# Construir y levantar todos los servicios
docker-compose up -d --build

# Ver logs
docker-compose logs -f

# Detener servicios
docker-compose down

# Detener y eliminar volúmenes
docker-compose down -v
```

## 🧪 Testing

### Backend

```bash
cd backend

# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage
npm run test:cov
```

### Frontend

```bash
cd frontend

# Tests (cuando se configuren)
npm run test
```

## 📖 Documentación de API

Una vez que el backend esté ejecutándose, la documentación de la API estará disponible en:

- **Desarrollo**: http://localhost:3000/api/v1/docs
- **Producción**: http://your-domain.com/api/v1/docs

## 🔍 Solución de Problemas

### Backend no inicia

1. Verificar que PostgreSQL esté ejecutándose
2. Verificar la conexión a la base de datos en `.env`
3. Verificar que las migraciones se hayan ejecutado
4. Ver logs: `npm run start:dev`

### Frontend no se conecta al backend

1. Verificar que el backend esté ejecutándose
2. Verificar `VITE_API_URL` en `.env.local`
3. Verificar CORS en el backend
4. Verificar el proxy en `vite.config.ts`

### Error de migración de Prisma

1. Verificar conexión a la base de datos
2. Verificar que la base de datos exista
3. Ejecutar `npm run prisma:generate` antes de migrar
4. Verificar el schema en `prisma/schema.prisma`

### Error de Docker

1. Verificar que Docker esté ejecutándose
2. Verificar que los puertos no estén en uso
3. Verificar los logs: `docker-compose logs -f`
4. Reconstruir imágenes: `docker-compose up -d --build`

## 🚀 Próximos Pasos

1. **Configurar autenticación**: Las credenciales de prueba están en el seed
2. **Explorar la API**: Usa Swagger para explorar los endpoints
3. **Personalizar**: Ajusta las configuraciones según tus necesidades
4. **Desarrollar**: Comienza a desarrollar nuevas funcionalidades

## 📞 Soporte

Si encuentras problemas, revisa:
- Los logs del backend
- Los logs del frontend
- Los logs de Docker
- La documentación de la API

Para más ayuda, consulta el README.md principal.

