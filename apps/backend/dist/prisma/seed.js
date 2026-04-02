"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("@hospital-insitez/database");
const bcrypt = require("bcrypt");
const prisma = new database_1.PrismaClient();
async function main() {
    const adminEmail = 'admin@insitez.unellez.edu.ve';
    const password = 'admin-password-2026';
    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = await prisma.user.upsert({
        where: { email: adminEmail },
        update: {},
        create: {
            email: adminEmail,
            passwordHash: hashedPassword,
            firstName: 'Administrador',
            lastName: 'Sistema',
            role: database_1.Role.ADMIN,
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
//# sourceMappingURL=seed.js.map