import axios from 'axios';
import { forensicScan } from './sslforensics';
import { inspectDOM } from './dominspector';

const SUSPICIOUS_PATTERNS = [
    'dana-kaget', 'free-fire', 'diamond-gratis', 'login-ig', 'verify-account',
    'bank-bri', 'bca-mobile', 'brimo-apk', 'video-viral', 'hadiah-gratis',
    'pulsa-gratis', 'kuota-gratis', 'wa.me/settings', 'whatsapp.com/otp'
];

const SPAMMY_TLDS = ['.xyz', '.top', '.club', '.tk', '.gq', '.cn', '.ru', '.ml', '.cc', '.click', '.site', '.online', '.website'];

const IP_LOGGERS = ['grabify.link', 'iplogger.org', 'bit.ly', 'is.gd', 'tinyurl.com', 's.id', 'shorturl.at', 'cutt.ly'];

const SUSPICIOUS_HOSTS = ['ngrok.io', 'vercel.app', 'pages.dev', 'bukaolshop.site', '000webhostapp.com', 'firebaseapp.com', 'pythonanywhere.com', 'repl.co', 'glitch.me'];

const FINANCIAL_BRANDS = ['dana', 'bca', 'bri', 'pulsa', 'gopay', 'ovo', 'shopee', 'mandiri', 'bni', 'jenius', 'jago'];
const OFFICIAL_TLDS = ['.com', '.co.id', '.id', '.net', '.org', '.go.id', '.ac.id', '.sch.id', '.mil.id'];
const OFFICIAL_GOV = ['.go.id', '.polri.go.id', '.mil.id', '.desa.id'];

async function unshortenUrl(urlString: string): Promise<string> {
    try {
        const response = await axios.head(urlString, {
            maxRedirects: 5,
            timeout: 5000,
            validateStatus: status => status >= 200 && status <= 400
        });
        return response.request.res.responseUrl || urlString;
    } catch (error) {
        try {
            const getResponse = await axios.get(urlString, {
                maxRedirects: 5,
                timeout: 5000,
                responseType: 'stream'
            });
            getResponse.data.destroy();
            return getResponse.request.res.responseUrl || urlString;
        } catch (e) {
            return urlString;
        }
    }
}

