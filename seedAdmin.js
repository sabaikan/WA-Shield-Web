const { PrismaClient } = require('./src/generated/prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
    const adminCount = await prisma.user.count({ where: { role: 'SUPER_ADMIN' } });

    if (adminCount > 0) {
        console.log('Super admin already exists.');
        return;
    }

    const hashedPassword = await bcrypt.hash('admin123', 10);

    const superAdmin = await prisma.user.create({
        data: {
            email: 'admin@washield.com',
            password: hashedPassword,
            name: 'Super Admin',
            role: 'SUPER_ADMIN'
        }
    });
    console.log('Super admin created with email admin@washield.com and password admin123');
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
