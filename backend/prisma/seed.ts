import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  // 1. Crear Roles
  console.log('📝 Creando roles...');
  const roleAdmin = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: {
      name: 'admin',
      description: 'Administrador del sistema con acceso completo',
    },
  });

  const roleEmpleado = await prisma.role.upsert({
    where: { name: 'empleado' },
    update: {},
    create: {
      name: 'empleado',
      description: 'Empleado con permisos para crear y gestionar facturas',
    },
  });

  const roleContador = await prisma.role.upsert({
    where: { name: 'contador' },
    update: {},
    create: {
      name: 'contador',
      description: 'Contador con permisos para reportes y pagos',
    },
  });

  const roleCliente = await prisma.role.upsert({
    where: { name: 'cliente' },
    update: {},
    create: {
      name: 'cliente',
      description: 'Cliente con acceso limitado',
    },
  });

  console.log('✅ Roles creados');

  // 2. Crear Usuarios
  console.log('👥 Creando usuarios...');
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'Sistema',
      roleId: roleAdmin.id,
      isActive: true,
    },
  });

  const empleadoPassword = await bcrypt.hash('empleado123', 10);
  const empleado = await prisma.user.upsert({
    where: { email: 'empleado@example.com' },
    update: {},
    create: {
      email: 'empleado@example.com',
      password: empleadoPassword,
      firstName: 'Juan',
      lastName: 'Pérez',
      roleId: roleEmpleado.id,
      isActive: true,
    },
  });

  const contadorPassword = await bcrypt.hash('contador123', 10);
  const contador = await prisma.user.upsert({
    where: { email: 'contador@example.com' },
    update: {},
    create: {
      email: 'contador@example.com',
      password: contadorPassword,
      firstName: 'María',
      lastName: 'García',
      roleId: roleContador.id,
      isActive: true,
    },
  });

  console.log('✅ Usuarios creados');

  // 3. Crear Categorías
  console.log('📦 Creando categorías...');
  const categoriaElectronica = await prisma.category.upsert({
    where: { name: 'Electrónica' },
    update: {},
    create: {
      name: 'Electrónica',
      description: 'Productos electrónicos',
      isActive: true,
    },
  });

  const categoriaServicios = await prisma.category.upsert({
    where: { name: 'Servicios' },
    update: {},
    create: {
      name: 'Servicios',
      description: 'Servicios profesionales',
      isActive: true,
    },
  });

  const categoriaSoftware = await prisma.category.upsert({
    where: { name: 'Software' },
    update: {},
    create: {
      name: 'Software',
      description: 'Software y licencias',
      isActive: true,
    },
  });

  console.log('✅ Categorías creadas');

  // 4. Crear Productos
  console.log('🛍️  Creando productos...');
  const product1 = await prisma.product.create({
    data: {
      name: 'Laptop Dell XPS 15',
      description: 'Laptop Dell XPS 15 con procesador Intel i7',
      sku: 'LAP-DELL-XPS15',
      price: 85000.00,
      cost: 65000.00,
      stock: 10,
      categoryId: categoriaElectronica.id,
      taxRate: 0.18,
      unit: 'UNIT',
      isActive: true,
      createdById: admin.id,
    },
  });

  const product2 = await prisma.product.create({
    data: {
      name: 'Consultoría IT',
      description: 'Servicio de consultoría en tecnologías de la información',
      sku: 'SRV-CONSUL-IT',
      price: 5000.00,
      cost: 2000.00,
      stock: 0,
      categoryId: categoriaServicios.id,
      taxRate: 0.18,
      unit: 'HOUR',
      isActive: true,
      createdById: admin.id,
    },
  });

  const product3 = await prisma.product.create({
    data: {
      name: 'Licencia Microsoft Office',
      description: 'Licencia anual de Microsoft Office 365',
      sku: 'LIC-MS-OFF365',
      price: 12000.00,
      cost: 8000.00,
      stock: 50,
      categoryId: categoriaSoftware.id,
      taxRate: 0.18,
      unit: 'LICENSE',
      isActive: true,
      createdById: admin.id,
    },
  });

  console.log('✅ Productos creados');

  // 5. Crear Clientes
  console.log('👤 Creando clientes...');
  const client1 = await prisma.client.create({
    data: {
      name: 'Empresa ABC, S.A.',
      documentType: 'RNC',
      document: '123456789',
      country: 'DO',
      email: 'contacto@empresaabc.com',
      phone: '+1 809 555 0100',
      address: 'Av. Winston Churchill, Santo Domingo',
      city: 'Santo Domingo',
      state: 'Distrito Nacional',
      postalCode: '10101',
      isActive: true,
      createdById: admin.id,
    },
  });

  const client2 = await prisma.client.create({
    data: {
      name: 'John Doe',
      documentType: 'PASSPORT',
      document: 'P12345678',
      country: 'US',
      email: 'john.doe@example.com',
      phone: '+1 555 123 4567',
      address: '123 Main St, New York',
      city: 'New York',
      state: 'NY',
      postalCode: '10001',
      isActive: true,
      createdById: admin.id,
    },
  });

  const client3 = await prisma.client.create({
    data: {
      name: 'María González',
      documentType: 'CEDULA',
      document: '001-1234567-8',
      country: 'DO',
      email: 'maria.gonzalez@example.com',
      phone: '+1 809 555 0200',
      address: 'Calle El Conde, Santo Domingo',
      city: 'Santo Domingo',
      state: 'Distrito Nacional',
      postalCode: '10201',
      isActive: true,
      createdById: empleado.id,
    },
  });

  console.log('✅ Clientes creados');

  // 6. Crear Config NCF
  console.log('⚙️  Creando configuración NCF...');
  await prisma.configNCF.createMany({
    data: [
      {
        ncfType: 'A01',
        currentSequence: 1,
        initialSequence: 1,
        finalSequence: 99999999,
        validFrom: new Date(),
        isActive: true,
      },
      {
        ncfType: 'A02',
        currentSequence: 1,
        initialSequence: 1,
        finalSequence: 99999999,
        validFrom: new Date(),
        isActive: true,
      },
      {
        ncfType: 'B01',
        currentSequence: 1,
        initialSequence: 1,
        finalSequence: 99999999,
        validFrom: new Date(),
        isActive: true,
      },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Configuración NCF creada');

  // 7. Crear Factura RD
  console.log('🧾 Creando factura RD...');
  const invoiceRd = await prisma.invoiceRd.create({
    data: {
      clientId: client1.id,
      userId: admin.id,
      ncf: 'A01-00000001',
      ncfType: 'A01',
      issueDate: new Date(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 días
      subtotal: 85000.00,
      itbis: 15300.00,
      discount: 0,
      total: 100300.00,
      status: 'ISSUED',
      notes: 'Factura de prueba',
      terms: 'Pago a 30 días',
    },
  });

  // Crear items de la factura RD
  await prisma.invoiceItem.create({
    data: {
      invoiceRdId: invoiceRd.id,
      productId: product1.id,
      description: 'Laptop Dell XPS 15',
      quantity: 1,
      unitPrice: 85000.00,
      taxRate: 0.18,
      taxAmount: 15300.00,
      discount: 0,
      totalAmount: 100300.00,
    },
  });

  console.log('✅ Factura RD creada');

  // 8. Crear Factura Internacional
  console.log('🌍 Creando factura internacional...');
  const invoiceIntl = await prisma.invoiceIntl.create({
    data: {
      clientId: client2.id,
      userId: admin.id,
      invoiceNumber: 'INT-00000001',
      currency: 'USD',
      exchangeRate: 56.50,
      issueDate: new Date(),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 días
      subtotal: 5000.00,
      taxAmount: 0, // Sin impuestos para factura internacional
      discount: 0,
      total: 5000.00,
      status: 'ISSUED',
      notes: 'Factura internacional de prueba',
      terms: 'Payment within 30 days',
    },
  });

  // Crear items de la factura internacional
  await prisma.invoiceItem.create({
    data: {
      invoiceIntlId: invoiceIntl.id,
      productId: product2.id,
      description: 'Consultoría IT',
      quantity: 1,
      unitPrice: 5000.00,
      taxRate: 0,
      taxAmount: 0,
      discount: 0,
      totalAmount: 5000.00,
    },
  });

  console.log('✅ Factura internacional creada');

  // 9. Crear Pagos
  console.log('💳 Creando pagos...');
  await prisma.payment.create({
    data: {
      invoiceRdId: invoiceRd.id,
      clientId: client1.id,
      amount: 100300.00,
      paymentMethod: 'BANK_TRANSFER',
      paymentDate: new Date(),
      reference: 'TRF-123456',
      notes: 'Pago completo de la factura',
      createdById: admin.id,
    },
  });

  await prisma.payment.create({
    data: {
      invoiceIntlId: invoiceIntl.id,
      clientId: client2.id,
      amount: 2500.00,
      paymentMethod: 'CREDIT_CARD',
      paymentDate: new Date(),
      reference: 'CC-789012',
      notes: 'Pago parcial',
      createdById: admin.id,
    },
  });

  console.log('✅ Pagos creados');

  // 10. Crear Audit Logs
  console.log('📋 Creando logs de auditoría...');
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: 'CREATE',
      entity: 'User',
      entityId: admin.id,
      metadata: {
        email: admin.email,
        role: 'admin',
      },
      ipAddress: '127.0.0.1',
      userAgent: 'Mozilla/5.0',
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: 'CREATE',
      entity: 'Invoice',
      entityId: invoiceRd.id,
      metadata: {
        ncf: invoiceRd.ncf,
        total: invoiceRd.total,
      },
      ipAddress: '127.0.0.1',
      userAgent: 'Mozilla/5.0',
    },
  });

  console.log('✅ Logs de auditoría creados');

  console.log('\n✅ Seed completado exitosamente!');
  console.log('\n📊 Resumen:');
  console.log(`   - Roles: 4`);
  console.log(`   - Usuarios: 3`);
  console.log(`   - Categorías: 3`);
  console.log(`   - Productos: 3`);
  console.log(`   - Clientes: 3`);
  console.log(`   - Config NCF: 3`);
  console.log(`   - Facturas RD: 1`);
  console.log(`   - Facturas Internacionales: 1`);
  console.log(`   - Pagos: 2`);
  console.log(`   - Logs de auditoría: 2`);
  console.log('\n🔑 Credenciales de prueba:');
  console.log('   - Admin: admin@example.com / admin123');
  console.log('   - Empleado: empleado@example.com / empleado123');
  console.log('   - Contador: contador@example.com / contador123');
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
