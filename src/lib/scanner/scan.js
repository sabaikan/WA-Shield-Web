const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');
const ApkReader = require('adbkit-apkreader');

const DANGEROUS_PERMISSIONS = {
    'android.permission.READ_SMS': 50,
    'android.permission.RECEIVE_SMS': 50,
    'android.permission.SEND_SMS': 40,
    'android.permission.READ_CONTACTS': 35,
    'android.permission.CAMERA': 20,
    'android.permission.RECORD_AUDIO': 20,
    'android.permission.SYSTEM_ALERT_WINDOW': 15,
    'android.permission.REQUEST_INSTALL_PACKAGES': 15,
    'android.permission.BIND_ACCESSIBILITY_SERVICE': 50
};

const MAGIC_NUMBERS = {
    '25504446': 'pdf',
    '4d5a': 'exe',
    '504b0304': 'zip', // APK is also a ZIP
    '7f454c46': 'elf',
    'd0cf11e0': 'doc',
    '89504e47': 'png',
    'ffd8ffe0': 'jpg'
};

const YARA_RULES = {
    'Telegram Bot Token': /api\.telegram\.org\/bot\d+:[a-zA-Z0-9_-]+/g,
    'Ngrok Tunnel': /https?:\/\/[a-z0-9-]+\.ngrok-free\.app/g,
    'Ngrok Legacy': /https?:\/\/[a-z0-9-]+\.ngrok\.io/g,
    'WebSocket C2': /wss?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/g,
    'Metasploit Shellcode': /meterpreter|metasploit|reverse_tcp/gi
};

async function yaraScan(filePath) {
    let score = 0;
    try {
        const buffer = fs.readFileSync(filePath);
        const content = buffer.toString('utf-8');
        for (const [ruleName, regex] of Object.entries(YARA_RULES)) {
            if (regex.test(content)) {
                score += 60;
                console.log(`[YARA] Detected: ${ruleName}`);
            }
        }
    } catch (e) { }
    return score;
}

function checkObfuscationHeuristic(manifest, filePath) {
    let score = 0;
    try {
        const stats = fs.statSync(filePath);
        // Jika file APK sangat kecil (<200KB) tapi minta banyak Permissions bahaya = Sangat dicurigai dropper
        if (stats.size < 200000) {
            const perms = manifest.usesPermissions || [];
            const sensitivePerms = perms.map(p => typeof p === 'string' ? p : p.name).filter(p => DANGEROUS_PERMISSIONS[p]);
            if (sensitivePerms.length >= 2) {
                score += 50;
                console.log("[Heuristic] APK berukuran kecil dengan permission bahaya (Dropper detected)");
            }
        }
    } catch (e) { }
    return score;
}

async function checkMagicBytes(filePath, originalExtension) {
    try {
        const buffer = Buffer.alloc(4);
        const fd = fs.openSync(filePath, 'r');
        fs.readSync(fd, buffer, 0, 4, 0);
        fs.closeSync(fd);

        const hex = buffer.toString('hex').toLowerCase();

        let realType = 'unknown';
        for (let signature in MAGIC_NUMBERS) {
            if (hex.startsWith(signature)) {
                realType = MAGIC_NUMBERS[signature];
                break;
            }
        }

        if ((originalExtension === '.pdf' || originalExtension === '.doc') && realType === 'exe') return 'SPOOFING_EXE_AS_DOC';
        if (originalExtension === '.txt' && realType === 'exe') return 'SPOOFING_EXE_AS_TXT';
        if (originalExtension === '.jpg' && realType === 'exe') return 'SPOOFING_EXE_AS_JPG';
        if (originalExtension === '.pdf' && realType === 'zip') return 'SPOOFING_APK_AS_PDF';

        return 'OK';
    } catch (e) {
        return 'ERROR';
    }
}

