const fs = require('fs');
const content = fs.readFileSync('pdf_content.txt', 'utf8');
const lines = content.split('\n');

console.log("Searching for 'image' or '.png' or 'website' in pdf_content.txt:");
lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    if (line.toLowerCase().includes('image') || line.toLowerCase().includes('.png') || line.toLowerCase().includes('.jpg')) {
        console.log(`${lineNum}: ${line.trim()}`);
    }
});
