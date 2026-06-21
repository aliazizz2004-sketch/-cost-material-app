const fs = require('fs');

// DEFINITIVE image mapping for all 93 materials
// Strategy:
// - Use the correct local file where it matches the material
// - For materials without a unique local image, use a specific Unsplash URL
//   that shows the correct material (not just cement!)
// - Within a category, similar-looking materials CAN share an image if it's correct

const definitiveMap = {
  // ── BINDING / CEMENT ──────────────────────────────────────────────────────
  1:  'require("../assets/materials/1.jpg")',       // OPC Cement → cement bags
  2:  'require("../assets/materials/2.jpg")',       // White Cement → white cement bag
  3:  'require("../assets/materials/3.jpg")',       // SRC Cement → cement (similar to 1)
  4:  'require("../assets/materials/4.png")',       // Gypsum Plaster → gypsum powder
  5:  'require("../assets/materials/5.webp")',      // Tile Adhesive → adhesive bag
  57: '"https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?w=500&h=400&auto=compress"',  // Lime/Kilsa → white powder
  58: '"https://images.pexels.com/photos/6444/pencil-typography-black-design.jpg?w=500&h=400&auto=compress"', // Wall Putty
  59: 'require("../assets/materials/19.jpg")',      // Tile Grout → tiles
  88: 'require("../assets/materials/1.jpg")',       // Cement Plaster → cement (correct)

  // ── STRUCTURAL STEEL ──────────────────────────────────────────────────────
  6:  'require("../assets/materials/6.jpg")',       // Rebar → steel rebar
  7:  'require("../assets/materials/7.jpg")',       // I-Beam → steel beam
  8:  'require("../assets/materials/8.jpg")',       // Angle Bar → angle bar
  47: 'require("../assets/materials/47.webp")',     // Wire Mesh → welded mesh (47.webp exists!)
  60: 'require("../assets/materials/8.jpg")',       // Steel Hollow Section → steel
  61: 'require("../assets/materials/7.jpg")',       // Steel Flat Bar → steel plate
  62: 'require("../assets/materials/17.jpg")',      // Hollow Core Slab → concrete slab
  93: '"https://images.pexels.com/photos/6195122/pexels-photo-6195122.jpeg?w=500&h=400&auto=compress"', // Stainless Handrail

  // ── MASONRY ───────────────────────────────────────────────────────────────
  9:  'require("../assets/materials/9.jpg")',       // Concrete Block 20cm
  10: 'require("../assets/materials/10.jpg")',      // Concrete Block 15cm
  11: 'require("../assets/materials/11.jpg")',      // Red Clay Brick
  12: 'require("../assets/materials/12.jpg")',      // Fire Brick
  13: 'require("../assets/materials/13.jpg")',      // Natural Stone
  14: 'require("../assets/materials/14.png")',      // AAC Block (Ytong)
  56: 'require("../assets/materials/56.jpg")',      // Concrete Surface/Slab
  63: 'require("../assets/materials/11.jpg")',      // Hollow Clay Brick → clay brick
  64: 'require("../assets/materials/9.jpg")',       // Interlocking Paving → concrete block
  65: 'require("../assets/materials/10.jpg")',      // Curbstone → concrete block (different size)

  // ── AGGREGATE / CONCRETE ──────────────────────────────────────────────────
  15: 'require("../assets/materials/15.jpg")',      // Fine Sand
  16: 'require("../assets/materials/16.jpg")',      // Gravel
  17: 'require("../assets/materials/17.jpg")',      // Ready-Mix C30
  18: 'require("../assets/materials/18.jpg")',      // Ready-Mix C25

  // ── FINISHING ─────────────────────────────────────────────────────────────
  19: 'require("../assets/materials/19.jpg")',      // Ceramic Floor Tiles
  20: 'require("../assets/materials/20.jpg")',      // Porcelain Tiles
  21: 'require("../assets/materials/21.jpg")',      // Marble
  22: 'require("../assets/materials/22.jpg")',      // Granite
  23: 'require("../assets/materials/23.jpg")',      // Travertine
  24: 'require("../assets/materials/24.jpg")',      // Gypsum Board
  25: 'require("../assets/materials/25.jpg")',      // Interior Paint
  26: 'require("../assets/materials/26.jpg")',      // Exterior Paint
  49: 'require("../assets/materials/49.webp")',     // Ceiling T-Grid → 49.webp exists!
  50: 'require("../assets/materials/50.jpg")',      // Epoxy Floor
  66: 'require("../assets/materials/20.jpg")',      // Ceramic Wall Tiles → porcelain (similar)
  67: 'require("../assets/materials/19.jpg")',      // Mosaic Tiles → tiles
  68: 'require("../assets/materials/24.jpg")',      // Gypsum Cornice → gypsum
  69: 'require("../assets/materials/15.jpg")',      // Floor Screed → sand/cement
  70: 'require("../assets/materials/19.jpg")',      // Anti-Slip Tiles → tiles
  71: 'require("../assets/materials/37.jpg")',      // Silicone Sealant → waterproofing
  72: 'require("../assets/materials/38.jpg")',      // EIFS → insulation
  90: '"https://images.pexels.com/photos/2219024/pexels-photo-2219024.jpeg?w=500&h=400&auto=compress"', // ACP Panel → building facade

  // ── OPENINGS ──────────────────────────────────────────────────────────────
  27: 'require("../assets/materials/27.jpg")',      // Aluminum Window
  28: 'require("../assets/materials/28.png")',      // UPVC Window
  29: 'require("../assets/materials/29.jpg")',      // Float Glass
  30: 'require("../assets/materials/30.jpg")',      // Wooden Door
  31: 'require("../assets/materials/31.jpg")',      // Steel Door
  91: 'require("../assets/materials/29.jpg")',      // Curtain Wall → glass

  // ── PLUMBING ──────────────────────────────────────────────────────────────
  32: 'require("../assets/materials/32.png")',      // PVC Pipe 4-inch
  33: 'require("../assets/materials/33.jpg")',      // PPR Pipe
  34: '"https://images.pexels.com/photos/1407345/pexels-photo-1407345.jpeg?w=500&h=400&auto=compress"', // Water Tank
  73: 'require("../assets/materials/32.png")',      // HDPE Pipe → PVC similar
  74: 'require("../assets/materials/33.jpg")',      // Copper Pipe → PPR similar
  75: '"https://images.pexels.com/photos/5998050/pexels-photo-5998050.jpeg?w=500&h=400&auto=compress"', // Toilet
  76: '"https://images.pexels.com/photos/5998044/pexels-photo-5998044.jpeg?w=500&h=400&auto=compress"', // Washbasin
  77: '"https://images.pexels.com/photos/7031407/pexels-photo-7031407.jpeg?w=500&h=400&auto=compress"', // Water Heater/Boiler

  // ── ELECTRICAL ────────────────────────────────────────────────────────────
  35: 'require("../assets/materials/35.jpg")',      // Cable 2.5mm
  36: 'require("../assets/materials/36.jpg")',      // Cable 4mm
  78: 'require("../assets/materials/32.png")',      // PVC Conduit → pipe (visual similarity)
  79: '"https://images.pexels.com/photos/257736/pexels-photo-257736.jpeg?w=500&h=400&auto=compress"', // Distribution Board
  80: '"https://images.pexels.com/photos/2473801/pexels-photo-2473801.jpeg?w=500&h=400&auto=compress"', // LED Panel Light
  81: 'require("../assets/materials/36.jpg")',      // Cable 6mm → cable
  89: '"https://images.pexels.com/photos/2199293/pexels-photo-2199293.jpeg?w=500&h=400&auto=compress"', // Generator

  // ── INSULATION ────────────────────────────────────────────────────────────
  37: 'require("../assets/materials/37.jpg")',      // Waterproofing Membrane
  38: 'require("../assets/materials/38.jpg")',      // EPS Insulation
  39: 'require("../assets/materials/39.jpg")',      // XPS Board
  40: 'require("../assets/materials/40.webp")',     // Rock Wool → 40.webp exists!
  82: 'require("../assets/materials/39.jpg")',      // PIR Board → XPS similar
  83: '"https://images.pexels.com/photos/5835360/pexels-photo-5835360.jpeg?w=500&h=400&auto=compress"', // Acoustic Foam
  92: 'require("../assets/materials/37.jpg")',      // Bituminous Primer → waterproofing

  // ── ROOFING ───────────────────────────────────────────────────────────────
  41: 'require("../assets/materials/41.jpg")',      // Sandwich Panel
  42: 'require("../assets/materials/42.jpg")',      // Corrugated Steel
  84: '"https://images.pexels.com/photos/1249610/pexels-photo-1249610.jpeg?w=500&h=400&auto=compress"', // Bitumen Felt Roll
  85: '"https://images.pexels.com/photos/534579/pexels-photo-534579.jpeg?w=500&h=400&auto=compress"',   // Clay Roof Tile
  86: 'require("../assets/materials/42.jpg")',      // Steel Metal Deck → corrugated steel

  // ── INFRASTRUCTURE ────────────────────────────────────────────────────────
  43: 'require("../assets/materials/43.jpg")',      // Asphalt (Road)
  87: 'require("../assets/materials/32.png")',      // Concrete Drainage Pipe → pipe

  // ── WOOD ──────────────────────────────────────────────────────────────────
  44: 'require("../assets/materials/44.jpg")',      // Formwork Plywood
  45: 'require("../assets/materials/45.jpg")',      // Timber Beam Pine
  46: 'require("../assets/materials/46.jpg")',      // MDF Board
  51: 'require("../assets/materials/51.jpg")',      // Wood Plank/Lumber
  52: 'require("../assets/materials/52.webp")',     // Laminate Flooring
  53: 'require("../assets/materials/53.jpg")',      // Particle Board
  54: 'require("../assets/materials/54.jpg")',      // Teak Wood
  55: 'require("../assets/materials/55.jpg")',      // Oak Hardwood

  // ── EQUIPMENT ─────────────────────────────────────────────────────────────
  48: 'require("../assets/materials/48.jpg")',      // Scaffolding
};

let data = fs.readFileSync('data/materials.js', 'utf8');

let fixedCount = 0;
let failedIds = [];

Object.entries(definitiveMap).forEach(([id, imageValue]) => {
  const idNum = parseInt(id);
  
  // Match this specific material block and replace its image line
  // Use a pattern that finds "id: N," then eventually finds "image: ..."
  // with any value (require or string URL)
  const pattern = new RegExp(
    '(id: ' + idNum + ',[\\s\\S]{0,1800}?)(image: (?:require\\("[^"]*"\\)|"[^"]*"))',
    'm'
  );
  
  if (pattern.test(data)) {
    data = data.replace(pattern, '$1image: ' + imageValue);
    fixedCount++;
  } else {
    failedIds.push(idNum);
    console.log('Could not fix ID', idNum);
  }
});

fs.writeFileSync('data/materials.js', data);
console.log('\n✅ Fixed', fixedCount, 'of', Object.keys(definitiveMap).length, 'materials');
if (failedIds.length > 0) {
  console.log('❌ Failed IDs:', failedIds.join(', '));
} else {
  console.log('✅ All materials fixed successfully!');
}
