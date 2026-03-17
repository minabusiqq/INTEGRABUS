// /lib/print-utils.ts
import { useRef } from 'react';

// Simple utility functions for printing

/**
 * Opens a new window and prints the given HTML content.
 */
export const printHTMLContent = (htmlContent: string, title: string = 'Checklist'): void => {
  if (typeof window === 'undefined') return;

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow pop-ups to print.');
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head><title>${title}</title></head>
      <body>${htmlContent}</body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 500);
};

/**
 * Basic function to handle checklist printing.
 * Uses the browser's native print function for the current page.
 */
export const handlePrintChecklist = (): void => {
  if (typeof window !== 'undefined') {
    window.print();
  }
};

export const useReactToPrint = () => {
    const contentRef = useRef<HTMLDivElement>(null);
    
    const handlePrint = () => {
      if (typeof window !== 'undefined') {
        window.print();
      }
    };
  
    return { handlePrint, contentRef };
};


// Export a default object for convenience (optional)
export default {
  printHTMLContent,
  handlePrintChecklist,
  useReactToPrint
};
