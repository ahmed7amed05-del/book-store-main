const fs = require('fs');
const html = fs.readFileSync('../html/project_documentation.html', 'utf8');
const lines = html.split('\n');

console.log("Searching for team-table in project_documentation.html:");
let foundIdx = -1;
lines.forEach((line, idx) => {
    if (line.includes('team-table') || line.includes('Team Members')) {
        console.log(`Line ${idx+1}: ${line.trim()}`);
        if (foundIdx === -1 && line.includes('team-table')) foundIdx = idx;
    }
});

if (foundIdx !== -1) {
    console.log("\nPrinting 25 lines starting from line", foundIdx + 1);
    for (let i = foundIdx; i < foundIdx + 25; i++) {
        if (lines[i]) console.log(`${i+1}: ${lines[i].trim()}`);
    }
}
