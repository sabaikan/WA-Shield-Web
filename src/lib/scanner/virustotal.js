const axios = require('axios');
const crypto = require('crypto');
const FormData = require('form-data');

const API_KEY = process.env.VT_API_KEY || '';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

function calculateHash(buffer) {
    return crypto.createHash('sha256').update(buffer).digest('hex');
}

function getUrlId(url) {
    return Buffer.from(url).toString('base64').replace(/=/g, '');
}

async function waitForResult(analysisId) {
    let maxRetries = 4;
    while (maxRetries > 0) {
        await delay(2000);
        try {
            const response = await axios.get(`https://www.virustotal.com/api/v3/analyses/${analysisId}`, {
                headers: { 'x-apikey': API_KEY }
            });
            const attributes = response.data.data.attributes;

            if (attributes.status === 'completed') {
                return {
                    last_analysis_stats: attributes.stats
                };
            }
            maxRetries--;
        } catch (e) { maxRetries--; }
    }
    return null;
}

async function uploadToVTInBackground(bufferFile, fileName) {
    try {
        const formData = new FormData();
        formData.append('file', bufferFile, { filename: fileName });

        const uploadRes = await axios.post(`https://www.virustotal.com/api/v3/files`, formData, {
            headers: {
                'x-apikey': API_KEY,
                ...formData.getHeaders()
            },
            maxContentLength: Infinity,
            maxBodyLength: Infinity
        });

        const analysisId = uploadRes.data.data.id;
        console.log(`[VT Background] Berhasil diunggah ke antrean VT! ID: ${analysisId}`);
    } catch (uploadErr) {
        console.error("[VT Background Upload Error]", uploadErr.message);
    }
}

async function cekFile(bufferFile, fileName = 'file_mencurigakan.bin') {
    try {
        const fileHash = calculateHash(bufferFile);
        console.log(`[VT File] Cek Hash: ${fileHash}`);

        const response = await axios.get(`https://www.virustotal.com/api/v3/files/${fileHash}`, {
            headers: { 'x-apikey': API_KEY }
        });

        console.log("[VT] Data ditemukan di Cache Global!");

        return {
            found: true,
            data: response.data.data.attributes
        };

    } catch (error) {
        if (error.response && error.response.status === 404) {
            console.log("[VT] File belum dikenal. Memulai upload di background agar tidak mengganggu kecepatan respon...");
            uploadToVTInBackground(bufferFile, fileName).catch(console.error);
            return { found: false };
        }

        return { found: false, error: error.message };
    }
}

async function cekLink(url) {
    try {
        console.log(`[VT Link] Lookup: ${url}`);
        const urlId = getUrlId(url);

        const responseLookup = await axios.get(`https://www.virustotal.com/api/v3/urls/${urlId}`, {
            headers: { 'x-apikey': API_KEY }
        });

        console.log("[VT] Data Link ditemukan!");
        return {
            found: true,
            data: responseLookup.data.data.attributes.last_analysis_stats
        };

    } catch (error) {
        console.log("[VT] Link belum ada di database (Skip Scan).");
        return { found: false };
    }
}

module.exports = { cekLink, cekFile };