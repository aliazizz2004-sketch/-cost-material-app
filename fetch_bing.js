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
console.log(`Parsed ${records.length} materials.`);

function fetchUrl(url, dest) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(dest);
        const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } }, (res) => {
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
    });
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function run() {
    for (const rec of records) {
        const dest = path.join(assetsDir, `m_${rec.id}.jpg`);

        let query = rec.name;
        if (query.includes("OPC")) query = "Ordinary Portland Cement bag";
        else if (query.includes("White Cement")) query = "White Portland cement bag";
        else if (query.includes("Gypsum Plaster")) query = "Gypsum powder bag construction";
        else if (query.includes("AAC") || query.includes("Ytong")) query = "Autoclaved aerated concrete blocks construction";
        else if (query.includes("Rebar") || query.includes("Reinforcement")) query = "Steel reinforcement bar rebar construction";
        else if (query.includes("I-Beam") || query.includes("H-Beam")) query = "Steel I-beam cross section construction";
        else if (query.includes("Angle Bar")) query = "Steel angle bar material";
        else if (query.includes("Concrete Block") && query.includes("20cm")) query = "Concrete masonry unit hollow block 20cm";
        else if (query.includes("Concrete Block") && query.includes("15cm")) query = "Concrete building block grey";
        else if (query.includes("Red Clay Brick")) query = "Red clay brick stack isolated";
        else if (query.includes("Fire Brick")) query = "Refractory fire brick isolated";
        else if (query.includes("Stone (Building)")) query = "Limestone building blocks wall";
        else if (query.includes("Sand")) query = "Construction sand pile closeup";
        else if (query.includes("Gravel")) query = "Coarse gravel aggregate construction pile";
        else if (query.includes("Concrete") && query.includes("C30")) query = "Ready-mix concrete pouring from truck";
        else if (query.includes("Concrete") && query.includes("C25")) query = "Concrete pouring slab";
        else if (query.includes("Ceramic Floor")) query = "Ceramic floor tile material";
        else if (query.includes("Porcelain")) query = "Porcelain floor tile material marble look";
        else if (query.includes("Marble")) query = "Light grey marble slab texture";
        else if (query.includes("Granite")) query = "Black galaxy granite slab texture";
        else if (query.includes("Travertine")) query = "Travertine stone tile texture beige";
        else if (query.includes("Gypsum Board")) query = "Gypsum board drywall stack";
        else if (query.includes("Paint (Interior")) query = "Interior paint bucket plastic";
        else if (query.includes("Paint (Exterior)")) query = "Exterior masonry paint bucket plastic";
        else if (query.includes("Aluminum Window Frame")) query = "Aluminum window frame material";
        else if (query.includes("UPVC Window Frame")) query = "UPVC double glazed window frame cross section";
        else if (query.includes("Float Glass")) query = "Float glass pane close up clear";
        else if (query.includes("Wooden Door")) query = "Interior wooden door modern closed";
        else if (query.includes("Security Door")) query = "Heavy steel security door close up";
        else if (query.includes("PVC Water Pipe")) query = "PVC grey water pipe plumbing";
        else if (query.includes("PPR")) query = "PPR green hot water pipe";
        else if (query.includes("Water Tank")) query = "Plastic water tank blue roof";
        else if (query.includes("Cable") && query.includes("2.5")) query = "Electrical copper wire coil 2.5mm red blue";
        else if (query.includes("Cable") && query.includes("4mm")) query = "Electrical copper cable black thick";
        else if (query.includes("Waterproofing Membrane")) query = "Bituminous waterproofing membrane roll roof";
        else if (query.includes("Thermal Insulation (EPS)")) query = "Expanded polystyrene EPS white foam block";
        else if (query.includes("XPS Insulation Board")) query = "Extruded polystyrene board XPS blue foam insulation";
        else if (query.includes("Rock Wool")) query = "Rock wool mineral wool insulation batts";
        else if (query.includes("Sandwich Panel")) query = "Polyurethane sandwich panel roof metal ribbed";
        else if (query.includes("Corrugated Steel Sheet")) query = "Galvanized corrugated steel roofing sheet metal";
        else if (query.includes("Tile Adhesive")) query = "Tile adhesive cement mortar bag";

        // tse1.mm.bing.net/th?q=...
        const url = `https://tse1.mm.bing.net/th?q=${encodeURIComponent(query)}&w=300&h=300&c=7&rs=1&p=0`;
        console.log(`[${rec.id}] Fetching exact photo for ${rec.name} ...`);
        try {
            await fetchUrl(url, dest);
            console.log(`Saved ${dest}`);
        } catch (e) {
            console.log(`Failed to save: ${e.message}`);
        }
        await sleep(500);
    }
    console.log("Done fetching images via Bing!");
}

run();
