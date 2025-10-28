import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, FilePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

interface PDFUploadZoneProps {
  onFilesAdded: (files: File[]) => void;
  asButton?: boolean;
}

export const PDFUploadZone = ({ onFilesAdded, asButton }: PDFUploadZoneProps) => {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const pdfFiles = acceptedFiles.filter(
        (file) => file.type === "application/pdf"
      );

      if (pdfFiles.length === 0) {
        toast({
          title: "Invalid files",
          description: "Please upload only PDF files",
          variant: "destructive",
        });
        return;
      }

      if (pdfFiles.length !== acceptedFiles.length) {
        toast({
          title: "Some files skipped",
          description: "Only PDF files are accepted",
          variant: "destructive",
        });
      }

      onFilesAdded(pdfFiles);
    },
    [onFilesAdded]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
    },
    multiple: true,
  });

  if (asButton) {
    return (
      <div {...getRootProps()}>
        <input {...getInputProps()} />
        <Button variant="outline">
          <FilePlus className="mr-2 h-4 w-4" />
          Add More PDFs
        </Button>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`
        flex min-h-[400px] cursor-pointer flex-col items-center justify-center
        rounded-lg border-2 border-dashed border-border bg-card p-12
        transition-all duration-200
        ${
          isDragActive
            ? "border-primary bg-primary/5 shadow-glow"
            : "hover:border-primary/50 hover:bg-muted/50"
        }
      `}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="rounded-full bg-primary/10 p-6">
          <Upload
            className={`h-12 w-12 ${
              isDragActive ? "text-primary" : "text-muted-foreground"
            }`}
          />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-semibold text-foreground">
            {isDragActive ? "Drop your PDFs here" : "Upload PDF files"}
          </h3>
          <p className="text-sm text-muted-foreground">
            Drag and drop PDF files here, or click to browse
          </p>
        </div>
        <Button variant="secondary" className="mt-4">
          Choose Files
        </Button>
      </div>
    </div>
  );
};
