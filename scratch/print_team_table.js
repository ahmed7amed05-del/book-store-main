const fs = require('fs');
const html = fs.readFileSync('../html/project_documentation.html', 'utf8');
const lines = html.split('\n');

console.log("Team table section:");
for (let i = 303; i < 345; i++) {
    if (lines[i]) {
        console.log(`${i+1}: ${lines[i]}`);
    }
}
