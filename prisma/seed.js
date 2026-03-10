const { PrismaClient } = require('../src/generated/prisma');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
    console.log('Start seeding...');

    // Cek apakah admin sudah ada
    const existingAdmin = await prisma.user.findFirst({
        where: { role: 'SUPER_ADMIN' }
    });

    if (!existingAdmin) {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        const admin = await prisma.user.create({
            data: {
                name: 'Super Admin',
                email: 'admin@washield.id',
                password: hashedPassword,
                role: 'SUPER_ADMIN'
            }
        });
        console.log(`Created Super Admin: ${admin.email} (Password: admin123)`);
    } else {
        console.log(`Super Admin already exists: ${existingAdmin.email}`);
    }

    // Create some dummy incoming reports if none exist
    const count = await prisma.report.count();
    if (count === 0) {
        await prisma.report.createMany({
            data: [
                {
                    callerNumber: '081234567890',
                    description: 'Mengaku dari Bank ABC meminta OTP',
                    category: 'PENIPUAN',
                    status: 'PENDING'
                },
                {
                    callerNumber: '089876543210',
                    description: 'Menawarkan pinjol ilegal via WA',
                    category: 'SPAM',
                    status: 'PENDING'
                },
                {
                    callerNumber: '62899999999',
                    description: 'Ngirim file APK undangan digital berbahaya',
                    category: 'PENIPUAN',
                    status: 'APPROVED'
                }
            ]
        });
        console.log('Created dummy reports');
    }

    // Create dummy official numbers if none exist
    const whiteCount = await prisma.officialNumber.count();
    if (whiteCount === 0) {
        await prisma.officialNumber.createMany({
            data: [
                {
                    entityName: 'HaloBCA',
                    phoneNumber: '1500888',
                    category: 'BANK'
                },
                {
                    entityName: 'Polri Contact Center',
                    phoneNumber: '110',
                    category: 'GOVERNMENT'
                },
                {
                    entityName: 'Tokopedia Care',
                    phoneNumber: '+628111000555',
                    category: 'E-COMMERCE'
                }
            ]
        });
        console.log('Created dummy official numbers');
    }

    console.log('Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
