# Arquitectura del Sistema de Facturación

## 📐 Visión General

Este documento describe la arquitectura completa del Sistema de Facturación en la Nube, diseñado para empresas de República Dominicana y clientes internacionales.

## 🏗️ Arquitectura del Backend

### Stack Tecnológico

- **Framework**: NestJS 10.x
- **Lenguaje**: TypeScript
- **ORM**: Prisma 5.x
- **Base de Datos**: PostgreSQL 16
- **Autenticación**: JWT (Access + Refresh Tokens)
- **Validación**: class-validator, class-transformer
- **Documentación**: Swagger/OpenAPI
- **Logging**: Winston
- **Rate Limiting**: @nestjs/throttler

### Estructura de Carpetas

```
backend/
├── src/
│   ├── modules/              # Módulos de negocio
│   │   ├── auth/             # Autenticación y autorización
│   │   │   ├── dto/          # Data Transfer Objects
│   │   │   ├── guards/       # Guards de autenticación
│   │   │   ├── strategies/   # Estrategias de Passport
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.module.ts
│   │   ├── users/            # Gestión de usuarios
│   │   ├── clients/          # Gestión de clientes
│   │   ├── products/         # Gestión de productos
│   │   ├── invoicing-rd/     # Facturación RD (NCF)
│   │   ├── invoicing-international/  # Facturación internacional
│   │   ├── payments/         # Gestión de pagos
│   │   └── reports/          # Reportes y análisis
│   ├── common/               # Módulos comunes
│   │   ├── decorators/       # Decoradores personalizados
│   │   ├── filters/          # Filtros de excepciones
│   │   ├── guards/           # Guards globales
│   │   ├── interceptors/     # Interceptores
│   │   ├── logger/           # Logger (Winston)
│   │   ├── prisma/           # Servicio de Prisma
│   │   └── dto/              # DTOs comunes
│   ├── config/               # Configuraciones
│   │   └── configuration.ts  # Configuración centralizada
│   ├── app.module.ts         # Módulo principal
│   └── main.ts               # Punto de entrada
├── prisma/
│   ├── schema.prisma         # Schema de la base de datos
│   └── seed.ts               # Seed de datos iniciales
└── scripts/                  # Scripts de utilidad
```

### Principios de Diseño

1. **Arquitectura Modular**: Cada módulo es independiente y puede desarrollarse por separado
2. **Separación de Responsabilidades**: Cada módulo tiene su controlador, servicio y DTOs
3. **Inyección de Dependencias**: NestJS maneja la inyección de dependencias
4. **Validación de Datos**: class-validator valida todos los inputs
5. **Manejo de Errores**: Filtro global de excepciones
6. **Logging**: Logger centralizado con Winston
7. **Seguridad**: JWT, rate limiting, helmet, CORS

### API Versionada

Todas las rutas están bajo `/api/v1`:
- `/api/v1/auth` - Autenticación
- `/api/v1/users` - Usuarios
- `/api/v1/clients` - Clientes
- `/api/v1/products` - Productos
- `/api/v1/invoices/rd` - Facturas RD
- `/api/v1/invoices/international` - Facturas internacionales
- `/api/v1/payments` - Pagos
- `/api/v1/reports` - Reportes
- `/api/v1/docs` - Documentación Swagger

### Middlewares y Guards

1. **LoggingInterceptor**: Registra todas las peticiones
2. **AllExceptionsFilter**: Maneja todas las excepciones
3. **JwtAuthGuard**: Protege las rutas (excepto las públicas)
4. **ThrottlerGuard**: Rate limiting (100 req/min)
5. **ValidationPipe**: Valida todos los DTOs

### Base de Datos

#### Modelos Principales

1. **User**: Usuarios del sistema
   - Roles: ADMIN, USER, ACCOUNTANT
   - Autenticación con JWT

2. **Client**: Clientes
   - Tipo: INDIVIDUAL, COMPANY
   - Soporte para RNC (RD) y Tax ID (internacional)

3. **Product**: Productos/Servicios
   - SKU único
   - Precios y costos
   - Tasas de impuesto (ITBIS 18% por defecto)

4. **Invoice**: Facturas
   - Tipo: DOMINICAN_REPUBLIC, INTERNATIONAL
   - Estado: DRAFT, SENT, PAID, OVERDUE, CANCELLED
   - NCF para facturas RD

5. **InvoiceItem**: Items de factura
   - Relación con Product
   - Cantidad, precio, impuesto, descuento

6. **Payment**: Pagos
   - Métodos: CASH, CHECK, BANK_TRANSFER, etc.
   - Relación con Invoice y Client

7. **RefreshToken**: Tokens de refresh
   - Gestión de sesiones

## 🎨 Arquitectura del Frontend

### Stack Tecnológico

- **Framework**: React 18.x
- **Lenguaje**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui (Radix UI)
- **State Management**: Zustand
- **Data Fetching**: TanStack Query (React Query)
- **Routing**: React Router v6
- **Forms**: React Hook Form + Zod
- **Build Tool**: Vite

### Estructura de Carpetas

