const { URL } = require('url');
const axios = require('axios');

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

async function unshortenUrl(urlString) {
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

async function analyzeLink(originalUrlString) {
    let score = 0;

    try {
        let urlString = originalUrlString;
        if (!urlString.startsWith('http')) {
            urlString = 'http://' + urlString;
        }

        const initialParsed = new URL(urlString);
        const initialHostname = initialParsed.hostname.toLowerCase();

        if (IP_LOGGERS.some(domain => initialHostname.includes(domain))) {
            urlString = await unshortenUrl(urlString);
        }

        const parsed = new URL(urlString);
        const hostname = parsed.hostname.toLowerCase();
        const pathname = decodeURIComponent(parsed.pathname).toLowerCase();

        // 1. Punycode (Homograph Attack) Detection
        if (hostname.startsWith('xn--')) {
            score += 100;
        }

        // 3. Raw IP Address Detection
        const isIpAddress = /^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$/.test(hostname);
        if (isIpAddress) {
            score += 50;
        }

        if (IP_LOGGERS.some(domain => hostname.includes(domain))) {
            score += 30;
        }

        // 2. Spammy TLDs Reputation
        const endsWithSpammyTld = SPAMMY_TLDS.some(tld => hostname.endsWith(tld));
        if (endsWithSpammyTld) {
            score += 20; // Base penalty for cheap/free TLD
            if (FINANCIAL_BRANDS.some(brand => hostname.includes(brand))) {
                score += 40; // Additional penalty if cheap TLD contains financial brands
            }
        }

        if (SUSPICIOUS_HOSTS.some(host => hostname.endsWith(host))) {
            score += 20;
        }

        // 4. Typosquatting (Brand Impersonation)
        const containsBrand = FINANCIAL_BRANDS.some(brand => hostname.includes(brand));
        const hasOfficialTld = OFFICIAL_TLDS.some(tld => hostname.endsWith(tld));

        if (containsBrand && !hasOfficialTld && !isIpAddress && !hostname.startsWith('xn--') && !endsWithSpammyTld) {
            // Unofficial TLD but contains big brand names (and not already caught by Spammy TLD logic)
            score += 30;
        }

        SUSPICIOUS_PATTERNS.forEach(pattern => {
            if (hostname.includes(pattern)) {
                score += 50;
            } else if (pathname.includes(pattern)) {
                score += 20;
            }
        });

        let status = 'AMAN';
        if (score >= 50) status = 'BAHAYA';
        else if (score > 0) status = 'WARNING';

        let riskPercentage = Math.min(Math.round((score / 100) * 100), 100);

        return {
            status,
            score,
            riskPercentage,
            domain: hostname,
            finalUrl: urlString !== originalUrlString ? urlString : undefined
        };

    } catch (e) {
        return { status: 'ERROR', score: 0 };
    }
}

module.exports = { analyzeLink };