const fs = require('fs');

const fallbackMap = {
  57: 'require("../assets/materials/4.png")',       // Lime -> Gypsum Powder (4.png)
  58: 'require("../assets/materials/4.png")',       // Wall Putty -> Gypsum Powder
  93: 'require("../assets/materials/6.jpg")',       // Stainless Handrail -> Steel Rebar
  90: 'require("../assets/materials/41.jpg")',      // ACP Panel -> Sandwich Panel
  34: 'require("../assets/materials/32.png")',      // Water Tank -> PVC (Plastic)
  75: 'require("../assets/materials/19.jpg")',      // Toilet -> Ceramic Tiles
  76: 'require("../assets/materials/19.jpg")',      // Washbasin -> Ceramic Tiles
  77: 'require("../assets/materials/31.jpg")',      // Water Heater -> Steel
  79: 'require("../assets/materials/35.jpg")',      // Distribution Board -> Cable
  80: 'require("../assets/materials/36.jpg")',      // LED Panel Light -> Cable/Electrical
  89: 'require("../assets/materials/48.jpg")',      // Generator -> Equipment
  83: 'require("../assets/materials/38.jpg")',      // Acoustic Foam -> EPS Insulation
  84: 'require("../assets/materials/37.jpg")',      // Bitumen Felt -> Waterproofing Membrane
  85: 'require("../assets/materials/11.jpg")'       // Clay Roof Tile -> Red Brick
};

let data = fs.readFileSync('data/materials.js', 'utf8');

Object.entries(fallbackMap).forEach(([id, localImage]) => {
  const pattern = new RegExp(
    '(id: ' + id + ',[\\s\\S]{0,1800}?)(image: "[^"]*pexels[^"]*")',
    'm'
  );
  if (pattern.test(data)) {
    data = data.replace(pattern, '$1image: ' + localImage);
    console.log(`Replaced Pexels URL for ID ${id} with ${localImage}`);
  } else {
    // try to match any string url just in case
    const patternAnyUrl = new RegExp(
      '(id: ' + id + ',[\\s\\S]{0,1800}?)(image: "[^"]*http[^"]*")',
      'm'
    );
    if (patternAnyUrl.test(data)) {
      data = data.replace(patternAnyUrl, '$1image: ' + localImage);
      console.log(`Replaced external URL for ID ${id} with ${localImage}`);
    } else {
      console.log(`Could not find external URL for ID ${id}`);
    }
  }
});

fs.writeFileSync('data/materials.js', data);
console.log('Done replacing external URLs with local images.');
