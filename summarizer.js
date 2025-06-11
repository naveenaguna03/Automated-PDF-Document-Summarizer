
const { Document, Packer, Paragraph, TextRun } = require('docx');
const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
// Function to read text files
function readTextFile(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

// Function to read PDF files
async function readPDF(filePath) {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdfParse(dataBuffer);
  return data.text;
}

// Simple text summarization (taking the first 5 lines)
function summarizeText(text) {
  const lines = text.split('\n').filter(line => line.trim() !== '');
  return lines.slice(0, 5).join('\n');
}

// Save the summary to a DOCX file


function saveSummaryToDocx(folderName, fileSummaries, outputPath) {
  const doc = new Document({
    creator: "Summarizer App",
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: folderName,
            heading: 'Title',
          }),
          ...Object.entries(fileSummaries).flatMap(([fileName, summary]) => [
            new Paragraph({
              children: [new TextRun({ text: `\n${fileName}`, bold: true, size: 24 })],
            }),
            new Paragraph(summary),
          ]),
        ],
      },
    ],
  });

  Packer.toBuffer(doc).then((buffer) => {
    fs.writeFileSync(outputPath, buffer);
    console.log(`📄 Summary saved to: ${outputPath}`);
  }).catch((err) => {
    console.error("❌ Error writing to DOCX:", err);
  });
}


// Main function to process the files
async function processFolder(folderPath, outputPath) {
  const folderName = path.basename(folderPath);
  const fileSummaries = {};

  const files = fs.readdirSync(folderPath);

  for (const file of files) {
    const filePath = path.join(folderPath, file);
    const ext = path.extname(file).toLowerCase();

    let text = '';

    if (ext === '.pdf') {
      text = await readPDF(filePath);
    } else if (ext === '.txt') {
      text = readTextFile(filePath);
    }

    if (text.trim()) {
      fileSummaries[file] = summarizeText(text);
    }
  }

  if (Object.keys(fileSummaries).length > 0) {
    saveSummaryToDocx(folderName, fileSummaries, outputPath);
  } else {
    console.log('No valid content found to summarize.');
  }
}

const inputFolder = 'D:\\gigi\\myfold_aka_caseid';
const outputPath = "D:\\gigi\\summary_output\\summary.docx";
saveSummaryToDocx("My Folder", { "file1.txt": "This is a sample summary." }, outputPath);


processFolder(inputFolder, outputPath);
