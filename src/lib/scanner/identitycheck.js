const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS whitelist (
        number TEXT PRIMARY KEY,
        name TEXT
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS reports (
        number TEXT PRIMARY KEY,
        tag TEXT,
        count INTEGER DEFAULT 1
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY
    )`);

    const stmt = db.prepare("INSERT OR IGNORE INTO whitelist (number, name) VALUES (?, ?)");
    stmt.run("6281234567890", "Bank BRI Pusat");
    stmt.finalize();
});

function normalizeNumber(input) {
    let cleaned = input.toString().replace(/[^0-9]/g, '');
    if (cleaned.startsWith('08')) cleaned = '62' + cleaned.slice(1);
    else if (cleaned.startsWith('8')) cleaned = '62' + cleaned;
    return cleaned;
}

function cekIdentitas(inputNomor) {
    return new Promise((resolve, reject) => {
        const target = normalizeNumber(inputNomor);

        db.get("SELECT name FROM whitelist WHERE number = ?", [target], (err, row) => {
            if (err) return reject(err);

            if (row) {
                return resolve({
                    status: 'VERIFIED',
                    number: target,
                    name: row.name
                });
            }

            db.get("SELECT tag, count FROM reports WHERE number = ?", [target], (err, rowReport) => {
                if (err) return reject(err);

                if (rowReport) {
                    return resolve({
                        status: 'DANGEROUS',
                        number: target,
                        tag: rowReport.tag,
                        reportCount: rowReport.count
                    });
                }

                return resolve({
                    status: 'UNKNOWN',
                    number: target
                });
            });
        });
    });
}

function laporNomor(inputNomor, alasan) {
    return new Promise((resolve, reject) => {
        const target = normalizeNumber(inputNomor);

        db.get("SELECT count FROM reports WHERE number = ?", [target], (err, row) => {
            if (row) {
                db.run("UPDATE reports SET count = count + 1 WHERE number = ?", [target], (err) => {
                    if (err) reject(err);
                    resolve({ status: 'UPDATED', number: target, count: row.count + 1 });
                });
            } else {
                db.run("INSERT INTO reports (number, tag, count) VALUES (?, ?, 1)", [target, alasan], (err) => {
                    if (err) reject(err);
                    resolve({ status: 'CREATED', number: target });
                });
            }
        });
    });
}

function tambahWhitelist(inputNomor, namaInstansi) {
    return new Promise((resolve, reject) => {
        const target = normalizeNumber(inputNomor);

        db.get("SELECT name FROM whitelist WHERE number = ?", [target], (err, row) => {
            if (row) {
                db.run("UPDATE whitelist SET name = ? WHERE number = ?", [namaInstansi, target], (err) => {
                    if (err) reject(err);
                    resolve({ status: 'UPDATED', number: target, name: namaInstansi });
                });
            } else {
                db.run("INSERT INTO whitelist (number, name) VALUES (?, ?)", [target, namaInstansi], (err) => {
                    if (err) reject(err);
                    resolve({ status: 'CREATED', number: target, name: namaInstansi });
                });
            }
        });
    });
}

function cekUserBaru(jid) {
    return new Promise((resolve, reject) => {
        db.run("INSERT INTO users (id) VALUES (?)", [jid], function (err) {
            if (err) {
                resolve(false);
            } else {
                resolve(true);
            }
        });
    });
}

module.exports = {
    cekIdentitas,
    laporNomor,
    tambahWhitelist,
    cekUserBaru
};