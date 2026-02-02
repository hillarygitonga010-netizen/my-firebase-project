"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { generateLabReportFromPhoto } from "@/ai/flows/generate-lab-report-from-photo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, FileImage, Loader2, Wand2 } from "lucide-react";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";

export default function LabReportGeneratorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [report, setReport] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      setFile(selectedFile);
      const previewUrl = URL.createObjectURL(selectedFile);
      setPreview(previewUrl);
      setReport("");
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: false,
  });

  const handleGenerateReport = async () => {
    if (!file) {
      toast({
        title: "No file selected",
        description: "Please upload an image of your lab notes.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setReport("");

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64File = reader.result as string;
        const result = await generateLabReportFromPhoto({ photoDataUri: base64File });
        setReport(result.labReport);
      };
      reader.onerror = (error) => {
        console.error("FileReader error:", error);
        toast({
          title: "Error reading file",
          description: "Could not read the selected file. Please try again.",
          variant: "destructive",
        });
        setIsLoading(false);
      };
    } catch (error) {
      console.error("Error generating report:", error);
      toast({
        title: "Generation Failed",
        description: "An error occurred while generating the lab report.",
        variant: "destructive",
      });
      setIsLoading(false);
    } finally {
        // A small delay to let the UI update before setting loading to false
        setTimeout(() => setIsLoading(false), 500);
    }
  };

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-headline font-bold">Lab Report Generator</h1>
        <p className="text-muted-foreground">
          Upload a photo of your lab notes to instantly generate a professional report.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>1. Upload Your Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                isDragActive ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
              }`}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <UploadCloud className="h-12 w-12" />
                {isDragActive ? (
                  <p>Drop the image here...</p>
                ) : (
                  <p>Drag & drop an image, or click to select</p>
                )}
              </div>
            </div>

            {preview && file && (
              <div className="mt-4">
                <h3 className="font-semibold mb-2">Selected Image:</h3>
                <div className="flex items-center gap-4 p-2 border rounded-lg">
                  <Image
                    src={preview}
                    alt="Preview"
                    width={80}
                    height={80}
                    className="rounded-md object-cover"
                  />
                  <div className="text-sm">
                    <p className="font-medium">{file.name}</p>
                    <p className="text-muted-foreground">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            <Button
                onClick={handleGenerateReport}
                disabled={!file || isLoading}
                className="w-full mt-6"
                size="lg"
            >
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <Wand2 className="mr-2 h-4 w-4" />
                )}
                Generate Report
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>2. Generated Report</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
                <div className="space-y-4">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-1/2" />
                    <div className="pt-4 space-y-2">
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-20 w-full" />
                    </div>
                </div>
            ) : (
              <Textarea
                value={report}
                readOnly
                placeholder="Your generated lab report will appear here..."
                className="min-h-[400px] text-base"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
