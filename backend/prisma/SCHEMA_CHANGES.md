# Cambios en el Schema - FASE 2

Este documento describe los cambios realizados en el schema de Prisma durante la FASE 2.

## 📋 Cambios Principales

### 1. Separación de Facturas

**Antes:**
- Una sola tabla `Invoice` con campo `invoiceType` (enum)

**Ahora:**
- Tabla `InvoiceRd` para facturas de República Dominicana
- Tabla `InvoiceIntl` para facturas internacionales
- Relaciones polimórficas en `InvoiceItem` y `Payment`

### 2. Sistema de Roles

**Antes:**
- Campo `role` como enum en `User`:
  ```prisma
  role UserRole @default(USER)
  enum UserRole {
    ADMIN
    USER
    ACCOUNTANT
  }
  ```

**Ahora:**
- Tabla `Role` separada:
  ```prisma
  model Role {
    id          String   @id @default(cuid())
    name        String   @unique
    description String?
    users       User[]
  }
  
  model User {
    roleId String
    role   Role   @relation(fields: [roleId], references: [id])
  }
  ```

### 3. Nuevas Tablas

- **Role**: Roles del sistema
- **AuditLog**: Logs de auditoría
- **Category**: Categorías de productos
- **ConfigNCF**: Configuración de NCF

### 4. Campos Agregados

**Client:**
- `documentType`: Tipo de documento (enum)
- `document`: Número de documento
- `country`: Código de país (ISO 3166-1 alpha-3)

**Product:**
- `stock`: Stock disponible
- `categoryId`: Relación con Category

**InvoiceRd:**
- `ncf`: Número de Comprobante Fiscal (único)
- `ncfType`: Tipo de NCF (enum)

**InvoiceIntl:**
- `invoiceNumber`: Número de factura (único)
- `currency`: Moneda (ISO 4217)
- `exchangeRate`: Tasa de cambio

### 5. Campos Eliminados

**User:**
- `role` (enum) → Reemplazado por `roleId` (relación)

**Invoice:**
- Tabla eliminada → Reemplazada por `InvoiceRd` e `InvoiceIntl`

### 6. Relaciones Actualizadas

**InvoiceItem:**
- `invoiceId` → `invoiceRdId` y `invoiceIntlId` (opcionales)
- Un item puede pertenecer a `InvoiceRd` o `InvoiceIntl`, pero no a ambas

**Payment:**
- `invoiceId` → `invoiceRdId` y `invoiceIntlId` (opcionales)
- Un pago puede pertenecer a `InvoiceRd` o `InvoiceIntl`, pero no a ambas

## 🔄 Cambios Necesarios en los Servicios

### UsersService

**Antes:**
```typescript
select: {
  role: true, // enum
}
```

**Ahora:**
```typescript
select: {
  roleId: true,
  role: {
    select: {
      id: true,
      name: true,
      description: true,
    },
  },
}
```

### AuthService

**Antes:**
```typescript
const payload = { email: user.email, sub: user.id, role: user.role };
```

**Ahora:**
```typescript
const payload = { 
  email: user.email, 
  sub: user.id, 
  role: user.role.name // o user.roleId
};
```

### InvoicingRdService

**Antes:**
```typescript
return this.prisma.invoice.findMany({
  where: {
    invoiceType: 'DOMINICAN_REPUBLIC',
  },
});
```

**Ahora:**
```typescript
return this.prisma.invoiceRd.findMany({
  where: {
    // Filtros específicos de RD
  },
});
```

### InvoicingInternationalService

**Antes:**
```typescript
return this.prisma.invoice.findMany({
  where: {
    invoiceType: 'INTERNATIONAL',
  },
});
```

**Ahora:**
```typescript
return this.prisma.invoiceIntl.findMany({
  where: {
    // Filtros específicos de internacional
  },
});
```

### PaymentsService

**Antes:**
```typescript
const invoice = await this.prisma.invoice.findFirst({
  where: { id: data.invoiceId },
});
```

**Ahora:**
```typescript
// Verificar si es factura RD o INTL
const invoiceRd = await this.prisma.invoiceRd.findFirst({
  where: { id: data.invoiceId },
});

const invoiceIntl = await this.prisma.invoiceIntl.findFirst({
  where: { id: data.invoiceId },
});

const invoice = invoiceRd || invoiceIntl;
```

## 📝 Migración de Datos

Si tienes datos existentes, necesitarás migrarlos:

### Migrar Roles

```typescript
// Crear roles
const roles = await prisma.role.createMany({
  data: [
    { name: 'admin', description: 'Administrador' },
    { name: 'empleado', description: 'Empleado' },
    { name: 'contador', description: 'Contador' },
    { name: 'cliente', description: 'Cliente' },
  ],
});

// Actualizar usuarios
const adminRole = await prisma.role.findUnique({ where: { name: 'admin' } });
await prisma.user.updateMany({
  where: { role: 'ADMIN' },
  data: { roleId: adminRole.id },
});
```

### Migrar Facturas

```typescript
// Migrar facturas RD
const invoicesRd = await prisma.invoice.findMany({
  where: { invoiceType: 'DOMINICAN_REPUBLIC' },
});

for (const invoice of invoicesRd) {
  await prisma.invoiceRd.create({
    data: {
      id: invoice.id,
      clientId: invoice.clientId,
      userId: invoice.createdById,
      ncf: invoice.ncf,
      ncfType: invoice.ncfType,
      // ... otros campos
    },
  });
}

// Migrar facturas internacionales
const invoicesIntl = await prisma.invoice.findMany({
  where: { invoiceType: 'INTERNATIONAL' },
});

for (const invoice of invoicesIntl) {
  await prisma.invoiceIntl.create({
    data: {
      id: invoice.id,
      clientId: invoice.clientId,
      userId: invoice.createdById,
      invoiceNumber: invoice.invoiceNumber,
      currency: invoice.currency,
      // ... otros campos
    },
  });
}
```

## ✅ Checklist de Migración

- [ ] Schema actualizado
- [ ] Migraciones creadas
- [ ] Seed actualizado
- [ ] Servicios actualizados
- [ ] Controladores actualizados
- [ ] DTOs actualizados
- [ ] Tests actualizados
- [ ] Documentación actualizada

## 🚨 Notas Importantes

1. **Validación Polimórfica**: Los servicios deben validar que `InvoiceItem` y `Payment` pertenezcan a una sola factura (RD o INTL).

2. **NCF**: Los NCF deben seguir el formato establecido por la DGII.

3. **Roles**: Los roles ahora son dinámicos y se pueden gestionar desde la base de datos.

4. **Auditoría**: Los cambios importantes se registran en `AuditLog`.

5. **Categorías**: Los productos ahora pueden tener categorías.

## 📚 Referencias

- [Prisma Schema](https://www.prisma.io/docs/concepts/components/prisma-schema)
- [Prisma Migrations](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [DGII - NCF](https://www.dgii.gov.do/)

