# Configuración de Base de Datos - FASE 2

Esta guía explica cómo configurar la base de datos para el Sistema de Facturación.

## 📋 Requisitos Previos

1. **PostgreSQL 16+** instalado y ejecutándose
2. **Node.js 20+** instalado
3. **Variables de entorno** configuradas

## 🚀 Configuración Inicial

### Paso 1: Configurar Variables de Entorno

Crear archivo `.env` en `backend/`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/sistema_facturacion?schema=public"
```

### Paso 2: Crear Base de Datos

```bash
# Opción 1: Desde psql
psql -U postgres
CREATE DATABASE sistema_facturacion;
\q

# Opción 2: Desde línea de comandos
createdb -U user sistema_facturacion
```

### Paso 3: Instalar Dependencias

```bash
cd backend
npm install
```

### Paso 4: Generar Prisma Client

```bash
npm run prisma:generate
```

### Paso 5: Crear Migración Inicial

```bash
npm run prisma:migrate dev --name init
```

Este comando:
- Crea la migración inicial
- Aplica la migración a la base de datos
- Genera el Prisma Client actualizado

### Paso 6: Aplicar Constraints Adicionales (Opcional)

```bash
# Desde psql
psql -U user -d sistema_facturacion -f prisma/migrations/add_check_constraints.sql

# O desde Node.js
psql $DATABASE_URL -f prisma/migrations/add_check_constraints.sql
```

### Paso 7: Ejecutar Seed

```bash
npm run prisma:seed
```

Esto creará:
- 4 roles (admin, empleado, contador, cliente)
- 3 usuarios de prueba
- 3 categorías
- 3 productos
- 3 clientes
- Configuración de NCF
- 1 factura RD
- 1 factura internacional
- 2 pagos
- 2 logs de auditoría

## 🔍 Verificar Instalación

### Verificar Tablas

```bash
# Desde psql
psql -U user -d sistema_facturacion
\dt
```

Deberías ver las siguientes tablas:
- `roles`
- `users`
- `refresh_tokens`
- `audit_logs`
- `clients`
- `categories`
- `products`
- `invoices_rd`
- `invoices_intl`
- `invoice_items`
- `payments`
- `config_ncf`

### Verificar Datos

```bash
# Desde Prisma Studio
npm run prisma:studio
```

Abrir en el navegador: http://localhost:5555

### Verificar Conexión

```bash
# Desde Node.js
node -e "const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient(); prisma.\$connect().then(() => console.log('✅ Conexión exitosa')).catch(e => console.error('❌ Error:', e));"
```

## 📊 Estructura de la Base de Datos

### Tablas Principales

1. **roles** - Roles del sistema
2. **users** - Usuarios
3. **refresh_tokens** - Tokens de refresh
4. **audit_logs** - Logs de auditoría
5. **clients** - Clientes
6. **categories** - Categorías de productos
7. **products** - Productos
8. **invoices_rd** - Facturas RD
9. **invoices_intl** - Facturas internacionales
10. **invoice_items** - Items de factura
11. **payments** - Pagos
12. **config_ncf** - Configuración NCF

### Relaciones

- `User` → `Role` (Many-to-One)
- `User` → `Client[]` (One-to-Many)
- `User` → `Product[]` (One-to-Many)
- `User` → `InvoiceRd[]` (One-to-Many)
- `User` → `InvoiceIntl[]` (One-to-Many)
- `User` → `Payment[]` (One-to-Many)
- `Client` → `InvoiceRd[]` (One-to-Many)
- `Client` → `InvoiceIntl[]` (One-to-Many)
- `Client` → `Payment[]` (One-to-Many)
- `Product` → `Category` (Many-to-One)
- `Product` → `InvoiceItem[]` (One-to-Many)
- `InvoiceRd` → `InvoiceItem[]` (One-to-Many)
- `InvoiceRd` → `Payment[]` (One-to-Many)
- `InvoiceIntl` → `InvoiceItem[]` (One-to-Many)
- `InvoiceIntl` → `Payment[]` (One-to-Many)

## 🔐 Credenciales de Prueba

Después de ejecutar el seed:

### Admin
- Email: `admin@example.com`
- Password: `admin123`
- Role: `admin`

### Empleado
- Email: `empleado@example.com`
- Password: `empleado123`
- Role: `empleado`

### Contador
- Email: `contador@example.com`
- Password: `contador123`
- Role: `contador`

## 🛠️ Comandos Útiles

### Resetear Base de Datos

```bash
# ⚠️ ADVERTENCIA: Esto eliminará todos los datos
npm run prisma:migrate reset
```

### Ver Estado de Migraciones

```bash
npm run prisma:migrate status
```

### Crear Nueva Migración

```bash
npm run prisma:migrate dev --name nombre_migracion
```

### Aplicar Migraciones en Producción

```bash
npm run prisma:migrate deploy
```

### Abrir Prisma Studio

```bash
npm run prisma:studio
```

### Validar Schema

```bash
npx prisma validate
```

### Formatear Schema

```bash
npx prisma format
```

## 🐛 Solución de Problemas

### Error: Base de datos no existe

```bash
createdb -U user sistema_facturacion
```

### Error: Usuario no tiene permisos

```bash
# Conectar como superusuario
psql -U postgres
GRANT ALL PRIVILEGES ON DATABASE sistema_facturacion TO user;
\q
```

### Error: Migración fallida

```bash
# Ver estado de migraciones
npm run prisma:migrate status

# Revertir migración
npm run prisma:migrate resolve --rolled-back nombre_migracion

# Reintentar
npm run prisma:migrate dev
```

### Error: Schema desincronizado

```bash
# Resetear base de datos
npm run prisma:migrate reset

# O crear migración de sincronización
npm run prisma:migrate dev --name sincronizar
```

## 📚 Referencias

- [Prisma Documentation](https://www.prisma.io/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [DGII - NCF](https://www.dgii.gov.do/)

## ✅ Checklist

- [ ] PostgreSQL instalado y ejecutándose
- [ ] Base de datos creada
- [ ] Variables de entorno configuradas
- [ ] Dependencias instaladas
- [ ] Prisma Client generado
- [ ] Migración inicial creada
- [ ] Constraints adicionales aplicados (opcional)
- [ ] Seed ejecutado
- [ ] Tablas verificadas
- [ ] Datos verificados
- [ ] Conexión verificada

