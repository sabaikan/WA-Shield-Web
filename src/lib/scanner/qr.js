const Jimp = require('jimp');
const jsQR = require('jsqr');
const { analyzeLink } = require('./link');
const { cekLink } = require('./virustotal');

async function scanQR(bufferFile, fileName) {
    try {
        console.log(`[QR Scan] Mulai memindai file: ${fileName}`);

        // Membaca gambar dari buffer menggunakan Jimp
        const image = await Jimp.read(bufferFile);

        // Mengonversi dimensi dan datanya agar sesuai dengan jsqr (Uint8ClampedArray)
        const width = image.bitmap.width;
        const height = image.bitmap.height;
        const imageData = new Uint8ClampedArray(image.bitmap.data);

        // Dekode QR Code
        const code = jsQR(imageData, width, height);

        if (!code) {
            return {
                status: 'error',
                reason: 'Tidak ada pola QR Code yang terdeteksi pada gambar ini.'
            };
        }

        const decodedText = code.data;
        console.log(`[QR Scan] Teks Terurai: ${decodedText}`);

        let riskLevel = 'AMAN';
        let riskPercentage = 0;
        let scanResult = null;

        // Cek apakah hasil bacaan berupa URL, jika ya -> langsung Lempar ke Link/URL Scanner
        if (decodedText.startsWith('http://') || decodedText.startsWith('https://')) {
            console.log(`[QR Scan] Tautan terdeteksi, memulai Analisis Heuristik dan VirusTotal...`);

            const staticAnalysis = await analyzeLink(decodedText);
            const vtResult = await cekLink(decodedText);

            scanResult = { staticAnalysis, virustotal: vtResult };

            // Coba ambil risk level dari heurisitic statis (Prioritaskan analisis lokal yang sensitif phishing)
            if (staticAnalysis.status === 'BAHAYA') {
                riskLevel = 'BAHAYA';
                riskPercentage = Math.max(staticAnalysis.riskPercentage, 80);
            } else if (vtResult && vtResult.found && (vtResult.data.malicious > 0 || vtResult.data.suspicious > 0)) {
                riskLevel = 'BAHAYA';
                riskPercentage = 100;
            } else if (staticAnalysis.status === 'WARNING') {
                riskLevel = 'WARNING';
                riskPercentage = staticAnalysis.riskPercentage;
            }
        } else {
            scanResult = { type: 'text', content: decodedText };
        }

        return {
            status: 'success',
            riskLevel,
            riskPercentage,
            decodedText,
            isUrl: decodedText.startsWith('http://') || decodedText.startsWith('https://'),
            intelligence: scanResult
        };

    } catch (error) {
        console.error("[QR Scan Error]", error);
        return { status: 'error', reason: 'Gambar tidak dapat diproses atau format tidak didukung.' };
    }
}

module.exports = { scanQR };
