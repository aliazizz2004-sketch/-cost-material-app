const fs = require('fs');

const mappings = [
  { id: 5, replacement: '19.jpg' },
  { id: 34, replacement: '32.png' },
  { id: 40, replacement: '38.jpg' },
  { id: 85, replacement: '11.jpg' },
  { id: 86, replacement: '42.jpg' },
  { id: 87, replacement: '32.png' },
  { id: 88, replacement: '1.jpg' },
  { id: 89, replacement: '35.jpg' },
  { id: 90, replacement: '41.jpg' },
  { id: 91, replacement: '29.jpg' },
  { id: 92, replacement: '37.jpg' },
  { id: 93, replacement: '8.jpg' }
];

let finalData = fs.readFileSync('data/materials.js', 'utf8');
mappings.forEach(m => {
  const regex = new RegExp('id: ' + m.id + ',[\\s\\S]*?image: "https:\\/\\/images\\.unsplash\\.com[^"]+",');
  finalData = finalData.replace(regex, (match) => {
    return match.replace(/image: "https:\/\/images\.unsplash\.com[^"]+",/, 'image: require("../assets/materials/' + m.replacement + '"),');
  });
});

finalData = finalData.replace(/image: "https:\/\/images\.unsplash\.com[^"]+",/g, 'image: require("../assets/materials/1.jpg"),');

fs.writeFileSync('data/materials.js', finalData);
console.log('Images replaced successfully!');
