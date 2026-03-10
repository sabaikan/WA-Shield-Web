import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import AdmZip from 'adm-zip';
// @ts-ignore
import ApkReader from 'adbkit-apkreader';

// ==================== DANGEROUS PERMISSIONS (APK) ====================
const DANGEROUS_PERMISSIONS: Record<string, number> = {
    'android.permission.READ_SMS': 50,
    'android.permission.RECEIVE_SMS': 50,
    'android.permission.SEND_SMS': 40,
    'android.permission.READ_CONTACTS': 35,
    'android.permission.CAMERA': 20,
    'android.permission.RECORD_AUDIO': 20,
    'android.permission.SYSTEM_ALERT_WINDOW': 15,
    'android.permission.REQUEST_INSTALL_PACKAGES': 15,
    'android.permission.BIND_ACCESSIBILITY_SERVICE': 50,
    'android.permission.READ_CALL_LOG': 35,
    'android.permission.PROCESS_OUTGOING_CALLS': 30,
    'android.permission.ACCESS_FINE_LOCATION': 25,
    'android.permission.WRITE_EXTERNAL_STORAGE': 15,
    'android.permission.QUERY_ALL_PACKAGES': 15,
    'android.permission.USE_FULL_SCREEN_INTENT': 10,
    'android.permission.PACKAGE_USAGE_STATS': 20,
};

// ==================== MAGIC NUMBERS ====================
const MAGIC_NUMBERS: Record<string, string> = {
    '25504446': 'pdf',
    '4d5a': 'exe',
    '504b0304': 'zip', // APK is also a ZIP
    '7f454c46': 'elf',
    'd0cf11e0': 'doc',
    '89504e47': 'png',
    'ffd8ffe0': 'jpg',
    'ffd8ffe1': 'jpg',
    'ffd8ffdb': 'jpg',
    '52617221': 'rar'
};

const DANGEROUS_EXTENSIONS = [
    '.exe', '.bat', '.cmd', '.vbs', '.vbe', '.jse', '.wsf', '.wsh', '.ps1',
    '.pif', '.com', '.msi', '.dll', '.lnk', '.hta', '.cpl', '.inf', '.reg', '.sct'
];

// ==================== YARA RULES ====================
const YARA_RULES: Record<string, RegExp> = {
    'Telegram Bot Token': /api\.telegram\.org\/bot\d+:[a-zA-Z0-9_-]+/g,
    'Ngrok Tunnel': /https?:\/\/[a-z0-9-]+\.ngrok-free\.app/g,
    'Ngrok Legacy': /https?:\/\/[a-z0-9-]+\.ngrok\.io/g,
    'WebSocket C2': /wss?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/g,
    'Metasploit Shellcode': /meterpreter|metasploit|reverse_tcp/gi,
    'Crypto Wallet Path': /\\(?:Ethereum|Exodus|Electrum|Atomic|Metamask)\\/gi,
    'Password/Keylog Keyword': /(?:keylog|password_stealer|credential_harvest|grab_passwords)/gi,
};

// ==================== PDF MALICIOUS TAGS ====================
const PDF_DANGEROUS_TAGS: Record<string, number> = {
    '/JS': 40,
    '/JavaScript': 50,
    '/OpenAction': 30,
    '/AA': 25,
    '/Launch': 45,
    '/EmbeddedFile': 30,
    '/RichMedia': 20,
    '/ObjStm': 15,
    '/XFA': 25,
    '/URI': 5,
    '/SubmitForm': 35,
    '/ImportData': 30,
};

// ==================== KNOWN MALWARE PACKAGE NAMES ====================
const MALWARE_PACKAGE_NAMES = [
    'metasploit', 'spynote', 'ahmyth', 'dendroid', 'cerberus',
    'anubis', 'hydra', 'teabot', 'sharkbot', 'sova', 'brata',
    'flubot', 'medusa', 'xenomorph', 'godfather', 'hookbot',
    'ermac', 'octo', 'vultur', 'nexus'
];

