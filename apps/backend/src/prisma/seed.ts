import { PrismaClient, Role } from '@hospital-insitez/database';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'admin@insitez.unellez.edu.ve';
  const password = 'admin-password-2026'; // CAMBIAR EN PRODUCCIÓN
  
  const hashedPassword = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash: hashedPassword,
      firstName: 'Administrador',
      lastName: 'Sistema',
      role: Role.ADMIN,
      isActive: true,
    },
  });

  console.log('✅ Usuario administrador creado/verificado:');
  console.log(`   Email: ${admin.email}`);
  console.log(`   Password: ${password}`);
  console.log(`   Role: ${admin.role}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
