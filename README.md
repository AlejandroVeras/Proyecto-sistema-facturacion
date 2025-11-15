# Sistema de Facturación en la Nube

Sistema de facturación completo para empresas de República Dominicana y clientes internacionales. Desarrollado con arquitectura moderna, escalable y modular.

## 🏗️ Arquitectura

### Backend
- **Framework**: NestJS (TypeScript)
- **ORM**: Prisma
- **Base de datos**: PostgreSQL
- **Autenticación**: JWT con refresh tokens
- **Documentación**: Swagger/OpenAPI
- **Logging**: Winston
- **Validación**: class-validator, class-transformer

### Frontend
- **Framework**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI)
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Routing**: React Router v6
- **Forms**: React Hook Form + Zod

### Infraestructura
- **Containerización**: Docker + Docker Compose
- **Reverse Proxy**: Nginx (producción)
- **Base de datos**: PostgreSQL 16

## 📁 Estructura del Proyecto

```
.
├── backend/                 # Backend NestJS
│   ├── src/
│   │   ├── modules/        # Módulos de negocio
│   │   │   ├── auth/       # Autenticación
│   │   │   ├── users/      # Usuarios
│   │   │   ├── clients/    # Clientes
│   │   │   ├── products/   # Productos
│   │   │   ├── invoicing-rd/          # Facturación RD (NCF)
│   │   │   ├── invoicing-international/ # Facturación internacional
│   │   │   ├── payments/   # Pagos
│   │   │   └── reports/    # Reportes
│   │   ├── common/         # Módulos comunes
│   │   │   ├── filters/    # Filtros de excepciones
│   │   │   ├── guards/     # Guards de autenticación
│   │   │   ├── interceptors/ # Interceptores
│   │   │   ├── logger/     # Logger (Winston)
│   │   │   └── prisma/     # Servicio de Prisma
│   │   ├── config/         # Configuración
│   │   ├── app.module.ts   # Módulo principal
│   │   └── main.ts         # Punto de entrada
│   ├── prisma/
│   │   └── schema.prisma   # Schema de Prisma
│   ├── Dockerfile
│   └── package.json
│
├── frontend/               # Frontend React
│   ├── src/
│   │   ├── components/    # Componentes React
│   │   │   ├── ui/        # Componentes UI (shadcn)
│   │   │   └── layout/    # Componentes de layout
│   │   ├── pages/         # Páginas
│   │   ├── lib/           # Utilidades y configuraciones
│   │   ├── store/         # State management (Zustand)
│   │   ├── types/         # Tipos TypeScript
│   │   └── App.tsx        # Componente principal
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml      # Docker Compose para producción
├── docker-compose.dev.yml  # Docker Compose para desarrollo
└── README.md
```

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 20+
- Docker y Docker Compose
- Git

### Configuración del Backend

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
   cp .env.example .env
   ```
   Editar `.env` con tus configuraciones.

4. **Inicializar la base de datos**:
   ```bash
   # Generar Prisma Client
   npm run prisma:generate

   # Ejecutar migraciones
   npm run prisma:migrate
   ```

5. **Iniciar el servidor de desarrollo**:
   ```bash
   npm run start:dev
   ```

El backend estará disponible en `http://localhost:3000`
La documentación de la API estará en `http://localhost:3000/api/v1/docs`

### Configuración del Frontend

1. **Navegar a la carpeta del frontend**:
   ```bash
   cd frontend
   ```

2. **Instalar dependencias**:
   ```bash
   npm install
   ```

3. **Iniciar el servidor de desarrollo**:
   ```bash
   npm run dev
   ```

El frontend estará disponible en `http://localhost:5173`

### Configuración con Docker

#### Desarrollo

1. **Iniciar solo PostgreSQL**:
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

2. **Configurar el backend y frontend localmente** (ver secciones anteriores)

#### Producción

1. **Configurar variables de entorno**:
   Crear archivo `.env` en la raíz del proyecto:
   ```env
   POSTGRES_USER=user
   POSTGRES_PASSWORD=password
   POSTGRES_DB=sistema_facturacion
   JWT_SECRET=your-super-secret-jwt-key
   JWT_REFRESH_SECRET=your-super-secret-refresh-key
   ```

2. **Construir y levantar todos los servicios**:
   ```bash
   docker-compose up -d --build
   ```

3. **Ver logs**:
   ```bash
   docker-compose logs -f
   ```

4. **Detener servicios**:
   ```bash
   docker-compose down
   ```

## 📚 Módulos del Sistema