function computeSHA256(filePath: string): string | null {
    try {
        const fileBuffer = fs.readFileSync(filePath);
        const hashSum = crypto.createHash('sha256');
        hashSum.update(fileBuffer);
        return hashSum.digest('hex');
    } catch (e) {
        return null;
    }
}

// ==================== YARA SCAN ====================
const MAX_YARA_READ_BYTES = 50 * 1024 * 1024; // 50MB

async function yaraScan(filePath: string) {
    let score = 0;
    const detections: string[] = [];
    try {
        const stats = fs.statSync(filePath);
        const readSize = Math.min(stats.size, MAX_YARA_READ_BYTES);
        const fd = fs.openSync(filePath, 'r');
        const buffer = Buffer.alloc(readSize);
        fs.readSync(fd, buffer, 0, readSize, 0);
        fs.closeSync(fd);
        const content = buffer.toString('utf-8');

        for (const [ruleName, regex] of Object.entries(YARA_RULES)) {
            regex.lastIndex = 0;
            if (regex.test(content)) {
                score += 60;
                detections.push(ruleName);
                console.log(`[YARA] Detected: ${ruleName}`);
            }
        }
    } catch (e) { }
    return { score, detections };
}

// ==================== PDF SCAN ====================
function scanPdfContent(filePath: string) {
    let score = 0;
    const detections: string[] = [];
    try {
        const buffer = fs.readFileSync(filePath);
        const content = buffer.toString('latin1');

        for (const [tag, tagScore] of Object.entries(PDF_DANGEROUS_TAGS)) {
            const regex = new RegExp(tag.replace('/', '\\/'), 'gi');
            const matches = content.match(regex);
            if (matches && matches.length > 0) {
                const multiplier = Math.min(matches.length, 3);
                score += tagScore * multiplier;
                detections.push(`${tag} (x${matches.length})`);
            }
        }

        const hexStreams = content.match(/stream[\s\S]{0,20}(?:[0-9a-fA-F]{2}\s){20,}/g);
        if (hexStreams) {
            score += 30;
            detections.push('Obfuscated hex stream');
        }

    } catch (e: any) { }
    return { score, detections };
}

// ==================== DOUBLE EXTENSION CHECK (ZIP Entries) ====================
function checkDoubleExtension(entryName: string) {
    const basename = path.basename(entryName);
    const parts = basename.split('.');

    if (parts.length >= 3) {
        const lastExt = '.' + parts[parts.length - 1].toLowerCase();
        const secondLastExt = '.' + parts[parts.length - 2].toLowerCase();

        if (DANGEROUS_EXTENSIONS.includes(lastExt)) {
            const safeDecoys = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png', '.txt', '.xls', '.xlsx', '.mp4', '.mp3'];
            if (safeDecoys.includes(secondLastExt)) {
                return { isSpoofed: true, realExt: lastExt, decoyExt: secondLastExt };
            }
        }

        if (lastExt === '.apk' && ['.pdf', '.doc', '.jpg', '.png', '.txt'].includes(secondLastExt)) {
            return { isSpoofed: true, realExt: '.apk', decoyExt: secondLastExt };
        }
    }

    return { isSpoofed: false };
}

// ==================== ZIP ENTRY SCAN (Anti Zip-Slip) ====================
function sanitizeZipEntryName(entryName: string): string {
    let safe = entryName.replace(/\\/g, '/');
    safe = safe.replace(/^\/+/, '');
    const parts = safe.split('/').filter(p => p !== '..' && p !== '.');
    return parts.join('/');
}

function isZipSlipAttempt(entryName: string): boolean {
    const normalized = entryName.replace(/\\/g, '/');
    return normalized.includes('../') ||
        normalized.includes('..\\') ||
        normalized.startsWith('/') ||
        /^[a-zA-Z]:/.test(normalized);
}

