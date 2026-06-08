const fs = require('fs');
const pdf = require('pdf-parse');

async function main() {
    let dataBuffer = fs.readFileSync('../دار النور .pdf');
    const parser = new pdf.PDFParse({ data: dataBuffer });
    const result = await parser.getText();
    fs.writeFileSync('pdf_content.txt', result.text);
    console.log("PDF parsed successfully. Total pages:", result.total);
}

main().catch(err => {
    console.error("Error parsing PDF:", err);
});
