'use client';

import { jsPDF } from 'jspdf';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

interface PdfDisplayProps {
  title: string;
  content: string | string[];
  isLoading: boolean;
  fileName: string;
}

export function PdfDisplay({ title, content, isLoading, fileName }: PdfDisplayProps) {
  const [pdfDataUri, setPdfDataUri] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && content && content.length > 0) {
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

      // Add Title
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(18);
      const titleLines = pdf.splitTextToSize(title, usableWidth);
      addPageIfNeeded(titleLines.length * 8 + 10);
      pdf.text(titleLines, pageWidth / 2, y, { align: 'center' });
      y += titleLines.length * 8 + 10;

      // Add Content
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(12);
      
      const contentLines = Array.isArray(content) ? content : content.split('\n');

      for (const line of contentLines) {
        let isHeading = false;
        let currentLine = line;

        // Simple check for headings (e.g., **Title:** or 1. **Title**:)
        if (currentLine.includes('**')) {
           isHeading = true;
           currentLine = currentLine.replace(/\d+\.\s*/, '').replace(/\*\*/g, '').replace(/:$/, '');
           pdf.setFont('helvetica', 'bold');
           pdf.setFontSize(14);
        }

        const textLines = pdf.splitTextToSize(currentLine, usableWidth);
        addPageIfNeeded((textLines.length * 7) + (isHeading ? 5 : 0));
        pdf.text(textLines, margin, y);
        y += textLines.length * 7;
        
        if (isHeading) {
            y += 5; // Extra space after a heading
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(12);
        }
      }

      setPdfDataUri(pdf.output('datauristring'));
    } else if (!isLoading) {
      setPdfDataUri(null);
    }
  }, [title, content, isLoading]);

  if (isLoading) {
    return (
      <div className="space-y-4 p-4 border rounded-md min-h-[490px] flex flex-col items-center justify-center">
          <Skeleton className="h-8 w-3/4 mb-4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <p className="text-muted-foreground mt-4">Generating PDF...</p>
      </div>
    );
  }

  if (!pdfDataUri) {
      return (
          <div className="text-center text-muted-foreground min-h-[490px] flex items-center justify-center border rounded-md">
              <p>Generated PDF will appear here.</p>
          </div>
      )
  }

  return (
    <div className="space-y-4">
      <Button asChild>
        <a href={pdfDataUri} download={`${fileName}.pdf`}>
          <Download className="mr-2 h-4 w-4" />
          Download PDF
        </a>
      </Button>
      <div className="border rounded-md overflow-hidden">
        <iframe src={pdfDataUri} className="w-full h-[600px]" title={title} />
      </div>
    </div>
  );
}
