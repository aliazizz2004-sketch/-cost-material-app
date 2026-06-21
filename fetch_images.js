const fs = require('fs');
const path = require('path');
const https = require('https');

const materialsFilePath = path.join(__dirname, 'cost-material-app', 'data', 'materials.js');
const assetsDir = path.join(__dirname, 'cost-material-app', 'assets', 'materials');

if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
}

let content = fs.readFileSync(materialsFilePath, 'utf8');
const regex = /id:\s*(\d+)[^}]*?nameEN:\s*"([^"]+)"/g;
let match;
const records = [];

while ((match = regex.exec(content)) !== null) {
    records.push({ id: match[1], name: match[2] });
}
console.log(`Parsed ${records.length} materials.`);

function fetchUrl(url, dest) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(dest);
        const options = {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36' }
        };
        const getRequest = url.startsWith('https') ? require('https') : require('http');
        const req = getRequest.get(url, options, (res) => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                let newUrl = res.headers.location;
                if (!newUrl.startsWith('http')) newUrl = 'https://upload.wikimedia.org' + newUrl;
                return fetchUrl(newUrl, dest).then(resolve).catch(reject);
            }
            if (res.statusCode !== 200) return reject(new Error(`Status ${res.statusCode} for ${url}`));
            const type = res.headers['content-type'];
            if (type && !type.includes('image')) return reject(new Error(`Not an image: ${type}`));
            res.pipe(file);
            file.on('finish', () => file.close(resolve));
        }).on('error', (err) => {
            fs.unlink(dest, () => { });
            reject(err);
        });
    });
}

function fetchJson(url) {
    return new Promise((resolve, reject) => {
        const options = {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36' }
        };
        https.get(url, options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
            });
        }).on('error', reject);
    });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function searchWikimedia(query) {
    try {
        const searchUrl = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query + ' filetype:bitmap')}&srnamespace=6&format=json&utf8=`;
        const searchData = await fetchJson(searchUrl);
        if (searchData.query.search && searchData.query.search.length > 0) {
            for (let i = 0; i < Math.min(3, searchData.query.search.length); i++) {
                const title = searchData.query.search[i].title;
                if (!title.toLowerCase().endsWith('.jpg') && !title.toLowerCase().endsWith('.png') && !title.toLowerCase().endsWith('.jpeg')) {
                    continue;
                }
                const imgUrlReq = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url&format=json`;
                const imgData = await fetchJson(imgUrlReq);
                const pages = imgData.query.pages;
                for (let pid in pages) {
                    if (pages[pid].imageinfo && pages[pid].imageinfo.length > 0) {
                        return pages[pid].imageinfo[0].url;
                    }
                }
            }
        }
    } catch (e) { }
    return null;
}

// Map manual URLs for better reliability
// Since we want exactly photos instead of generation, we can scrape from Wikipedia directly per item
async function run() {
    for (const rec of records) {
        const name = rec.name;
        const id = rec.id;
        const dest = path.join(assetsDir, `m_${id}.jpg`);
        console.log(`[${id}/${records.length}] Searching for ${name} ...`);

        let query = name;
        if (name.includes("OPC")) query = "cement bag";
        else if (name.includes("White Cement")) query = "white cement powder";
        else if (name.includes("Bourk") || name.includes("Gypsum")) query = "Gypsum powder";
        else if (name.includes("AAC") || name.includes("Ytong")) query = "Autoclaved aerated concrete blocks";
        else if (name.includes("Rebar") || name.includes("Reinforcement")) query = "Steel rebar construction site";
        else if (name.includes("I-Beam") || name.includes("H-Beam")) query = "Steel I-beam construction";
        else if (name.includes("Angle Bar")) query = "Steel angle iron";
        else if (name.includes("Concrete Block")) query = "Concrete masonry unit stacked";
        else if (name.includes("Red Clay Brick")) query = "Red clay brick stack";
        else if (name.includes("Fire Brick")) query = "Refractory fire brick";
        else if (name.includes("Stone") && name.includes("Building")) query = "Limestone masonry building";
        else if (name.includes("Sand (Fine)")) query = "Construction sand pile";
        else if (name.includes("Gravel")) query = "Gravel aggregate pile";
        else if (name.includes("Concrete") && name.includes("C30")) query = "Ready-mix concrete truck pouring";
        else if (name.includes("Concrete") && name.includes("C25")) query = "Concrete pouring site";
        else if (name.includes("Ceramic")) query = "Ceramic floor tile";
        else if (name.includes("Porcelain")) query = "Porcelain floor tile texture";
        else if (name.includes("Marble")) query = "Marble slab texture";
        else if (name.includes("Granite")) query = "Granite slab texture";
        else if (name.includes("Travertine")) query = "Travertine stone tile";
        else if (name.includes("Gypsum Board")) query = "Drywall gypsum board";
        else if (name.includes("Paint (Interior")) query = "Interior paint bucket wall";
        else if (name.includes("Paint (Exterior)")) query = "Exterior paint facade";
        else if (name.includes("Aluminum Window Frame")) query = "Aluminum window frame";
        else if (name.includes("UPVC Window Frame")) query = "UPVC window frame";
        else if (name.includes("Float Glass")) query = "Float glass pane";
        else if (name.includes("Wooden Door")) query = "Interior wooden door closed";
        else if (name.includes("Security Door")) query = "Steel security door exterior entrance";
        else if (name.includes("PVC Water Pipe")) query = "PVC pipe construction water";
        else if (name.includes("PPR Hot Water Pipe")) query = "PPR water pipe green";
        else if (name.includes("Water Tank")) query = "Plastic water tank rooftop";
        else if (name.includes("Cable") && name.includes("2.5")) query = "Electrical copper wire 2.5mm insulated";
        else if (name.includes("Cable") && name.includes("4mm")) query = "Electrical power cable copper";
        else if (name.includes("Waterproofing Membrane")) query = "Bitumen waterproofing membrane roll";
        else if (name.includes("Thermal Insulation (EPS)")) query = "Expanded polystyrene foam block insulation";
        else if (name.includes("XPS Insulation Board")) query = "Extruded polystyrene insulation board XPS";
        else if (name.includes("Rock Wool")) query = "Rock wool mineral wool insulation";
        else if (name.includes("Sandwich Panel")) query = "Polyurethane sandwich panel roof metal";
        else if (name.includes("Corrugated Steel Sheet")) query = "Galvanized corrugated steel roofing sheet";
        else if (name.includes("Tile Adhesive")) query = "Tile adhesive cement mortar";

        let url = await searchWikimedia(query);
        if (!url) {
            let clean = name.split("(")[0].trim() + " material";
            url = await searchWikimedia(clean);
        }

        if (url) {
            console.log(`Found: ${url}`);
            try {
                await fetchUrl(url, dest);
                console.log(`Saved to ${dest}`);
            } catch (e) {
                console.log(`Failed to save: ${e.message}`);
                // if failed, download a generic solid color picture with text via canvas API if possible or dummy
            }
        } else {
            console.log(`Not found for ${name}`);
        }

        await sleep(100);
    }
    console.log("Done fetching images.");
}

run();
