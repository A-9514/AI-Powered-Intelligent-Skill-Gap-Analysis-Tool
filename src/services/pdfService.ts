import * as pdfjsLib from 'pdfjs-dist';

// Configure worker using a more stable CDN approach
const PDFJS_VERSION = '4.10.38'; // Hardcode to match package.json if needed
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/pdf.worker.min.mjs`;

export async function extractTextFromPDF(file: File): Promise<string> {
  try {
    console.log("Reading file as ArrayBuffer...");
    const arrayBuffer = await file.arrayBuffer();
    
    console.log("Loading PDF document...");
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    console.log(`PDF loaded. Pages: ${pdf.numPages}`);
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(' ');
        fullText += pageText + '\n';
        console.log(`Extracted page ${i}/${pdf.numPages}`);
    }
    
    return fullText;
  } catch (error) {
    console.error("PDF Extraction error:", error);
    throw new Error("Failed to extract text from PDF. Please ensure the file is a valid PDF and not password protected.");
  }
}