async function deepScan(filePath, originalName) {
    let extractedPath = null;
    let targetFile = filePath;
    let totalScore = 0;

    try {
        const ext = path.extname(originalName).toLowerCase();

        const magicCheck = await checkMagicBytes(filePath, ext);
        if (magicCheck.startsWith('SPOOFING')) {
            return {
                status: 'success',
                riskLevel: 'BAHAYA',
                score: 100,
                riskPercentage: 100
            };
        }

        if (ext === '.zip' || ext === '.rar') {
            try {
                const zip = new AdmZip(filePath);
                const zipEntries = zip.getEntries();

                let apkEntry = null;
                for (const entry of zipEntries) {
                    if (entry.entryName.toLowerCase().endsWith('.apk')) {
                        apkEntry = entry;
                        break;
                    }
                }

                if (apkEntry) {
                    // Cek indikasi ZIP Bomb (uncompressed size > 200MB)
                    if (apkEntry.header.size > 200 * 1024 * 1024) {
                        return { status: 'error', reason: 'Indikasi ZIP Bomb (Uncompressed > 200MB)' };
                    }

                    const tempDir = path.dirname(filePath);
                    zip.extractEntryTo(apkEntry, tempDir, false, true);
                    targetFile = path.join(tempDir, apkEntry.name); // Using apkEntry.name for flat extraction
                    extractedPath = targetFile;
                } else {
                    const yaraZip = await yaraScan(filePath);
                    let riskZip = yaraZip >= 60 ? 'BAHAYA' : (yaraZip > 0 ? 'WARNING' : 'AMAN');
                    let riskPercentage = Math.min(Math.round((yaraZip / 100) * 100), 100);
                    return { status: 'success', riskLevel: riskZip, reason: 'ZIP Tanpa APK', score: yaraZip, riskPercentage };
                }
            } catch (e) {
                return { status: 'error', reason: 'ZIP Rusak' };
            }
        }

        const yaraScore = await yaraScan(targetFile);
        totalScore += yaraScore;

        // Jika bukan APK (misal PDF, DOC, TXT, EXE), analisis berhenti di fase YARA (tidak perlu cek Manifest)
        if (ext !== '.zip' && ext !== '.rar' && ext !== '.apk') {
            let riskDokumen = 'AMAN';
            if (totalScore >= 60) riskDokumen = 'BAHAYA';
            else if (totalScore > 0) riskDokumen = 'WARNING';

            let riskPercentage = Math.min(Math.round((totalScore / 100) * 100), 100);

            return {
                status: 'success',
                riskLevel: riskDokumen,
                score: totalScore,
                riskPercentage: riskPercentage,
                reason: 'Analisis YARA Dokumen',
                appName: '-',
                packageName: '-',
                version: '-'
            };
        }

        let manifest;
        try {
            const reader = await ApkReader.open(targetFile);
            manifest = await reader.readManifest();
        } catch (e) {
            console.error("[ApkReader Error] Gagal membaca manifest (kemungkinan obfuscated):", e.message);
            // Obfuscated manifest is often malicious
            totalScore += 40;

            let riskLevel = totalScore >= 60 ? 'BAHAYA' : (totalScore > 0 ? 'WARNING' : 'AMAN');
            let riskPercentage = Math.min(Math.round((totalScore / 100) * 100), 100);
            return {
                status: 'success',
                riskLevel: riskLevel,
                score: totalScore,
                riskPercentage: riskPercentage,
                reason: 'APK Rusak atau AXML Obfuscated'
            };
        }

        try {
            const packageName = manifest.package || "";
            if (packageName.toLowerCase().includes("metasploit") || packageName.toLowerCase().includes("spynote")) {
                totalScore += 100;
            }
        } catch (e) { }

        totalScore += checkObfuscationHeuristic(manifest, targetFile);

        const permissions = manifest.usesPermissions || [];

        permissions.forEach(p => {
            const permName = typeof p === 'string' ? p : p.name;
            if (DANGEROUS_PERMISSIONS[permName]) {
                const score = DANGEROUS_PERMISSIONS[permName];
                totalScore += score;
            }
        });

        let riskLevel = 'AMAN';
        if (totalScore >= 60) riskLevel = 'BAHAYA';
        else if (totalScore > 0) riskLevel = 'WARNING';

        let riskPercentage = Math.min(Math.round((totalScore / 100) * 100), 100);

        return {
            status: 'success',
            riskLevel: riskLevel,
            score: totalScore,
            riskPercentage: riskPercentage,
            appName: manifest.applicationLabel || 'Unknown',
            packageName: manifest.package || 'Unknown',
            version: manifest.versionName || '1.0'
        };

    } catch (error) {
        console.error("[DeepScan Error]", error);
        return { status: 'error', reason: 'Gagal scan' };
    } finally {
        if (extractedPath && fs.existsSync(extractedPath)) {
            try { fs.unlinkSync(extractedPath); } catch (e) { }
        }
    }
}

module.exports = { deepScan };