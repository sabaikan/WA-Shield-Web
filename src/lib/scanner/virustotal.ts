import axios from 'axios';
import crypto from 'crypto';
import FormData from 'form-data';

// Jika variabel env tidak diatur, fallback ke string kosong (walau API call VT akan gagal)
const API_KEY = process.env.VT_API_KEY || '299c616aa617ab69fa1ae6596002da9b025788753ed700170e2e5028cb7b140c';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function calculateHash(buffer: Buffer) {
    return crypto.createHash('sha256').update(buffer).digest('hex');
}

function getUrlId(url: string) {
    return Buffer.from(url).toString('base64').replace(/=/g, '');
}

async function uploadToVTInBackground(bufferFile: Buffer, fileName: string) {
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
    } catch (uploadErr: any) {
        console.error("[VT Background Upload Error]", uploadErr.message);
    }
}

export async function cekFile(bufferFile: Buffer, fileName = 'file_mencurigakan.bin') {
    if (!API_KEY) {
        return { found: false, error: 'API Key VT tidak ditemukan di .env' };
    }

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

    } catch (error: any) {
        if (error.response && error.response.status === 404) {
            console.log("[VT] File belum dikenal. Memulai upload di background agar tidak mengganggu kecepatan respon...");
            uploadToVTInBackground(bufferFile, fileName).catch(console.error);
            return { found: false };
        }

        return { found: false, error: error.message };
    }
}

export async function cekLink(url: string) {
    if (!API_KEY) {
        return { found: false, error: 'API Key VT tidak ditemukan di .env' };
    }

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

    } catch (error: any) {
        console.log("[VT] Link belum ada di database (Skip Scan).");
        return { found: false };
    }
}
