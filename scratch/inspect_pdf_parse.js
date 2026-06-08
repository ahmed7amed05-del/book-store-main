const pdf = require('pdf-parse');
const constructorStr = pdf.PDFParse.toString();
console.log("PDFParse class methods and constructor:");
console.log(constructorStr.slice(0, 1000));
