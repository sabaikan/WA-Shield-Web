import { PrismaClient } from "./src/generated/prisma/client";

const prisma = new PrismaClient();

const data = [
    // 🏛️ Lembaga Pemerintah & Layanan Publik
    { entityName: "Ditjen Pajak (Kring Pajak)", phoneNumber: "1500200", category: "GOVERNMENT" },
    { entityName: "Kementerian Kesehatan (Halo Kemkes)", phoneNumber: "1500567", category: "GOVERNMENT" },
    { entityName: "BPOM (Badan Pengawas Obat dan Makanan)", phoneNumber: "1500533", category: "GOVERNMENT" },
    { entityName: "Ditjen Imigrasi", phoneNumber: "1500116", category: "GOVERNMENT" },
    { entityName: "Ditjen Dukcapil (Kependudukan/KTP)", phoneNumber: "1500537", category: "GOVERNMENT" },
    { entityName: "LAPOR! (Layanan Pengaduan Publik)", phoneNumber: "1708", category: "GOVERNMENT" },
    { entityName: "BMKG (Info Gempa & Cuaca)", phoneNumber: "196", category: "GOVERNMENT" },

    // 💸 Fintech, Kredit & Dompet Digital Tambahan
    { entityName: "LinkAja", phoneNumber: "1500150", category: "FINANCE" },
    { entityName: "Flip", phoneNumber: "021-30002829", category: "FINANCE" },
    { entityName: "Akulaku", phoneNumber: "1500920", category: "FINANCE" },
    { entityName: "KoinWorks", phoneNumber: "021-50858800", category: "FINANCE" },
    { entityName: "Indodax (Kripto)", phoneNumber: "021-50959800", category: "FINANCE" },

    // 🛒 E-Commerce, Retail & Kecantikan
    { entityName: "Blibli", phoneNumber: "0804-1-871-871", category: "E-COMMERCE" },
    { entityName: "Zalora", phoneNumber: "021-29490100", category: "E-COMMERCE" },
    { entityName: "Sociolla (Beauty & Skincare)", phoneNumber: "021-31102828", category: "E-COMMERCE" },
    { entityName: "Bhinneka", phoneNumber: "021-29292828", category: "E-COMMERCE" },
    { entityName: "Indomaret (Call Center)", phoneNumber: "1500280", category: "RETAIL" },
    { entityName: "Alfamart (Alfacare)", phoneNumber: "1500959", category: "RETAIL" },

    // 🍔 Layanan Pesan Antar Makanan (Fast Food)
    { entityName: "McDonald's (McDelivery)", phoneNumber: "14045", category: "FOOD" },
    { entityName: "KFC Delivery", phoneNumber: "14022", category: "FOOD" },
    { entityName: "Pizza Hut Delivery (PHD)", phoneNumber: "1500600", category: "FOOD" },
    { entityName: "Domino's Pizza", phoneNumber: "1500366", category: "FOOD" },
    { entityName: "HokBen", phoneNumber: "1500505", category: "FOOD" },

    // ✈️ Transportasi Darat & Udara Tambahan
    { entityName: "Citilink", phoneNumber: "0804-1-080808", category: "TRANSPORTATION" },
    { entityName: "Lion Air Group (Lion, Batik, Wings)", phoneNumber: "021-63798000", category: "TRANSPORTATION" },
    { entityName: "Pelni (Kapal Laut)", phoneNumber: "162", category: "TRANSPORTATION" },
    { entityName: "Pelni (Kapal Laut)", phoneNumber: "021-162", category: "TRANSPORTATION" },
    { entityName: "Bluebird (Taksi)", phoneNumber: "021-79171234", category: "TRANSPORTATION" },
    { entityName: "TransJakarta", phoneNumber: "1500102", category: "TRANSPORTATION" },

    // 🏥 Asuransi & Layanan Kesehatan Digital
    { entityName: "Halodoc", phoneNumber: "021-50959900", category: "HEALTH" },
    { entityName: "Prudential", phoneNumber: "1500085", category: "INSURANCE" },
    { entityName: "Allianz", phoneNumber: "1500136", category: "INSURANCE" },
    { entityName: "AXA Mandiri", phoneNumber: "1500803", category: "INSURANCE" },
    { entityName: "Manulife", phoneNumber: "021-25557777", category: "INSURANCE" },

    // 📺 Layanan Hiburan & TV Berlangganan
    { entityName: "CGV Cinemas", phoneNumber: "021-29200100", category: "ENTERTAINMENT" },
    { entityName: "Cinema XXI", phoneNumber: "1500212", category: "ENTERTAINMENT" },
    { entityName: "MNC Vision", phoneNumber: "021-21500900", category: "ENTERTAINMENT" },
    { entityName: "Transvision", phoneNumber: "1500060", category: "ENTERTAINMENT" },

    // 📞 Penyedia Layanan Telekomunikasi (Provider)
    { entityName: "Telkomsel", phoneNumber: "188", category: "TELECOM" },
    { entityName: "Indosat Ooredoo Hutchison", phoneNumber: "185", category: "TELECOM" },
    { entityName: "XL Axiata", phoneNumber: "817", category: "TELECOM" },
    { entityName: "Axis", phoneNumber: "838", category: "TELECOM" },
    { entityName: "Smartfren", phoneNumber: "888", category: "TELECOM" },
    { entityName: "Tri (3)", phoneNumber: "132", category: "TELECOM" },

    // 🌐 Internet Service Provider (ISP) & TV Kabel
    { entityName: "IndiHome (Telkom)", phoneNumber: "147", category: "ISP" },
    { entityName: "Biznet", phoneNumber: "1500933", category: "ISP" },
    { entityName: "First Media", phoneNumber: "1500595", category: "ISP" },
    { entityName: "MyRepublic", phoneNumber: "1500818", category: "ISP" },
    { entityName: "MNC Play", phoneNumber: "1500121", category: "ISP" },

    // 🏛️ Layanan Darurat, Pemerintah & Publik (Wajib Whitelist)
    { entityName: "Polisi", phoneNumber: "110", category: "EMERGENCY" },
    { entityName: "Ambulans darurat", phoneNumber: "118", category: "EMERGENCY" },
    { entityName: "Ambulans darurat", phoneNumber: "119", category: "EMERGENCY" },
    { entityName: "Pemadam Kebakaran", phoneNumber: "113", category: "EMERGENCY" },
    { entityName: "Badan Nasional Pencarian dan Pertolongan (BASARNAS)", phoneNumber: "115", category: "EMERGENCY" },
    { entityName: "PLN (Gangguan/Info Listrik)", phoneNumber: "123", category: "GOVERNMENT" },
    { entityName: "BPJS Kesehatan", phoneNumber: "165", category: "GOVERNMENT" },
    { entityName: "BPJS Ketenagakerjaan", phoneNumber: "175", category: "GOVERNMENT" },
    { entityName: "Otoritas Jasa Keuangan (OJK)", phoneNumber: "157", category: "GOVERNMENT" },
    { entityName: "Otoritas Jasa Keuangan (OJK) WhatsApp", phoneNumber: "081-157-157-157", category: "GOVERNMENT" },
    { entityName: "Kementerian Kominfo (Aduan Konten/Penipuan)", phoneNumber: "159", category: "GOVERNMENT" },

    // 📦 Ekspedisi & Logistik
    { entityName: "JNE", phoneNumber: "021-29278888", category: "LOGISTICS" },
    { entityName: "J&T Express", phoneNumber: "021-80661888", category: "LOGISTICS" },
    { entityName: "SiCepat Ekspres", phoneNumber: "021-50200050", category: "LOGISTICS" },
    { entityName: "Pos Indonesia", phoneNumber: "1500161", category: "LOGISTICS" },
    { entityName: "Ninja Xpress", phoneNumber: "021-29264120", category: "LOGISTICS" },
    { entityName: "Anteraja", phoneNumber: "021-50663333", category: "LOGISTICS" },

    // ✈️ Transportasi & Travel Online (OTA)
    { entityName: "KAI (Kereta Api Indonesia)", phoneNumber: "121", category: "TRANSPORTATION" },
    { entityName: "KAI (Kereta Api Indonesia)", phoneNumber: "021-121", category: "TRANSPORTATION" },
    { entityName: "Garuda Indonesia", phoneNumber: "0804-1-807-807", category: "TRANSPORTATION" },
    { entityName: "Garuda Indonesia", phoneNumber: "021-23519999", category: "TRANSPORTATION" },
    { entityName: "Traveloka", phoneNumber: "0804-1500-308", category: "TRAVEL" },
    { entityName: "Tiket.com", phoneNumber: "0804-1500-878", category: "TRAVEL" },
    { entityName: "Tiket.com WhatsApp", phoneNumber: "0858-11500-888", category: "TRAVEL" },
    { entityName: "Agoda (Indonesia)", phoneNumber: "021-2505350", category: "TRAVEL" },

    // 🏦 Tambahan Bank & Lembaga Keuangan
    { entityName: "Bank Danamon", phoneNumber: "1500090", category: "BANK" },
    { entityName: "Bank Permata", phoneNumber: "1500111", category: "BANK" },
    { entityName: "Bank Mega", phoneNumber: "08041500010", category: "BANK" },
    { entityName: "Bank Panin", phoneNumber: "1500678", category: "BANK" },
    { entityName: "Home Credit Indonesia", phoneNumber: "021-29539600", category: "FINANCE" },
    { entityName: "Kredivo", phoneNumber: "0804-1-562600", category: "FINANCE" },

    // 🏦 Bank Nasional
    { entityName: "Bank BCA (Halo BCA)", phoneNumber: "1500888", category: "BANK" },
    { entityName: "Bank BCA WhatsApp", phoneNumber: "0811-1500-998", category: "BANK" },
    { entityName: "Bank Mandiri (Mandiri Call)", phoneNumber: "14000", category: "BANK" },
    { entityName: "Bank BNI (BNI Call)", phoneNumber: "1500046", category: "BANK" },
    { entityName: "Bank BNI WhatsApp", phoneNumber: "0811-588-1946", category: "BANK" },
    { entityName: "Bank BRI (Contact BRI)", phoneNumber: "1500017", category: "BANK" },
    { entityName: "Bank BRI WhatsApp", phoneNumber: "0812-1214-017", category: "BANK" },
    { entityName: "Bank Syariah Indonesia / BSI (BSI Call)", phoneNumber: "14040", category: "BANK" },
    { entityName: "Bank CIMB Niaga", phoneNumber: "14041", category: "BANK" },
    { entityName: "Bank BTN", phoneNumber: "1500286", category: "BANK" },

    // 🛒 E-Commerce
    { entityName: "Shopee", phoneNumber: "021-39500300", category: "E-COMMERCE" },
    { entityName: "Shopee", phoneNumber: "1500702", category: "E-COMMERCE" },
    { entityName: "Lazada", phoneNumber: "021-80600929", category: "E-COMMERCE" },

    // 🚕 Ride-Hailing & Dompet Digital
    { entityName: "Gojek (Pelanggan)", phoneNumber: "021-50849000", category: "RIDE-HAILING" },
    { entityName: "Gojek (Mitra/Driver)", phoneNumber: "021-50233200", category: "RIDE-HAILING" },
    { entityName: "GoPay (Khusus pengaduan GoPay)", phoneNumber: "1500304", category: "FINANCE" },
    { entityName: "Grab (Jabodetabek)", phoneNumber: "021-80648777", category: "RIDE-HAILING" },
    { entityName: "Grab (Luar Jabodetabek)", phoneNumber: "021-80648799", category: "RIDE-HAILING" },
    { entityName: "OVO", phoneNumber: "1500696", category: "FINANCE" },
    { entityName: "DANA", phoneNumber: "1500445", category: "FINANCE" },
    { entityName: "DANA WhatsApp", phoneNumber: "0819-1150-0445", category: "FINANCE" },
];

async function main() {
    console.log("Starting seed of official numbers...");

    for (const item of data) {
        try {
            await prisma.officialNumber.upsert({
                where: { phoneNumber: item.phoneNumber },
                update: {
                    entityName: item.entityName,
                    category: item.category,
                    verified: true
                },
                create: {
                    entityName: item.entityName,
                    phoneNumber: item.phoneNumber,
                    category: item.category,
                    verified: true
                }
            });
            console.log(`Synced: ${item.entityName} (${item.phoneNumber})`);
        } catch (e) {
            console.error(`Error syncing ${item.phoneNumber}:`, e);
        }
    }

    console.log("Seeding completed successfully.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