function scanZipEntries(zipEntries: AdmZip.IZipEntry[]) {
    let score = 0;
    const detections: string[] = [];

    for (const entry of zipEntries) {
        const entryName = entry.entryName;
        const ext = path.extname(entryName).toLowerCase();

        if (isZipSlipAttempt(entryName)) {
            score += 90;
            detections.push(`Zip Slip Attack terdeteksi: "${entryName}" (Path Traversal)`);
        }

        const doubleExtCheck = checkDoubleExtension(entryName);
        if (doubleExtCheck.isSpoofed) {
            score += 80;
            detections.push(`Double Extension Spoofing: "${entryName}" (real: ${doubleExtCheck.realExt})`);
        }

        if (DANGEROUS_EXTENSIONS.includes(ext) && ext !== '.js') {
            score += 50;
            detections.push(`Dangerous file in ZIP: "${entryName}" (${ext})`);
        }

        const basename = path.basename(entryName);
        if (basename.startsWith('.') && DANGEROUS_EXTENSIONS.includes(ext)) {
            score += 30;
            detections.push(`Hidden executable: "${entryName}"`);
        }
    }

    return { score, detections };
}

// ==================== OFFICE MACRO DETECTION ====================
const OFFICE_EXTENSIONS = ['.docx', '.xlsx', '.pptx', '.docm', '.xlsm', '.pptm'];
const OFFICE_DANGEROUS_FILES: Record<string, { score: number, label: string }> = {
    'vbaproject.bin': { score: 70, label: 'VBA Macro (vbaProject.bin)' },
    'vbadata.xml': { score: 40, label: 'VBA Data XML' },
    'activex': { score: 50, label: 'ActiveX Control' },
    'oleobject': { score: 45, label: 'OLE Embedded Object' },
    'editdata.mso': { score: 35, label: 'MSO Edit Data (macro container)' },
    '.bin': { score: 15, label: 'Binary file inside Office document' },
};

function scanOfficeMacro(filePath: string, ext: string) {
    let score = 0;
    const detections: string[] = [];

    if (!OFFICE_EXTENSIONS.includes(ext)) {
        return { score, detections };
    }

    try {
        const zip = new AdmZip(filePath);
        const entries = zip.getEntries();

        for (const entry of entries) {
            const entryLower = entry.entryName.toLowerCase();

            for (const [pattern, info] of Object.entries(OFFICE_DANGEROUS_FILES)) {
                if (entryLower.includes(pattern)) {
                    score += info.score;
                    detections.push(`Office Macro: ${info.label} ditemukan di "${entry.entryName}"`);
                }
            }

            if (entryLower.endsWith('.rels') || entryLower.endsWith('.xml')) {
                try {
                    const content = entry.getData().toString('utf-8');
                    if (/Target\s*=\s*"https?:\/\//i.test(content) && /TargetMode\s*=\s*"External"/i.test(content)) {
                        score += 60;
                        detections.push(`Office External Template Injection: link download eksternal ditemukan di "${entry.entryName}"`);
                    }
                } catch (e) { }
            }
        }

        if (['.docm', '.xlsm', '.pptm'].includes(ext)) {
            score += 30;
            detections.push(`Format file macro-enabled (${ext})`);
        }

    } catch (e: any) { }

    return { score, detections };
}

function safeExtractEntry(zip: AdmZip, entry: AdmZip.IZipEntry, targetDir: string): string | null {
    const entryName = sanitizeZipEntryName(entry.entryName);
    const resolvedPath = path.resolve(targetDir, path.basename(entryName));
    const resolvedDir = path.resolve(targetDir);

    if (!resolvedPath.startsWith(resolvedDir)) {
        return null; // Block Zip Slip
    }

    zip.extractEntryTo(entry, targetDir, false, true);
    return resolvedPath;
}

