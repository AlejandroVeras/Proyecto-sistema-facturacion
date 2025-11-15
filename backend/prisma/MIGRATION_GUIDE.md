# Guía de Migración - Sistema de Facturación

Esta guía explica cómo crear y aplicar migraciones en el sistema de facturación.

## 📋 Requisitos Previos

1. **PostgreSQL** instalado y ejecutándose
2. **Node.js** 20+ instalado
3. **Variables de entorno** configuradas (`.env`)
4. **Prisma Client** generado

## 🚀 Crear Migración Inicial

### Paso 1: Generar Prisma Client

```bash
cd backend
npm run prisma:generate
```

### Paso 2: Crear Migración

```bash
npm run prisma:migrate dev --name init
```

Este comando:
- Crea la migración inicial en `prisma/migrations/`
- Aplica la migración a la base de datos
- Genera el Prisma Client actualizado

### Paso 3: Aplicar Constraints Adicionales (Opcional)

Si deseas aplicar los CHECK constraints adicionales:

```bash
# Conectar a PostgreSQL
psql -U user -d sistema_facturacion

# Ejecutar el script SQL
\i prisma/migrations/add_check_constraints.sql
```

O desde Node.js:

```bash
# Ejecutar script SQL directamente
psql $DATABASE_URL -f prisma/migrations/add_check_constraints.sql
```

### Paso 4: Ejecutar Seed (Opcional)

```bash
npm run prisma:seed
```

## 📊 Estructura de Migraciones

Las migraciones se almacenan en `prisma/migrations/`:

```
prisma/
├── migrations/
│   ├── YYYYMMDDHHMMSS_init/
│   │   └── migration.sql
│   └── add_check_constraints.sql
├── schema.prisma
└── seed.ts
```

## 🔄 Comandos de Migración

### Crear Nueva Migración

```bash
# Desarrollo (aplica automáticamente)
npm run prisma:migrate dev --name nombre_migracion

# Producción (solo crea el archivo)
npm run prisma:migrate dev --create-only --name nombre_migracion
```

### Aplicar Migraciones

```bash
# Desarrollo
npm run prisma:migrate dev

# Producción
npm run prisma:migrate deploy
```

### Revertir Migración

```bash
# Revertir última migración
npm run prisma:migrate resolve --rolled-back nombre_migracion

# Marcar migración como aplicada
npm run prisma:migrate resolve --applied nombre_migracion
```

### Ver Estado de Migraciones

```bash
npm run prisma:migrate status
```

## 📝 Actualizar Schema

1. **Editar `schema.prisma`**:
   ```prisma
   model User {
     // Agregar campos, relaciones, índices, etc.
   }
   ```

2. **Crear migración**:
   ```bash
   npm run prisma:migrate dev --name agregar_campo
   ```

3. **Verificar cambios**:
   ```bash
   npm run prisma:generate
   ```

## 🗄️ Resetear Base de Datos

⚠️ **ADVERTENCIA**: Esto eliminará todos los datos

```bash
# Resetear base de datos
npm run prisma:migrate reset

# Resetear y ejecutar seed
npm run prisma:migrate reset --skip-seed
```

## 🔍 Verificar Schema

```bash
# Validar schema
npx prisma validate

# Formatear schema
npx prisma format

# Visualizar schema
npx prisma studio
```

## 📦 Base de Datos en Producción

### Aplicar Migraciones en Producción

```bash
# Conectar a producción
export DATABASE_URL="postgresql://user:password@host:5432/database"

# Aplicar migraciones
npm run prisma:migrate deploy
```

### Backup antes de Migrar

```bash
# Crear backup
pg_dump -U user -d sistema_facturacion > backup_$(date +%Y%m%d).sql

# Aplicar migración
npm run prisma:migrate deploy

# Si hay problemas, restaurar backup
psql -U user -d sistema_facturacion < backup_YYYYMMDD.sql
```

## 🐛 Solución de Problemas

### Error: Migración ya aplicada

```bash
# Marcar como aplicada
npm run prisma:migrate resolve --applied nombre_migracion
```

### Error: Migración fallida

```bash
# Revertir migración
npm run prisma:migrate resolve --rolled-back nombre_migracion

# Corregir schema y crear nueva migración
npm run prisma:migrate dev --name correccion
```

### Error: Schema desincronizado

```bash
# Resetear migraciones
npm run prisma:migrate reset

# O crear migración de sincronización
npm run prisma:migrate dev --name sincronizar
```

### Error: Base de datos no existe

```bash
# Crear base de datos
createdb -U user sistema_facturacion

# O desde PostgreSQL
psql -U postgres
CREATE DATABASE sistema_facturacion;
```

## 📚 Referencias

- [Prisma Migrations](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [Prisma Schema](https://www.prisma.io/docs/concepts/components/prisma-schema)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## 🔐 Seguridad

- ⚠️ **Nunca** commits migraciones con datos sensibles
- ⚠️ **Siempre** revisa las migraciones antes de aplicarlas
- ⚠️ **Haz backup** antes de migrar en producción
- ⚠️ **Prueba** las migraciones en desarrollo primero

## ✅ Checklist de Migración

- [ ] Schema actualizado y validado
- [ ] Migración creada
- [ ] Migración probada en desarrollo
- [ ] Backup creado (producción)
- [ ] Migración aplicada
- [ ] Constraints adicionales aplicados (opcional)
- [ ] Seed ejecutado (opcional)
- [ ] Prisma Client regenerado
- [ ] Aplicación probada
- [ ] Documentación actualizada

