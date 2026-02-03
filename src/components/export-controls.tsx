'use client';

import { Button } from '@/components/ui/button';
import { FileText, FileType } from 'lucide-react';

interface ExportControlsProps {
  title: string;
  content: string;
  fileName: string;
}

export function ExportControls({ title, content, fileName }: ExportControlsProps) {
  if (!content) {
    return null;
  }

  const generatePdf = async () => {
    const { jsPDF } = await import('jspdf');

    const pdf = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: 'a4'
    });

    const margin = 20;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const usableWidth = pageWidth - margin * 2;
    let y = margin;

    const addPageIfNeeded = (neededHeight: number) => {
      if (y + neededHeight > pageHeight - margin) {
        pdf.addPage();
        y = margin;
      }
    };

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(18);
    const titleLines = pdf.splitTextToSize(title, usableWidth);
    addPageIfNeeded(titleLines.length * 8 + 10);
    pdf.text(titleLines, pageWidth / 2, y, { align: 'center' });
    y += titleLines.length * 8 + 10;

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(12);
    
    const contentLines = content.split('\n');

    for (const line of contentLines) {
      let isHeading = false;
      let currentLine = line;

      if (currentLine.trim().startsWith('**') && currentLine.trim().endsWith('**')) {
         isHeading = true;
         currentLine = currentLine.replace(/\d+\.\s*/, '').replace(/\*\*/g, '').replace(/:$/, '').trim();
         pdf.setFont('helvetica', 'bold');
         pdf.setFontSize(14);
      }

      const textLines = pdf.splitTextToSize(currentLine, usableWidth);
      const neededHeight = textLines.length * 7 + (isHeading ? 5 : 2);
      addPageIfNeeded(neededHeight);
      pdf.text(textLines, margin, y);
      y += textLines.length * 7;
      
      if (isHeading) {
          y += 5; // Extra space after a heading
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(12);
      } else {
          y += 2;
      }
    }
    pdf.save(`${fileName}.pdf`);
  };

  const generateWord = async () => {
    const { Document, Packer, Paragraph, TextRun, AlignmentType } = await import('docx');
    const { saveAs } = await import('file-saver');

    const paragraphs: Paragraph[] = [];
    
    paragraphs.push(
      new Paragraph({
        children: [new TextRun({ text: title, bold: true, size: 36 })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 400 },
      })
    );

    content.split('\n').forEach(line => {
      if (line.trim().startsWith('**') && line.trim().endsWith('**')) {
        paragraphs.push(new Paragraph({
          children: [new TextRun({ text: line.replace(/\*\*/g, '').trim(), bold: true, size: 28 })],
          spacing: { before: 200, after: 200 },
        }));
      } else if (line.trim()) {
        paragraphs.push(new Paragraph({ 
          children: [new TextRun({text: line, size: 24})],
          spacing: { after: 100 } 
        }));
      } else {
        paragraphs.push(new Paragraph({ text: '' }));
      }
    });

    const doc = new Document({
      sections: [{
        children: paragraphs,
      }],
    });

    Packer.toBlob(doc).then(blob => {
      saveAs(blob, `${fileName}.docx`);
    });
  };

  return (
    <div className="flex items-center gap-4 mt-6">
      <Button onClick={generatePdf}>
        <FileText className="mr-2" /> Download PDF
      </Button>
      <Button onClick={generateWord} variant="outline">
        <FileType className="mr-2" /> Download Word
      </Button>
    </div>
  );
}