// ==================== APK HEURISTICS (Enhanced) ====================
function checkObfuscationHeuristic(manifest: any, filePath: string) {
    let score = 0;
    const detections: string[] = [];

    try {
        const stats = fs.statSync(filePath);

        if (stats.size < 200000) {
            const perms = manifest.usesPermissions || [];
            const sensitivePerms = perms.map((p: any) => typeof p === 'string' ? p : p.name).filter((p: string) => DANGEROUS_PERMISSIONS[p]);
            if (sensitivePerms.length >= 2) {
                score += 50;
                detections.push('APK sangat kecil dengan permission bahaya (Dropper)');
            }
        }

        if (stats.size > 100 * 1024 * 1024) {
            score += 15;
            detections.push('APK sangat besar (>100MB), kemungkinan menyembunyikan payload');
        }
    } catch (e) { }

    return { score, detections };
}

function checkDeviceAdmin(manifest: any) {
    let score = 0;
    const detections: string[] = [];

    try {
        const receivers = manifest.application?.receivers || manifest.receivers || [];
        for (const receiver of receivers) {
            const intentFilters = receiver?.intentFilters || [];
            for (const filter of intentFilters) {
                const actions = filter?.actions || [];
                for (const action of actions) {
                    const actionName = typeof action === 'string' ? action : action?.name || '';
                    if (actionName.includes('DEVICE_ADMIN_ENABLED') || actionName.includes('device_admin')) {
                        score += 70;
                        detections.push('APK meminta Device Admin (sulit dihapus, indikasi Ransomware)');
                    }
                }
            }
        }
    } catch (e) { }

    return { score, detections };
}

function checkHiddenApp(manifest: any) {
    let score = 0;
    const detections: string[] = [];

    try {
        let hasLauncher = false;
        const activities = manifest.application?.activities || manifest.activities || [];
        for (const activity of activities) {
            const intentFilters = activity?.intentFilters || [];
            for (const filter of intentFilters) {
                const categories = filter?.categories || [];
                for (const cat of categories) {
                    const catName = typeof cat === 'string' ? cat : cat?.name || '';
                    if (catName.includes('LAUNCHER')) {
                        hasLauncher = true;
                    }
                }
            }
        }

        if (!hasLauncher && activities.length > 0) {
            score += 50;
            detections.push('APK tanpa ikon launcher (aplikasi tersembunyi/gaib)');
        }
    } catch (e) { }

    return { score, detections };
}

// ==================== MAGIC BYTES CHECK ====================
async function checkMagicBytes(filePath: string, originalExtension: string): Promise<string> {
    try {
        const buffer = Buffer.alloc(8);
        const fd = fs.openSync(filePath, 'r');
        fs.readSync(fd, buffer, 0, 8, 0);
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
        if (originalExtension === '.png' && realType === 'exe') return 'SPOOFING_EXE_AS_PNG';
        if (originalExtension === '.pdf' && realType === 'zip') return 'SPOOFING_APK_AS_PDF';
        if (originalExtension === '.pdf' && realType === 'rar') return 'SPOOFING_RAR_AS_PDF';
        if (originalExtension === '.jpg' && realType === 'zip') return 'SPOOFING_ZIP_AS_JPG';
        if (originalExtension === '.png' && realType === 'zip') return 'SPOOFING_ZIP_AS_PNG';
        if (originalExtension === '.mp3' && realType === 'exe') return 'SPOOFING_EXE_AS_MP3';

        return 'OK';
    } catch (e) {
        return 'ERROR';
    }
}