### 1. Autenticación (`/api/v1/auth`)
- Login con email y contraseña
- Refresh token
- Logout
- JWT authentication

### 2. Usuarios (`/api/v1/users`)
- Gestión de usuarios
- Roles: ADMIN, USER, ACCOUNTANT
- Perfiles de usuario

### 3. Clientes (`/api/v1/clients`)
- CRUD de clientes
- Soporte para clientes individuales y empresas
- RNC/Tax ID para RD e internacionales

### 4. Productos (`/api/v1/products`)
- CRUD de productos
- SKU, precios, costos
- Tasas de impuesto (ITBIS 18% por defecto)

### 5. Facturación RD (`/api/v1/invoices/rd`)
- Facturación con NCF (Número de Comprobante Fiscal)
- Tipos de NCF (A01, A02, B01, etc.)
- Integración con DGII (pendiente)

### 6. Facturación Internacional (`/api/v1/invoices/international`)
- Facturación para clientes internacionales
- Múltiples monedas
- Sin requisitos de NCF

### 7. Pagos (`/api/v1/payments`)
- Registro de pagos
- Múltiples métodos de pago
- Actualización automática de estado de factura

### 8. Reportes (`/api/v1/reports`)
- Resumen de ventas
- Reportes por cliente
- Reportes por producto

## 🔐 Seguridad

- Autenticación JWT con refresh tokens
- Rate limiting (100 requests/minuto)
- Helmet para seguridad HTTP
- Validación de entrada con class-validator
- CORS configurado
- Cookies seguras
- Variables de entorno para secrets

## 📝 Variables de Entorno

### Backend

```env
# Server
PORT=3000
NODE_ENV=development
API_VERSION=v1

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/sistema_facturacion?schema=public

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_REFRESH_EXPIRES_IN=7d

# Frontend
FRONTEND_URL=http://localhost:5173

# NCF Configuration (República Dominicana)
NCF_ENVIRONMENT=test
NCF_API_URL=https://api.dgii.gov.do

# Logging
LOG_LEVEL=info
```

### Frontend

```env
VITE_API_URL=http://localhost:3000/api/v1
```

## 🧪 Testing

### Backend
```bash
cd backend
npm run test          # Unit tests
npm run test:e2e      # E2E tests
npm run test:cov      # Coverage
```

### Frontend
```bash
cd frontend
npm run test          # Tests (cuando se configure)
```

## 📦 Scripts Disponibles

### Backend
- `npm run start` - Inicia el servidor
- `npm run start:dev` - Modo desarrollo con hot reload
- `npm run start:prod` - Modo producción
- `npm run build` - Construye la aplicación
- `npm run test` - Ejecuta tests
- `npm run prisma:generate` - Genera Prisma Client
- `npm run prisma:migrate` - Ejecuta migraciones
- `npm run prisma:studio` - Abre Prisma Studio

### Frontend
- `npm run dev` - Servidor de desarrollo
- `npm run build` - Construye para producción
- `npm run preview` - Preview de producción
- `npm run lint` - Linter

## 🗄️ Base de Datos

### Modelos Principales

- **User**: Usuarios del sistema
- **Client**: Clientes (RD e internacionales)
- **Product**: Productos/Servicios
- **Invoice**: Facturas (RD e internacionales)
- **InvoiceItem**: Items de factura
- **Payment**: Pagos
- **RefreshToken**: Tokens de refresh

### Migraciones

```bash
cd backend
npm run prisma:migrate
```

### Prisma Studio

```bash
cd backend
npm run prisma:studio
```

## 📖 Documentación de API

La documentación de la API está disponible en:
- **Desarrollo**: `http://localhost:3000/api/v1/docs`
- **Producción**: `http://your-domain.com/api/v1/docs`

## 🔄 Próximos Pasos

### Fase 2 (Próxima)
- [ ] Implementar CRUD completo para todos los módulos
- [ ] Integración con DGII para NCF
- [ ] Generación de PDFs de facturas
- [ ] Envío de facturas por email
- [ ] Dashboard con gráficos
- [ ] Filtros y búsqueda avanzada

### Fase 3
- [ ] Multi-tenancy
- [ ] Notificaciones en tiempo real
- [ ] Exportación de reportes (Excel, PDF)
- [ ] Integración con sistemas de contabilidad
- [ ] API para aplicaciones móviles

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es privado y confidencial.

## 👥 Autores

- Tu nombre aquí

## 📞 Soporte

Para soporte, envía un email a tu-email@example.com

---

**Nota**: Este es un proyecto en desarrollo activo. Algunas funcionalidades pueden estar en proceso de implementación.

