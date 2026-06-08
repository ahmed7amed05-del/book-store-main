const fs = require('fs');
const html = fs.readFileSync('../html/project_documentation.html', 'utf8');
const lines = html.split('\n');

console.log("Lines 235 to 300 of project_documentation.html:");
for (let i = 234; i < 300; i++) {
    if (lines[i]) {
        console.log(`${i+1}: ${lines[i].trim()}`);
    }
}
