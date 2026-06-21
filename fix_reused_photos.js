const fs = require('fs');
const path = require('path');
const https = require('https');

const materialsFilePath = path.join(__dirname, 'data', 'materials.js');
const assetsDir = path.join(__dirname, 'assets', 'materials');

let content = fs.readFileSync(materialsFilePath, 'utf8');
const regex = /{\s*id:\s*(\d+),[\s\S]*?nameEN:\s*"([^"]+)",[\s\S]*?image:\s*(require\("[^"]+"\)|"[^"]+"),/g;
let match;
const imageMap = {};
const reused = [];

while ((match = regex.exec(content)) !== null) {
    const id = match[1];
    const name = match[2];
    const imageStr = match[3];

    if (!imageMap[imageStr]) {
        imageMap[imageStr] = id;
    } else {
        reused.push({ id, name, originalImageStr: imageStr });
    }
}

console.log(`Found ${reused.length} materials reusing images:`);
reused.forEach(r => console.log(`- ID ${r.id}: ${r.name}`));

function fetchJson(url) {
    return new Promise((resolve, reject) => {
        const options = {
            headers: { 'User-Agent': 'CostMaterialAppUpdater/1.0 (contact@example.com)' }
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

function fetchUrl(url, dest) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(dest);
        const options = { headers: { 'User-Agent': 'CostMaterialAppUpdater/1.0' } };
        const getRequest = url.startsWith('https') ? require('https') : require('http');
        const req = getRequest.get(url, options, (res) => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                let newUrl = res.headers.location;
                if (!newUrl.startsWith('http')) newUrl = 'https://upload.wikimedia.org' + newUrl;
                return fetchUrl(newUrl, dest).then(resolve).catch(reject);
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

async function searchWikimedia(query) {
    try {
        const searchUrl = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query + ' filetype:bitmap')}&srnamespace=6&format=json&utf8=`;
        const searchData = await fetchJson(searchUrl);
        if (searchData.query && searchData.query.search && searchData.query.search.length > 0) {
            for (let i = 0; i < Math.min(3, searchData.query.search.length); i++) {
                const title = searchData.query.search[i].title;
                if (!title.toLowerCase().endsWith('.jpg') && !title.toLowerCase().endsWith('.jpeg') && !title.toLowerCase().endsWith('.png')) continue;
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
    } catch (e) {}
    return null;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function run() {
    let newContent = content;
    for (const rec of reused) {
        const dest = path.join(assetsDir, `m_${rec.id}.jpg`);
        console.log(`Searching for ${rec.name} (ID: ${rec.id})...`);

        let query = rec.name.split('(')[0].trim() + " material";
        if (rec.name.includes("Curbstone")) query = "Curbstone concrete";
        if (rec.name.includes("Paving")) query = "Interlocking concrete paver";
        if (rec.name.includes("Hollow Clay")) query = "Hollow clay brick";
        if (rec.name.includes("Hollow Core Slab")) query = "Hollow core slab";
        if (rec.name.includes("Wall Tiles")) query = "Ceramic wall tile";
        if (rec.name.includes("Mosaic")) query = "Mosaic tile";
        if (rec.name.includes("Gypsum Cornice")) query = "Gypsum cornice";
        if (rec.name.includes("Floor Screed")) query = "Floor screed cement";
        if (rec.name.includes("Anti-Slip")) query = "Anti slip tile";
        if (rec.name.includes("Silicone Sealant")) query = "Silicone sealant tube";
        if (rec.name.includes("EIFS")) query = "Exterior insulation finishing system";
        if (rec.name.includes("HDPE")) query = "HDPE pipe";
        if (rec.name.includes("Copper Water")) query = "Copper pipe tube";
        if (rec.name.includes("PVC Electrical")) query = "PVC conduit pipe";
        if (rec.name.includes("PIR")) query = "Polyisocyanurate insulation board";
        if (rec.name.includes("Metal Deck")) query = "Steel metal decking";
        if (rec.name.includes("Drainage Pipe")) query = "Concrete drainage pipe";
        if (rec.name.includes("Curtain Wall")) query = "Glass curtain wall facade";
        if (rec.name.includes("Primer")) query = "Bituminous primer bucket";
        if (rec.name.includes("Cable (6mm")) query = "Electrical wire copper";
        if (rec.name.includes("Plaster")) query = "Cement plastering";
        if (rec.name.includes("Angle Bar")) query = "Steel angle iron";

        let url = await searchWikimedia(query);
        if (!url) {
            url = await searchWikimedia(rec.name.split(' ')[0] + " material");
        }

        if (url) {
            console.log(`Found image for ${rec.id}: ${url}`);
            try {
                await fetchUrl(url, dest);
                console.log(`Saved to ${dest}`);
                // Replace in materials.js
                // We need to replace exactly the `image: ...` line in the block for this ID
                const blockRegex = new RegExp(`(id:\\s*${rec.id},[\\s\\S]{0,800}?)image:\\s*(?:require\\("[^"]+"\\)|"[^"]+"),`, 'm');
                newContent = newContent.replace(blockRegex, `$1image: require("../assets/materials/m_${rec.id}.jpg"),`);
            } catch (e) {
                console.log(`Failed to save: ${e.message}`);
            }
        } else {
            console.log(`No image found for ${rec.name}`);
        }
        await sleep(100);
    }
    
    fs.writeFileSync(materialsFilePath, newContent);
    console.log("Finished updating materials.js");
}

run();
