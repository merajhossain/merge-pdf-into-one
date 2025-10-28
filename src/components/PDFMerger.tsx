import { useState } from "react";
import { PDFUploadZone } from "./PDFUploadZone";
import { PDFPreview } from "./PDFPreview";
import { Button } from "@/components/ui/button";
import { PDFDocument } from "pdf-lib";
import { FileDown, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export interface PDFFile {
  id: string;
  file: File;
  pages: PDFPage[];
}

export interface PDFPage {
  pageNumber: number;
  thumbnail: string;
  selected: boolean;
}

const PDFMerger = () => {
  const [pdfFiles, setPdfFiles] = useState<PDFFile[]>([]);
  const [isMerging, setIsMerging] = useState(false);

  const handleFilesAdded = async (files: File[]) => {
    const newPdfFiles: PDFFile[] = [];

    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pageCount = pdfDoc.getPageCount();

      const pages: PDFPage[] = Array.from({ length: pageCount }, (_, i) => ({
        pageNumber: i + 1,
        thumbnail: "",
        selected: true,
      }));

      newPdfFiles.push({
        id: Math.random().toString(36).substr(2, 9),
        file,
        pages,
      });
    }

    setPdfFiles((prev) => [...prev, ...newPdfFiles]);
    toast({
      title: "PDFs uploaded",
      description: `${files.length} PDF file(s) added successfully`,
    });
  };

  const handleTogglePage = (fileId: string, pageNumber: number) => {
    setPdfFiles((prev) =>
      prev.map((pdfFile) =>
        pdfFile.id === fileId
          ? {
              ...pdfFile,
              pages: pdfFile.pages.map((page) =>
                page.pageNumber === pageNumber
                  ? { ...page, selected: !page.selected }
                  : page
              ),
            }
          : pdfFile
      )
    );
  };

  const handleRemovePDF = (fileId: string) => {
    setPdfFiles((prev) => prev.filter((pdf) => pdf.id !== fileId));
  };

  const handleMergePDFs = async () => {
    const selectedPages = pdfFiles.flatMap((pdfFile) =>
      pdfFile.pages.filter((page) => page.selected).map((page) => ({
        file: pdfFile.file,
        pageNumber: page.pageNumber,
      }))
    );

    if (selectedPages.length === 0) {
      toast({
        title: "No pages selected",
        description: "Please select at least one page to merge",
        variant: "destructive",
      });
      return;
    }

    setIsMerging(true);

    try {
      const mergedPdf = await PDFDocument.create();

      for (const { file, pageNumber } of selectedPages) {
        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const [copiedPage] = await mergedPdf.copyPages(pdfDoc, [pageNumber - 1]);
        mergedPdf.addPage(copiedPage);
      }

      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([new Uint8Array(mergedPdfBytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `merged-${Date.now()}.pdf`;
      link.click();
      URL.revokeObjectURL(url);

      toast({
        title: "Success!",
        description: `Merged ${selectedPages.length} page(s) into one PDF`,
      });
    } catch (error) {
      console.error("Error merging PDFs:", error);
      toast({
        title: "Merge failed",
        description: "An error occurred while merging the PDFs",
        variant: "destructive",
      });
    } finally {
      setIsMerging(false);
    }
  };

  const handleClearAll = () => {
    setPdfFiles([]);
  };

  const selectedPageCount = pdfFiles.reduce(
    (total, pdfFile) =>
      total + pdfFile.pages.filter((page) => page.selected).length,
    0
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-foreground">PDF Page Merger</h1>
          <p className="text-muted-foreground mt-2">
            Upload PDFs, select specific pages, and merge them into one document
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {pdfFiles.length === 0 ? (
          <PDFUploadZone onFilesAdded={handleFilesAdded} />
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <p className="text-sm text-muted-foreground">
                  {pdfFiles.length} PDF file(s) • {selectedPageCount} page(s)
                  selected
                </p>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={handleClearAll}>
                  Clear All
                </Button>
                <PDFUploadZone onFilesAdded={handleFilesAdded} asButton />
              </div>
            </div>

            <div className="space-y-6">
              {pdfFiles.map((pdfFile) => (
                <PDFPreview
                  key={pdfFile.id}
                  pdfFile={pdfFile}
                  onTogglePage={handleTogglePage}
                  onRemove={handleRemovePDF}
                />
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <Button
                size="lg"
                onClick={handleMergePDFs}
                disabled={isMerging || selectedPageCount === 0}
                className="px-8 shadow-glow"
              >
                {isMerging ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Merging...
                  </>
                ) : (
                  <>
                    <FileDown className="mr-2 h-5 w-5" />
                    Merge {selectedPageCount} Page(s)
                  </>
                )}
              </Button>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default PDFMerger;
