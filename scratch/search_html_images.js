const fs = require('fs');
const content = fs.readFileSync('../html/project_documentation.html', 'utf8');
const lines = content.split('\n');

console.log("Searching for image references in project_documentation.html:");
lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    if (line.includes('<img') || line.includes('image')) {
        console.log(`${lineNum}: ${line.trim()}`);
    }
});
