# Prisma Schema - Sistema de Facturación

Este directorio contiene el schema de Prisma y las migraciones de la base de datos.

## 📁 Estructura

```
prisma/
├── schema.prisma              # Schema de Prisma
├── seed.ts                    # Seed de datos iniciales
├── migrations/                # Migraciones de la base de datos
│   ├── create_initial_migration.md
│   └── add_check_constraints.sql
├── scripts/                   # Scripts SQL
│   └── create_database.sql
├── MIGRATION_GUIDE.md         # Guía de migración
└── README.md                  # Este archivo
```

## 🗄️ Modelos de Base de Datos

### Usuarios y Roles

- **Role**: Roles del sistema (admin, empleado, contador, cliente)
- **User**: Usuarios del sistema
- **RefreshToken**: Tokens de refresh para autenticación
- **AuditLog**: Logs de auditoría

### Clientes

- **Client**: Clientes del sistema (RD e internacionales)

### Productos

- **Category**: Categorías de productos
- **Product**: Productos y servicios

### Facturas

- **InvoiceRd**: Facturas de República Dominicana (con NCF)
- **InvoiceIntl**: Facturas internacionales
- **InvoiceItem**: Items de factura (detalle)

### Pagos

- **Payment**: Pagos de facturas

### Configuración

- **ConfigNCF**: Configuración de NCF para República Dominicana

## 🚀 Comandos Disponibles

### Generar Prisma Client

```bash
npm run prisma:generate
```

### Crear Migración

```bash
npm run prisma:migrate dev --name nombre_migracion
```

### Aplicar Migraciones

```bash
# Desarrollo
npm run prisma:migrate dev

# Producción
npm run prisma:migrate deploy
```

### Ejecutar Seed

```bash
npm run prisma:seed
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

## 📊 Relaciones

### Usuarios

- `User` → `Role` (Many-to-One)
- `User` → `RefreshToken[]` (One-to-Many)
- `User` → `Client[]` (One-to-Many)
- `User` → `Product[]` (One-to-Many)
- `User` → `InvoiceRd[]` (One-to-Many)
- `User` → `InvoiceIntl[]` (One-to-Many)
- `User` → `Payment[]` (One-to-Many)
- `User` → `AuditLog[]` (One-to-Many)

### Clientes

- `Client` → `User` (Many-to-One)
- `Client` → `InvoiceRd[]` (One-to-Many)
- `Client` → `InvoiceIntl[]` (One-to-Many)
- `Client` → `Payment[]` (One-to-Many)

### Productos

- `Product` → `Category` (Many-to-One)
- `Product` → `User` (Many-to-One)
- `Product` → `InvoiceItem[]` (One-to-Many)

### Facturas

- `InvoiceRd` → `Client` (Many-to-One)
- `InvoiceRd` → `User` (Many-to-One)
- `InvoiceRd` → `InvoiceItem[]` (One-to-Many)
- `InvoiceRd` → `Payment[]` (One-to-Many)

- `InvoiceIntl` → `Client` (Many-to-One)
- `InvoiceIntl` → `User` (Many-to-One)
- `InvoiceIntl` → `InvoiceItem[]` (One-to-Many)
- `InvoiceIntl` → `Payment[]` (One-to-Many)

### Items de Factura

- `InvoiceItem` → `InvoiceRd` (Many-to-One, opcional)
- `InvoiceItem` → `InvoiceIntl` (Many-to-One, opcional)
- `InvoiceItem` → `Product` (Many-to-One, opcional)

### Pagos

- `Payment` → `InvoiceRd` (Many-to-One, opcional)
- `Payment` → `InvoiceIntl` (Many-to-One, opcional)
- `Payment` → `Client` (Many-to-One)
- `Payment` → `User` (Many-to-One)

## 🔍 Índices

### Usuarios

- `users.email` (unique)
- `users.roleId`
- `users.isActive`

### Clientes

- `clients.documentType, document` (unique)
- `clients.country`
- `clients.email`
- `clients.isActive`
- `clients.createdById`

### Productos

- `products.sku` (unique)
- `products.categoryId`
- `products.isActive`
- `products.createdById`

### Facturas RD

- `invoices_rd.ncf` (unique)
- `invoices_rd.clientId`
- `invoices_rd.userId`
- `invoices_rd.ncfType`
- `invoices_rd.issueDate`
- `invoices_rd.status`
- `invoices_rd.clientId, status` (compuesto)
- `invoices_rd.userId, issueDate` (compuesto)

### Facturas Internacionales

- `invoices_intl.invoiceNumber` (unique)
- `invoices_intl.clientId`
- `invoices_intl.userId`
- `invoices_intl.currency`
- `invoices_intl.issueDate`
- `invoices_intl.status`
- `invoices_intl.clientId, status` (compuesto)
- `invoices_intl.userId, issueDate` (compuesto)

### Items de Factura

- `invoice_items.invoiceRdId`
- `invoice_items.invoiceIntlId`
- `invoice_items.productId`

### Pagos

- `payments.invoiceRdId`
- `payments.invoiceIntlId`
- `payments.clientId`
- `payments.paymentDate`
- `payments.paymentMethod`
- `payments.createdById`

### Logs de Auditoría

- `audit_logs.userId`
- `audit_logs.action`
- `audit_logs.entity`
- `audit_logs.createdAt`
- `audit_logs.userId, createdAt` (compuesto)

## 🔐 Validaciones

### Nivel de Base de Datos

- Foreign keys con cascadas apropiadas
- Unicidad en campos críticos
- Checks para valores positivos
- Checks para rangos válidos

### Nivel de Aplicación

- Validación de formato de email
- Validación de que items/pagos pertenecen a una sola factura
- Validación de cálculos (totales, impuestos)
- Validación de secuencias NCF

## 📝 Notas Importantes

1. **Polimorfismo**: `InvoiceItem` y `Payment` pueden pertenecer a `InvoiceRd` o `InvoiceIntl`, pero no a ambas. Esto se valida a nivel de aplicación.

2. **NCF**: Los NCF deben seguir el formato establecido por la DGII (Dirección General de Impuestos Internos) de República Dominicana.

3. **Timestamps**: Todas las tablas tienen `createdAt` y `updatedAt` automáticos.

4. **Soft Deletes**: No se implementan soft deletes, pero se puede agregar un campo `deletedAt` si es necesario.

5. **Auditoría**: Los cambios importantes se registran en `AuditLog`.

## 🔄 Próximos Pasos

1. Implementar validaciones a nivel de aplicación
2. Agregar triggers para auditoría automática
3. Implementar soft deletes si es necesario
4. Agregar índices adicionales según necesidades de rendimiento
5. Implementar particionamiento de tablas grandes si es necesario

