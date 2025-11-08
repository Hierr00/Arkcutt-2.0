import { PrismaClient } from '@prisma/client';
import { PasswordService } from '../src/auth/password';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create demo company
  const company = await prisma.company.upsert({
    where: { taxId: 'B12345678' },
    update: {},
    create: {
      name: 'Arkcutt Demo Company',
      taxId: 'B12345678',
      email: 'demo@arkcutt.com',
      phone: '+34 900 123 456',
      address: 'Calle Demo 123, Barcelona',
      defaultTaxRate: 0.21,
      currency: 'EUR',
    },
  });

  console.log('✅ Company created:', company.name);

  // Create demo user
  const hashedPassword = await PasswordService.hash('Demo123!@#');

  const user = await prisma.user.upsert({
    where: { email: 'demo@arkcutt.com' },
    update: {},
    create: {
      email: 'demo@arkcutt.com',
      password: hashedPassword,
      name: 'Demo User',
      role: 'ADMIN',
      companyId: company.id,
      emailVerified: true,
      isActive: true,
    },
  });

  console.log('✅ User created:', user.email);

  // Create service templates
  const templates = [
    {
      name: 'Corte Láser',
      description: 'Servicio de corte láser para diversos materiales',
      category: 'laser_cutting',
      serviceType: 'laser_cutting',
      pricingModel: 'per_minute',
      basePrice: 0.80,
      unit: 'min',
      materials: ['acero', 'madera', 'acrílico', 'metacrilato'],
      specifications: {
        maxThickness: '10mm',
        precision: '±0.1mm',
        fileFormat: 'DXF',
      },
      isPublic: true,
      companyId: company.id,
    },
    {
      name: 'Impresión 3D',
      description: 'Impresión 3D en diversos materiales plásticos',
      category: '3d_printing',
      serviceType: '3d_printing',
      pricingModel: 'per_gram',
      basePrice: 0.50,
      unit: 'g',
      materials: ['PLA', 'ABS', 'PETG', 'TPU'],
      specifications: {
        layerHeight: '0.1-0.3mm',
        infill: '10-100%',
        fileFormat: 'STL',
      },
      isPublic: true,
      companyId: company.id,
    },
    {
      name: 'Fresado CNC',
      description: 'Mecanizado de precisión CNC',
      category: 'cnc_milling',
      serviceType: 'cnc_milling',
      pricingModel: 'per_hour',
      basePrice: 45,
      unit: 'h',
      materials: ['aluminio', 'acero', 'plásticos técnicos'],
      specifications: {
        tolerance: '±0.05mm',
        maxSize: '600x400x200mm',
        fileFormat: 'STEP',
      },
      isPublic: true,
      companyId: company.id,
    },
  ];

  for (const template of templates) {
    const created = await prisma.template.upsert({
      where: {
        id: template.name.toLowerCase().replace(/\s/g, '-'),
      },
      update: {},
      create: template as any,
    });
    console.log('✅ Template created:', created.name);
  }

  // Create sample providers
  const providers = [
    {
      name: 'Metales España S.L.',
      category: 'materiales',
      description: 'Proveedor de metales y aleaciones',
      email: 'ventas@metalesespana.com',
      phone: '+34 900 111 222',
      website: 'https://metalesespana.com',
      rating: 4.5,
      reviewCount: 120,
      priceRange: '€€',
      services: ['acero', 'aluminio', 'inoxidable'],
    },
    {
      name: 'Plásticos 3D Pro',
      category: 'materiales',
      description: 'Especialistas en filamentos para impresión 3D',
      email: 'info@plasticos3dpro.es',
      phone: '+34 900 333 444',
      website: 'https://plasticos3dpro.es',
      rating: 4.8,
      reviewCount: 85,
      priceRange: '€',
      services: ['PLA', 'ABS', 'PETG', 'TPU', 'Nylon'],
    },
    {
      name: 'CAD Design Studio',
      category: 'servicios',
      description: 'Diseño CAD profesional',
      email: 'contacto@caddesign.es',
      phone: '+34 900 555 666',
      website: 'https://caddesign.es',
      rating: 4.7,
      reviewCount: 95,
      priceRange: '€€€',
      services: ['diseño CAD', 'modelado 3D', 'ingeniería'],
    },
  ];

  for (const provider of providers) {
    const created = await prisma.provider.create({
      data: provider as any,
    });
    console.log('✅ Provider created:', created.name);
  }

  // Create sample budget
  const budget = await prisma.budget.create({
    data: {
      budgetNumber: 'PRE-202501-0001',
      name: 'Presupuesto Demo - Corte Láser',
      userId: user.id,
      companyId: company.id,
      clientName: 'Cliente Demo S.L.',
      clientEmail: 'cliente@demo.com',
      projectDescription: 'Corte láser de piezas decorativas en madera',
      projectType: 'laser_cutting',
      subtotal: 33.92,
      taxRate: 0.21,
      taxAmount: 7.13,
      total: 41.05,
      status: 'DRAFT',
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  console.log('✅ Budget created:', budget.budgetNumber);

  // Add items to budget
  const items = [
    {
      budgetId: budget.id,
      description: 'Servicio Corte Láser',
      quantity: 37.44,
      unitPrice: 0.66,
      unit: 'min',
      category: 'servicio',
      notes: 'Precio €/min de corte',
      subtotal: 24.71,
      position: 0,
    },
    {
      budgetId: budget.id,
      description: 'Tablero DM · 100x80cm',
      quantity: 1,
      unitPrice: 9.17,
      unit: 'unidad',
      category: 'material',
      notes: 'Grosor · 3mm',
      subtotal: 9.17,
      position: 1,
    },
  ];

  for (const item of items) {
    const created = await prisma.budgetItem.create({
      data: item,
    });
    console.log('✅ Budget item created:', created.description);
  }

  console.log('\n🎉 Seed completed successfully!');
  console.log('\n📝 Demo credentials:');
  console.log('   Email: demo@arkcutt.com');
  console.log('   Password: Demo123!@#');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