```
frontend/
├── src/
│   ├── components/           # Componentes React
│   │   ├── ui/              # Componentes UI (shadcn)
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   └── ...
│   │   └── layout/          # Componentes de layout
│   │       ├── Header.tsx
│   │       ├── Sidebar.tsx
│   │       └── Layout.tsx
│   ├── pages/               # Páginas
│   │   ├── auth/
│   │   │   └── Login.tsx
│   │   ├── Dashboard.tsx
│   │   ├── clients/
│   │   ├── products/
│   │   ├── invoices/
│   │   └── ...
│   ├── lib/                 # Utilidades y configuraciones
│   │   ├── api.ts          # Cliente API (Axios)
│   │   └── utils.ts        # Utilidades
│   ├── store/               # State management (Zustand)
│   │   └── auth-store.ts   # Store de autenticación
│   ├── types/               # Tipos TypeScript
│   │   └── index.ts
│   ├── hooks/               # Custom hooks
│   ├── App.tsx              # Componente principal
│   └── main.tsx             # Punto de entrada
├── public/                  # Archivos estáticos
└── index.html
```

### Principios de Diseño

1. **Componentes Reutilizables**: Componentes UI modulares
2. **State Management**: Zustand para estado global
3. **Data Fetching**: React Query para gestión de datos
4. **Type Safety**: TypeScript en todo el código
5. **Form Validation**: Zod schemas para validación
6. **Responsive Design**: Tailwind CSS para diseño responsive
7. **Accessibility**: Radix UI components son accesibles

### Rutas

- `/login` - Inicio de sesión
- `/dashboard` - Dashboard principal
- `/clients` - Gestión de clientes
- `/products` - Gestión de productos
- `/invoices/rd` - Facturas RD
- `/invoices/international` - Facturas internacionales
- `/payments` - Gestión de pagos
- `/reports` - Reportes

### Estado de Autenticación

- **Store**: Zustand con persistencia en localStorage
- **Token**: JWT access token
- **Refresh Token**: Para renovar el access token
- **User**: Información del usuario autenticado

## 🐳 Infraestructura

### Docker

#### Backend
- **Base**: Node.js 20 Alpine
- **Multi-stage build**: Build y producción
- **Puerto**: 3000

#### Frontend
- **Base**: Nginx Alpine
- **Build**: Vite build
- **Puerto**: 80

#### PostgreSQL
- **Versión**: 16 Alpine
- **Puerto**: 5432
- **Volumen**: postgres_data

### Docker Compose

- **postgres**: Base de datos PostgreSQL
- **backend**: API NestJS
- **frontend**: Frontend React (Nginx)

### Red

- **Network**: app-network (bridge)
- **Comunicación**: Servicios se comunican por nombre

## 🔐 Seguridad

### Autenticación

- **JWT**: Access tokens (15 minutos)
- **Refresh Tokens**: Renovación de tokens (7 días)
- **Bcrypt**: Hash de contraseñas
- **Passport**: Estrategias de autenticación

### Autorización

- **Roles**: ADMIN, USER, ACCOUNTANT
- **Guards**: JWT Auth Guard
- **Public Routes**: Decorador @Public()

### Protección

- **Rate Limiting**: 100 requests/minuto
- **Helmet**: Headers de seguridad HTTP
- **CORS**: Configurado para frontend
- **Validation**: Validación de todos los inputs
- **Error Handling**: Manejo seguro de errores

## 📊 Escalabilidad

### Backend

- **Horizontal Scaling**: Múltiples instancias del backend
- **Load Balancer**: Nginx o AWS ALB
- **Database**: PostgreSQL con réplicas
- **Caching**: Redis (futuro)
- **Queue**: Bull (futuro)

### Frontend

- **CDN**: Servir archivos estáticos desde CDN
- **Caching**: Cache de assets en el navegador
- **Code Splitting**: Lazy loading de rutas
- **Optimization**: Optimización de bundle

## 🧪 Testing

### Backend

- **Unit Tests**: Jest
- **E2E Tests**: Supertest
- **Coverage**: Jest coverage

### Frontend

- **Unit Tests**: Jest + React Testing Library
- **E2E Tests**: Playwright (futuro)
- **Coverage**: Jest coverage

## 📈 Monitoreo

### Logging

- **Backend**: Winston
- **Frontend**: Console logs
- **Centralized**: ELK Stack (futuro)

### Métricas

- **Performance**: APM (futuro)
- **Errors**: Sentry (futuro)
- **Analytics**: Google Analytics (futuro)

## 🚀 Despliegue

### Desarrollo

- Docker Compose para desarrollo local
- Hot reload en backend y frontend
- Prisma Studio para gestión de BD

### Producción

- Docker Compose para producción
- Nginx como reverse proxy
- SSL/TLS con Let's Encrypt (futuro)
- CI/CD con GitHub Actions (futuro)

## 📝 Próximas Mejoras

1. **Multi-tenancy**: Soporte para múltiples empresas
2. **Notificaciones**: Notificaciones en tiempo real
3. **Exportación**: Exportar facturas a PDF/Excel
4. **Integraciones**: Integración con sistemas de contabilidad
5. **API Mobile**: API para aplicaciones móviles
6. **Cache**: Redis para caché
7. **Queue**: Bull para tareas asíncronas
8. **Monitoring**: ELK Stack para logging
9. **Analytics**: Métricas y análisis
10. **CI/CD**: Pipeline de CI/CD