// ==================== DEEP SCAN (Main Function) ====================
export async function deepScan(filePath: string, originalName: string) {
    let extractedPath: string | null = null;
    let targetFile = filePath;
    let totalScore = 0;
    let allDetections: string[] = [];
    let permissionList: string[] = [];

    try {
        const ext = path.extname(originalName).toLowerCase();
        const fileHash = computeSHA256(filePath);

        // --- Phase 1: Magic Bytes Check Check ---
        const magicCheck = await checkMagicBytes(filePath, ext);
        if (magicCheck.startsWith('SPOOFING')) {
            return {
                status: 'success',
                riskLevel: 'BAHAYA',
                score: 100,
                riskPercentage: 100,
                reason: `Ekstensi file dipalsukan (${magicCheck})`,
                sha256: fileHash,
                detections: [magicCheck]
            };
        }

        // --- Phase 2: ZIP/RAR Handling ---
        if (ext === '.zip' || ext === '.rar') {
            try {
                const zip = new AdmZip(filePath);
                const zipEntries = zip.getEntries();

                const zipScanResult = scanZipEntries(zipEntries);
                totalScore += zipScanResult.score;
                allDetections.push(...zipScanResult.detections);

                let apkEntry: AdmZip.IZipEntry | null = null;
                for (const entry of zipEntries) {
                    if (entry.entryName.toLowerCase().endsWith('.apk')) {
                        apkEntry = entry;
                        break;
                    }
                }

                if (apkEntry) {
                    if (apkEntry.header.size > 200 * 1024 * 1024) {
                        return { status: 'error', reason: 'Indikasi ZIP Bomb (Uncompressed > 200MB)' };
                    }

                    const tempDir = path.dirname(filePath);
                    const extractedFile = safeExtractEntry(zip, apkEntry, tempDir);
                    if (!extractedFile) {
                        totalScore += 90;
                        allDetections.push('Zip Slip attack terdeteksi saat ekstraksi APK');
                        return {
                            status: 'success',
                            riskLevel: 'BAHAYA',
                            score: totalScore,
                            riskPercentage: 100,
                            reason: 'Zip Slip Path Traversal Attack',
                            sha256: fileHash,
                            detections: allDetections
                        };
                    }
                    targetFile = extractedFile;
                    extractedPath = targetFile;
                } else {
                    const yaraResult = await yaraScan(filePath);
                    totalScore += yaraResult.score;
                    allDetections.push(...yaraResult.detections);

                    let riskZip = totalScore >= 60 ? 'BAHAYA' : (totalScore > 0 ? 'WARNING' : 'AMAN');
                    let riskPercentage = Math.min(Math.round((totalScore / 100) * 100), 100);
                    return {
                        status: 'success',
                        riskLevel: riskZip,
                        reason: 'File Arsip (ZIP/RAR) Tanpa APK',
                        score: totalScore,
                        riskPercentage,
                        detections: allDetections
                    };
                }
            } catch (e) {
                return { status: 'error', reason: 'ZIP Rusak atau Dilindungi Sandi' };
            }
        }

        // --- Phase 3: YARA Scan ---
        const yaraResult = await yaraScan(targetFile);
        totalScore += yaraResult.score;
        allDetections.push(...yaraResult.detections);

        // --- Phase 4: PDF & Office Analysis ---
        if (ext === '.pdf') {
            const pdfResult = scanPdfContent(filePath);
            totalScore += pdfResult.score;
            allDetections.push(...pdfResult.detections);
        }

        if (OFFICE_EXTENSIONS.includes(ext)) {
            const officeResult = scanOfficeMacro(filePath, ext);
            totalScore += officeResult.score;
            allDetections.push(...officeResult.detections);
        }

        // --- Berhenti jika bukan APK ---
        if (ext !== '.zip' && ext !== '.rar' && ext !== '.apk') {
            let riskDokumen = 'AMAN';
            if (totalScore >= 60) riskDokumen = 'BAHAYA';
            else if (totalScore > 0) riskDokumen = 'WARNING';

            let riskPercentage = Math.min(Math.round((totalScore / 100) * 100), 100);

            let reasonStr = 'Analisis Ekstensi Biasa & YARA';
            if (ext === '.pdf') reasonStr = 'Analisis Lanjut Dokumen PDF & YARA';
            else if (OFFICE_EXTENSIONS.includes(ext)) reasonStr = 'Analisis Microsoft Office Macro & YARA';

            return {
                status: 'success',
                riskLevel: riskDokumen,
                score: totalScore,
                riskPercentage: riskPercentage,
                reason: reasonStr,
                appName: '-',
                packageName: '-',
                version: '-',
                sha256: fileHash || undefined,
                detections: allDetections
            };
        }

        // --- Phase 5: APK Manifest Analysis ---
        let manifest: any;
        try {
            const reader = await ApkReader.open(targetFile);
            manifest = await reader.readManifest();
        } catch (e: any) {
            console.error("[ApkReader Error] Gagal membaca manifest (kemungkinan obfuscated):", e.message);
            totalScore += 40;
            allDetections.push('APK Manifest rusak/obfuscated atau dienkripsi');

            let riskLevel = totalScore >= 60 ? 'BAHAYA' : (totalScore > 0 ? 'WARNING' : 'AMAN');
            let riskPercentage = Math.min(Math.round((totalScore / 100) * 100), 100);
            return {
                status: 'success',
                riskLevel: riskLevel,
                score: totalScore,
                riskPercentage: riskPercentage,
                reason: 'APK Rusak atau AXML Obfuscated',
                detections: allDetections
            };
        }

        // --- Phase 6: Malware Package Check ---
        try {
            const packageName = (manifest.package || "").toLowerCase();
            for (const malwareName of MALWARE_PACKAGE_NAMES) {
                if (packageName.includes(malwareName)) {
                    totalScore += 100;
                    allDetections.push(`Package name mengandung signature bahaya: "${malwareName}"`);
                    break;
                }
            }
        } catch (e) { }

        // --- Phase 7, 8, 9: Heuristics, Device Admin, Hidden App ---
        const obfResult = checkObfuscationHeuristic(manifest, targetFile);
        totalScore += obfResult.score;
        allDetections.push(...obfResult.detections);

        const deviceAdminResult = checkDeviceAdmin(manifest);
        totalScore += deviceAdminResult.score;
        allDetections.push(...deviceAdminResult.detections);

        const hiddenAppResult = checkHiddenApp(manifest);
        totalScore += hiddenAppResult.score;
        allDetections.push(...hiddenAppResult.detections);

        // --- Phase 10: Permission Scoring ---
        const permissions = manifest.usesPermissions || [];
        const dangerousPermsFound: string[] = [];

        permissions.forEach((p: any) => {
            const permName = typeof p === 'string' ? p : p.name;
            if (DANGEROUS_PERMISSIONS[permName]) {
                const score = DANGEROUS_PERMISSIONS[permName];
                totalScore += score;
                dangerousPermsFound.push(permName.split('.').pop() || permName);
                permissionList.push(permName.replace('android.permission.', ''));
            }
        });

        if (dangerousPermsFound.length > 0) {
            allDetections.push(`Hak Akses Bahaya: ${dangerousPermsFound.join(', ')}`);
        }

        if (dangerousPermsFound.length >= 5) {
            const comboBonus = 30;
            totalScore += comboBonus;
            allDetections.push(`Combo: ${dangerousPermsFound.length} hak akses bahaya sekaligus diminta (+${comboBonus})`);
        }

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
            version: manifest.versionName || '1.0',
            permissions: permissionList,
            sha256: fileHash || undefined,
            detections: allDetections,
            reason: totalScore >= 60 ? 'Deteksi Heuristik & Ekstraksi Izin Bahaya' : 'Beresiko Rendah'
        };

    } catch (error) {
        console.error("[DeepScan Error]", error);
        return { status: 'error', reason: 'Gagal scan karena Exception' };
    } finally {
        if (extractedPath && fs.existsSync(extractedPath)) {
            try { fs.unlinkSync(extractedPath); } catch (e) { }
        }
    }
}