export async function analyzeLink(originalUrlString: string) {
    let score = 0;
    let notes: string[] = [];

    try {
        let urlString = originalUrlString;
        if (!urlString.startsWith('http')) {
            urlString = 'http://' + urlString;
        }

        const initialParsed = new URL(urlString);
        const initialHostname = initialParsed.hostname.toLowerCase();

        if (IP_LOGGERS.some(domain => initialHostname.includes(domain))) {
            urlString = await unshortenUrl(urlString);
            notes.push('⚠️ Tautan disembunyikan menggunakan URL Shortener');
        }

        const parsed = new URL(urlString);
        const hostname = parsed.hostname.toLowerCase();
        const pathname = decodeURIComponent(parsed.pathname).toLowerCase();

        // 1. Authority Spoofing Check (Pura-pura jadi pemerintah)
        const claimsGov = ['polisi', 'lapor', 'cyber', 'polda', 'mabes', 'kpk', 'kominfo', 'pemerintah', 'bansos'].some(k => hostname.includes(k) || pathname.includes(k));
        const isOfficialGov = OFFICIAL_GOV.some(tld => hostname.endsWith(tld));
        if (claimsGov && !isOfficialGov) {
            score += 60;
            notes.push('🚨 AUTHORITY SPOOFING: URL mengandung kata kunci instansi pemerintah/kepolisian tetapi TIDAK menggunakan domain resmi pemerintah (.go.id)');
        }

        // 2. Punycode (Homograph Attack) Detection
        if (hostname.startsWith('xn--')) {
            score += 100;
            notes.push('🚨 HOMOGRAPH ATTACK: URL menggunakan karakter khusus (Punycode) untuk meniru domain asli');
        }

        // 3. Raw IP Address Detection
        const isIpAddress = /^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$/.test(hostname);
        if (isIpAddress) {
            score += 50;
            notes.push('⚠️ URL menggunakan Alamat IP mentah, bukan nama domain standar');
        }

        if (IP_LOGGERS.some(domain => hostname.includes(domain))) {
            score += 30;
            notes.push('⚠️ URL menunjuk ke layanan IP Logger/Tracker');
        }

        // 4. Spammy TLDs Reputation
        const endsWithSpammyTld = SPAMMY_TLDS.some(tld => hostname.endsWith(tld));
        if (endsWithSpammyTld) {
            score += 20;
            notes.push(`⚠️ Domain menggunakan ekstensi murah/gratisan yang sering disalahgunakan scammer`);
            if (FINANCIAL_BRANDS.some(brand => hostname.includes(brand))) {
                score += 40;
                notes.push('🚨 Domain murah mencoba meniru nama brand finansial ternama');
            }
        }

        if (SUSPICIOUS_HOSTS.some(host => hostname.endsWith(host))) {
            score += 20;
            notes.push('⚠️ Website dihosting di penyedia layanan gratisan');
        }

        // 5. Typosquatting (Brand Impersonation)
        const containsBrand = FINANCIAL_BRANDS.some(brand => hostname.includes(brand));
        const hasOfficialTld = OFFICIAL_TLDS.some(tld => hostname.endsWith(tld));

        if (containsBrand && !hasOfficialTld && !isIpAddress && !hostname.startsWith('xn--') && !endsWithSpammyTld) {
            score += 30;
            notes.push('⚠️ Typosquatting: Domain mencoba meniru nama brand resmi dengan ekstensi yang tidak wajar');
        }

        SUSPICIOUS_PATTERNS.forEach(pattern => {
            if (hostname.includes(pattern)) {
                score += 50;
                notes.push(`🚨 Domain menggunakan pola penipuan populer: ${pattern}`);
            } else if (pathname.includes(pattern)) {
                score += 20;
                notes.push(`⚠️ Path/URL File mengandung pola mencurigakan: ${pattern}`);
            }
        });

        // ==================== LAYER 2: DEEP INSPECTION ====================

        let sslInfo = undefined;
        let domInfo = undefined;

        // a. Jalankan Forensik SSL dan DNS
        const sslResult = await forensicScan(urlString);
        if (sslResult && !sslResult.skipped) {
            score += sslResult.score;
            if (sslResult.notes && sslResult.notes.length > 0) notes.push(...sslResult.notes);
            sslInfo = {
                sslDetails: sslResult.sslDetails,
                dnsDetails: sslResult.dnsDetails
            };
        }

        // b. Jalankan DOM Inspector (Pencurian Kredensial)
        const domResult = await inspectDOM(urlString);
        if (domResult && domResult.score > 0) {
            score += domResult.score;
            if (domResult.notes && domResult.notes.length > 0) notes.push(...domResult.notes);
            domInfo = {
                isCredentialHarvesting: domResult.isCredentialHarvesting,
                identityFieldsFound: domResult.identityFieldsFound,
                financialFieldsFound: domResult.financialFieldsFound,
                intimidationFound: domResult.intimidationFound
            };
        }

        let status = 'AMAN';
        if (score >= 50) status = 'BAHAYA';
        else if (score > 0) status = 'WARNING';

        let riskPercentage = Math.min(Math.round((score / 100) * 100), 100);
        if (score > 100) riskPercentage = 100;

        return {
            status,
            score,
            riskPercentage,
            domain: hostname,
            finalUrl: urlString !== originalUrlString ? urlString : undefined,
            notes,
            sslInfo,
            domInfo
        };

    } catch (e: any) {
        return { status: 'ERROR', score: 0, reason: e.message, riskPercentage: 0, notes: ['Gagal memproses tautan'] };
    }
}
