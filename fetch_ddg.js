const fs = require('fs');
const path = require('path');
const https = require('https');

const materialsFilePath = path.join(__dirname, 'cost-material-app', 'data', 'materials.js');
const assetsDir = path.join(__dirname, 'cost-material-app', 'assets', 'materials');

const content = fs.readFileSync(materialsFilePath, 'utf8');
const regex = /id:\s*(\d+)[^}]*?nameEN:\s*"([^"]+)"/g;
let match;
const records = [];
while ((match = regex.exec(content)) !== null) {
    records.push({ id: match[1], name: match[2] });
}

function fetchUrl(url, dest) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(dest);
        const getRequest = url.startsWith('https') ? require('https') : require('http');
        const req = getRequest.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (res) => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                return fetchUrl(res.headers.location, dest).then(resolve).catch(reject);
            }
            if (res.statusCode !== 200) return reject(new Error(`Status ${res.statusCode}`));
            res.pipe(file);
            file.on('finish', () => file.close(resolve));
        }).on('error', err => {
            fs.unlink(dest, () => { });
            reject(err);
        });
        req.setTimeout(10000, () => req.abort());
    });
}

function searchDDG(query) {
    return new Promise((resolve, reject) => {
        const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query + " filetype:jpg")}`;
        https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (res) => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => {
                // duckduckgo HTML doesn't reliably show good image links easily, instead let's try google images proxy or simple search
                // Actually Wikipedia is better, let's just retry Wikipedia safely
                resolve(null);
            });
        }).on('error', reject);
    });
}

async function searchWikipedia(query) {
    return new Promise((resolve, reject) => {
        const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srnamespace=6&format=json&utf8=`;
        https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, res => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => {
                try {
                    const j = JSON.parse(data);
                    if (j.query && j.query.search.length > 0) {
                        for (let s of j.query.search) {
                            if (s.title.toLowerCase().endsWith('.jpg')) {
                                resolve(s.title);
                                return;
                            }
                        }
                    }
                    resolve(null);
                } catch (e) { resolve(null); }
            });
        }).on('error', () => resolve(null));
    });
}

async function getWikiImageUrl(title) {
    return new Promise((resolve, reject) => {
        const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url&format=json`;
        https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, res => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => {
                try {
                    const j = JSON.parse(data);
                    for (let p in j.query.pages) {
                        if (j.query.pages[p].imageinfo) resolve(j.query.pages[p].imageinfo[0].url);
                    }
                    resolve(null);
                } catch (e) { resolve(null); }
            });
        }).on('error', () => resolve(null));
    });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function run() {
    for (const rec of records) {
        const dest = path.join(assetsDir, `m_${rec.id}.jpg`);
        // if file already exists and is > 10kb, maybe skip it?
        // Wait, wikimedia might have created small garbage files.
        try {
            const stat = fs.statSync(dest);
            if (stat.size > 0 && false) { // disable skip to overwrite
                // 
            }
        } catch (e) { }

        let query = rec.name;
        if (query.includes("OPC")) query = "Portland cement bag";
        else if (query.includes("White Cement")) query = "White Portland cement";
        else if (query.includes("Gypsum Plaster")) query = "Gypsum plaster";
        else if (query.includes("AAC") || query.includes("Ytong")) query = "Autoclaved aerated concrete block";
        else if (query.includes("Rebar") || query.includes("Reinforcement")) query = "Rebar";
        else if (query.includes("Concrete Block")) query = "Concrete masonry unit";
        else if (query.includes("Red Clay Brick")) query = "Brick";
        else if (query.includes("Sand")) query = "Sand";
        else if (query.includes("Gravel")) query = "Gravel";
        else if (query.includes("Concrete") && query.includes("C30")) query = "Concrete mixer";
        else if (query.includes("Ceramic") && query.includes("Tile")) query = "Ceramic tile";
        else if (query.includes("Porcelain")) query = "Porcelain tile";
        else if (query.includes("Marble")) query = "Marble";
        else if (query.includes("Gypsum Board")) query = "Drywall";
        else if (query.includes("PVC")) query = "Polyvinyl chloride pipe";
        else if (query.includes("PPR")) query = "Plastic pipe";
        else if (query.includes("Thermal Insulation")) query = "Polystyrene";
        else if (query.includes("Rock Wool")) query = "Mineral wool";

        console.log(`Searching wiki for ${rec.name}...`);

        let title = await searchWikipedia(query);
        if (!title) {
            title = await searchWikipedia(rec.name.split(' ')[0] + " material");
        }

        if (title) {
            const url = await getWikiImageUrl(title);
            if (url) {
                console.log(`Downloading ${url}`);
                try {
                    await fetchUrl(url, dest);
                } catch (e) {
                    console.log(`Failed ${e.message}`);
                }
            }
        }

        await sleep(1500); // Wait longer to avoid 429
    }
}

run();
