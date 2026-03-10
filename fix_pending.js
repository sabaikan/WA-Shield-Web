const { PrismaClient } = require('./src/generated/prisma/client');
const prisma = new PrismaClient();

async function fix() {
    const result = await prisma.report.updateMany({
        where: { callerNumber: '6285211322123' },
        data: { callerNumber: '085211322123' }
    });
    console.log('Updated:', result.count);
    await prisma.$disconnect();
}

fix().catch(e => { console.error(e); process.exit(1); });
