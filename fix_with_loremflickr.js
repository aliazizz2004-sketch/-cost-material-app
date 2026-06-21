const fs = require('fs');
const path = require('path');

const materialsFilePath = path.join(__dirname, 'data', 'materials.js');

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

console.log(`Fixing ${reused.length} materials with LoremFlickr...`);

let newContent = content;

reused.forEach(rec => {
    let keywords = rec.name.toLowerCase()
        .replace(/[^a-z0-z\s]/g, '')
        .split(/\s+/)
        .slice(0, 3)
        .join(',');
    
    // Fallback or overrides for better keywords
    if (rec.name.includes("Curbstone")) keywords = "curbstone,concrete";
    if (rec.name.includes("Hollow Clay")) keywords = "brick,clay";
    if (rec.name.includes("Screed")) keywords = "floor,cement";
    if (rec.name.includes("Sealant")) keywords = "silicone,tube";
    if (rec.name.includes("Pipe")) keywords = "pipe,plumbing";
    if (rec.name.includes("Toilet")) keywords = "toilet,bathroom";
    if (rec.name.includes("Washbasin")) keywords = "washbasin,sink";
    if (rec.name.includes("Heater")) keywords = "water,heater";
    if (rec.name.includes("Generator")) keywords = "generator,power";
    if (rec.name.includes("Plaster")) keywords = "plaster,wall";
    if (rec.name.includes("Cable")) keywords = "electrical,cable";

    // Use a unique lock ID based on the material ID
    const lockId = parseInt(rec.id) * 7;
    const url = `"https://loremflickr.com/500/400/${keywords}?lock=${lockId}"`;

    const blockRegex = new RegExp(`(id:\\s*${rec.id},[\\s\\S]{0,800}?)image:\\s*(?:require\\("[^"]+"\\)|"[^"]+"),`, 'm');
    newContent = newContent.replace(blockRegex, `$1image: ${url},`);
    console.log(`ID ${rec.id}: ${rec.name} -> ${url}`);
});

fs.writeFileSync(materialsFilePath, newContent);
console.log("Finished updating materials.js with LoremFlickr URLs.");
