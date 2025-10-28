import { useEffect, useState } from "react";
import { PDFFile } from "./PDFMerger";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { X, FileText } from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";

// Set worker source
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

interface PDFPreviewProps {
  pdfFile: PDFFile;
  onTogglePage: (fileId: string, pageNumber: number) => void;
  onRemove: (fileId: string) => void;
}

export const PDFPreview = ({
  pdfFile,
  onTogglePage,
  onRemove,
}: PDFPreviewProps) => {
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const generateThumbnails = async () => {
      try {
        const arrayBuffer = await pdfFile.file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const thumbs: string[] = [];

        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 0.5 });

          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");
          canvas.height = viewport.height;
          canvas.width = viewport.width;

          if (context) {
            const renderContext: any = {
              canvasContext: context,
              viewport: viewport,
            };
            await page.render(renderContext).promise;

            thumbs.push(canvas.toDataURL());
          }
        }

        setThumbnails(thumbs);
        setIsLoading(false);
      } catch (error) {
        console.error("Error generating thumbnails:", error);
        setIsLoading(false);
      }
    };

    generateThumbnails();
  }, [pdfFile.file]);

  const selectedCount = pdfFile.pages.filter((p) => p.selected).length;

  return (
    <Card className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <FileText className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{pdfFile.file.name}</h3>
            <p className="text-sm text-muted-foreground">
              {pdfFile.pages.length} page(s) • {selectedCount} selected
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onRemove(pdfFile.id)}
          className="hover:bg-destructive/10 hover:text-destructive"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-sm text-muted-foreground">Generating previews...</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {pdfFile.pages.map((page, index) => (
            <div
              key={page.pageNumber}
              className="group relative cursor-pointer"
              onClick={() => onTogglePage(pdfFile.id, page.pageNumber)}
            >
              <div
                className={`
                  overflow-hidden rounded-lg border-2 transition-all duration-200
                  ${
                    page.selected
                      ? "border-primary shadow-md ring-2 ring-primary/20"
                      : "border-border hover:border-primary/50"
                  }
                `}
              >
                <div className="relative aspect-[3/4] bg-muted">
                  {thumbnails[index] ? (
                    <img
                      src={thumbnails[index]}
                      alt={`Page ${page.pageNumber}`}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <FileText className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute left-2 top-2">
                    <Checkbox
                      checked={page.selected}
                      onCheckedChange={() =>
                        onTogglePage(pdfFile.id, page.pageNumber)
                      }
                      className="bg-background shadow-md"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                </div>
              </div>
              <p className="mt-1 text-center text-xs text-muted-foreground">
                Page {page.pageNumber}
              </p>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};
