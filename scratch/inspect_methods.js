const pdf = require('pdf-parse');
const instance = new pdf.PDFParse({ data: Buffer.from([]) });
console.log("getText definition:", instance.getText.toString());
