const fs = require('fs');

// Read the current materials.js
let data = fs.readFileSync('data/materials.js', 'utf8');

// Strategy: Use m_ prefix images (m_1.jpg through m_56.jpg) for materials
// that are currently sharing images. Map each material ID to a unique m_ image.

// First, let's extract all current image assignments
const idImagePairs = [];
const regex = /id: (\d+),[\s\S]{0,1500}?image: require\("\.\.\/assets\/materials\/([^"]+)"\)/gm;
let match;
while ((match = regex.exec(data)) !== null) {
  idImagePairs.push({ id: parseInt(match[1]), image: match[2], index: match.index });
}

console.log('Total materials:', idImagePairs.length);

// Count image usage
const imageUsage = {};
idImagePairs.forEach(pair => {
  if (!imageUsage[pair.image]) imageUsage[pair.image] = [];
  imageUsage[pair.image].push(pair.id);
});

// Find duplicates
const duplicates = Object.entries(imageUsage).filter(([img, ids]) => ids.length > 1);
console.log('Images used by multiple materials:', duplicates.length);
duplicates.forEach(([img, ids]) => console.log(' ', img, '->', ids.join(', ')));

// Available m_ images (m_1.jpg to m_56.jpg)
const mImages = [];
for (let i = 1; i <= 56; i++) {
  mImages.push(`m_${i}.jpg`);
}

// Assign unique m_ images to duplicate materials
// Keep the first occurrence of each image, replace subsequent ones
const assignedImages = new Set();
idImagePairs.forEach(pair => {
  if (!assignedImages.has(pair.image)) {
    assignedImages.add(pair.image);
  }
});

// For each duplicate group, reassign all but the first to unique m_ images
let mImageIndex = 0;
const reassignments = []; // { id, newImage }

duplicates.forEach(([img, ids]) => {
  // Keep first id with original image, reassign the rest
  ids.slice(1).forEach(id => {
    // Find an unused m_ image
    while (mImageIndex < mImages.length && (assignedImages.has(mImages[mImageIndex]))) {
      mImageIndex++;
    }
    if (mImageIndex < mImages.length) {
      reassignments.push({ id, newImage: mImages[mImageIndex] });
      assignedImages.add(mImages[mImageIndex]);
      mImageIndex++;
    }
  });
});

console.log('\nReassignments to make:', reassignments.length);
reassignments.forEach(r => console.log(' ID', r.id, '->', r.newImage));

// Apply reassignments
reassignments.forEach(({ id, newImage }) => {
  // Replace the image for this specific material ID
  // Match: id: <id>, ... image: require("../assets/materials/<anything>")
  // But we need to be careful about the range - use a non-greedy match
  const pattern = new RegExp(
    '(id: ' + id + ',[\\s\\S]{0,1500}?image: )require\\("[^"]+materials/[^"]+?"\\)',
    'm'
  );
  
  if (pattern.test(data)) {
    data = data.replace(pattern, '$1require("../assets/materials/' + newImage + '")');
    console.log('Fixed ID', id, '->', newImage);
  } else {
    console.log('FAILED to fix ID', id);
  }
});

fs.writeFileSync('data/materials.js', data);
console.log('\nAll done!');
