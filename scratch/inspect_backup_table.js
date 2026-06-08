const fs = require('fs');
const html = fs.readFileSync('../html/project_documentation_backup.html', 'utf8');
const lines = html.split('\n');

console.log("Team table in backup:");
const tableStart = html.indexOf('<table class="team-table">');
const tableEnd = html.indexOf('</table>', tableStart) + 8;
console.log(html.substring(tableStart, tableEnd + 150));
