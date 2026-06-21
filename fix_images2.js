const fs = require('fs');

// Map each material ID to the most appropriate local image
// Based on what images exist in assets/materials/
const imageMap = {
  // Already have correct images (1-46 range, keep existing)
  // Fix all the ones using 1.jpg incorrectly:
  
  // Wood/Laminate - use wood related images
  52: '52.webp',   // Laminate Flooring -> use existing webp
  
  // Wire Mesh -> use rebar image
  47: '6.jpg',     // Wire Mesh -> steel/rebar
  
  // Ceiling T-Grid -> use drywall/gypsum
  49: '24.jpg',    // T-Grid ceiling -> gypsum board
  
  // Lime (Kilsa) -> use cement image (closest)
  57: '4.png',     // Lime -> gypsum/powder (closest available)
  
  // Wall Putty -> use paint image 
  58: '25.jpg',    // Wall Putty -> paint bucket
  
  // Tile Grout -> use tile image
  59: '19.jpg',    // Tile Grout -> ceramic tiles
  
  // Steel Hollow Section -> use steel/rebar
  60: '8.jpg',     // Steel Hollow Section -> angle bar (steel)
  
  // Steel Flat Bar -> use structural steel
  61: '7.jpg',     // Steel Flat Bar -> I-beam
  
  // Prestressed Hollow Core Slab -> use concrete
  62: '17.jpg',    // Hollow Core Slab -> concrete
  
  // Hollow Clay Brick -> use red brick
  63: '11.jpg',    // Hollow Clay Brick -> red brick
  
  // Interlocking Paving Blocks -> use concrete block
  64: '9.jpg',     // Interlocking Paving -> concrete block
  
  // Curbstone -> use concrete block
  65: '9.jpg',     // Curbstone -> concrete block... use 10
  
  // Ceramic Wall Tiles -> use floor tiles (different view)
  66: '20.jpg',    // Wall Tiles -> porcelain tiles
  
  // Mosaic Tiles -> use ceramic floor tiles
  67: '19.jpg',    // Mosaic -> ceramic (closest)
  
  // Gypsum Cornice -> use gypsum board
  68: '24.jpg',    // Cornice -> gypsum board
  
  // Floor Screed -> use concrete/sand
  69: '15.jpg',    // Floor Screed -> sand (mixed material)
  
  // Anti-Slip Floor Tiles -> use ceramic tiles
  70: '19.jpg',    // Anti-Slip -> ceramic tiles
  
  // Silicone Sealant -> use waterproofing membrane
  71: '37.jpg',    // Silicone -> waterproofing
  
  // EIFS / External Render -> use EPS insulation
  72: '38.jpg',    // EIFS -> EPS insulation
  
  // HDPE Water Pipe -> use PVC pipe
  73: '32.png',    // HDPE pipe -> PVC pipe
  
  // Copper Water Pipe -> use PPR pipe
  74: '33.jpg',    // Copper pipe -> PPR pipe
  
  // Sanitary Ware - Toilet -> use water tank (closest plumbing)
  75: '50.jpg',    // Toilet -> epoxy floor (use different)
  
  // Washbasin -> use water tank image
  76: '33.jpg',    // Washbasin -> PPR pipe (plumbing)
  
  // Water Heater -> use generator/electrical
  77: '35.jpg',    // Boiler -> electrical cable
  
  // PVC Conduit -> use PVC pipe
  78: '32.png',    // Conduit -> PVC pipe
  
  // Distribution Board -> use electrical cable
  79: '36.jpg',    // DB -> electrical cable 4mm
  
  // LED Panel -> use electrical cable
  80: '35.jpg',    // LED Panel -> cable (closest)
  
  // 6mm Cable -> use 4mm cable
  81: '36.jpg',    // 6mm cable -> 4mm cable (similar)
  
  // PIR Insulation Board -> use XPS board
  82: '39.jpg',    // PIR -> XPS insulation
  
  // Acoustic Foam -> use rock wool
  83: '38.jpg',    // Acoustic foam -> EPS/insulation
  
  // Bitumen Felt Roll -> use waterproofing
  84: '37.jpg',    // Bitumen felt -> waterproofing membrane
  
  // Clay Roof Tile -> use corrugated steel sheet
  85: '42.jpg',    // Clay tile -> corrugated sheet (roofing)
  
  // Steel Metal Deck -> use sandwich panel
  86: '41.jpg',    // Metal deck -> sandwich panel
  
  // Concrete Drainage Pipe -> use PVC pipe
  87: '32.png',    // Drainage pipe -> PVC
  
  // Cement Plaster/Mortar -> use cement
  88: '3.jpg',     // Cement plaster -> SRC cement
  
  // Generator -> use electrical cable
  89: '36.jpg',    // Generator -> electrical
  
  // ACP Panel -> use sandwich panel
  90: '41.jpg',    // ACP -> sandwich panel (closest)
  
  // Curtain Wall Glass -> use float glass
  91: '29.jpg',    // Curtain wall -> glass
  
  // Bituminous Primer -> use waterproofing
  92: '37.jpg',    // Bitumen primer -> waterproofing
  
  // Stainless Steel Handrail -> use steel angle bar
  93: '8.jpg',     // Handrail -> steel
};

let data = fs.readFileSync('data/materials.js', 'utf8');

Object.entries(imageMap).forEach(([id, img]) => {
  // Match "id: 52," followed eventually by "image: require("../assets/materials/1.jpg")"
  // within the same object block
  const idNum = parseInt(id);
  const regex = new RegExp('(id: ' + idNum + ',[\\s\\S]{0,800}?image: )require\\("[^"]+/1\\.jpg"\\)', 'm');
  
  if (regex.test(data)) {
    data = data.replace(regex, '$1require("../assets/materials/' + img + '")');
    console.log('Fixed ID ' + idNum + ' -> ' + img);
  } else {
    console.log('Pattern not found for ID ' + idNum + ' (may already be fixed or different image)');
  }
});

// Also fix the duplicate pattern for IDs using 9.jpg for curbstone (65 should use a different image)
// Curbstone - use interlocking blocks (9.jpg is already used for concrete block id:9)
// Let's check if 65 and 64 both use 9.jpg - differentiate 65 to use 10.jpg
data = data.replace(/(id: 65,[\s\S]{0,800}?image: )require\("[^"]+\/9\.jpg"\)/, '$1require("../assets/materials/10.jpg")');

fs.writeFileSync('data/materials.js', data);
console.log('\nDone! All images updated.');
