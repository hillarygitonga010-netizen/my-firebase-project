"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { generateLabReport } from "@/ai/flows/generate-lab-report";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, FileImage, Loader2, Wand2, FileText, Type, History } from "lucide-react";
import Image from "next/image";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { GenerateLabReportInput } from "@/ai/flows/generate-lab-report";
import { ExportControls } from "@/components/export-controls";
import { Skeleton } from "@/components/ui/skeleton";
import { getFunctions, httpsCallable } from "firebase/functions";

type InputType = "text" | "image" | "pdf";

export default function LabReportGeneratorPage() {
  const [inputType, setInputType] = useState<InputType>("image");
  const [textInput, setTextInput] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [currentReport, setCurrentReport] = useState<string>("");
  const [previousReport, setPreviousReport] = useState<string | null>(null);
  const [showingPrevious, setShowingPrevious] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();

  const useTrial = async () => {
    const useTrialFn = httpsCallable(getFunctions(), 'useTrial');
    try {
      await useTrialFn();
      return true;
    } catch (error: any) {
      toast({
        title: "Out of Trials",
        description: error.message || "You have no more trials for today.",
        variant: "destructive",
      });
      return false;
    }
  };

  const resetState = () => {
    setFile(null);
    setPreview(null);
    setTextInput("");
    setCurrentReport("");
    setPreviousReport(null);
    setShowingPrevious(false);
  };
  
  const onTabChange = (value: string) => {
    setInputType(value as InputType);
    resetState();
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      setFile(selectedFile);
      setCurrentReport("");
      setPreviousReport(null);
      setShowingPrevious(false);
      if (selectedFile.type.startsWith("image/")) {
        const previewUrl = URL.createObjectURL(selectedFile);
        setPreview(previewUrl);
      } else {
        setPreview(null);
      }
    }
  }, []);

  const { getRootProps: getImageRootProps, getInputProps: getImageInputProps, isDragActive: isImageDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: false,
  });

  const { getRootProps: getPdfRootProps, getInputProps: getPdfInputProps, isDragActive: isPdfDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [] },
    multiple: false,
  });

  const handleGenerateReport = async () => {
    let hasInput = false;
    if (inputType === "text") {
      if (textInput.trim()) hasInput = true;
    } else {
      if (file) hasInput = true;
    }

    if (!hasInput) {
        toast({ title: "No input provided", description: "Please provide your lab notes in one of the formats.", variant: "destructive" });
        return;
    }
    
    const hasTrial = await useTrial();
    if (!hasTrial) {
        return;
    }

    setIsLoading(true);
    if(currentReport) {
        setPreviousReport(currentReport);
    }
    setShowingPrevious(false);
    setCurrentReport("");

    try {
      if (inputType === "text") {
        const result = await generateLabReport({ text: textInput });
        setCurrentReport(result.labReport);
        setIsLoading(false);
      } else if (file) {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
          try {
            const base64File = reader.result as string;
            let input: GenerateLabReportInput = {};
            if (inputType === 'image') {
              input.photoDataUri = base64File;
            } else if (inputType === 'pdf') {
              input.pdfDataUri = base64File;
            }
            const result = await generateLabReport(input);
            setCurrentReport(result.labReport);
          } catch(e) {
            console.error("Error generating report:", e);
            toast({ title: "Generation Failed", description: "An error occurred while generating the lab report.", variant: "destructive" });
          } finally {
            setIsLoading(false);
          }
        };
        reader.onerror = (error) => {
          console.error("FileReader error:", error);
          toast({ title: "Error reading file", description: "Could not read the selected file.", variant: "destructive" });
          setIsLoading(false);
        };
      }
    } catch (error) {
      console.error("Error generating report:", error);
      toast({ title: "Generation Failed", description: "An error occurred while generating the lab report.", variant: "destructive" });
      setIsLoading(false);
    }
  };

  const toggleHistoryView = () => {
      if (previousReport) {
          setShowingPrevious(prev => !prev);
      }
  }

  const displayedReport = showingPrevious ? previousReport : currentReport;

  const isButtonDisabled = isLoading || (inputType === 'text' && !textInput.trim()) || (inputType !== 'text' && !file);

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-headline font-bold">Lab Report Generator</h1>
        <p className="text-muted-foreground">
          Generate a professional report from your notes in any format.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>1. Provide Your Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={inputType} onValueChange={onTabChange} className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="image"><FileImage className="mr-2 h-4 w-4"/> Image</TabsTrigger>
                <TabsTrigger value="pdf"><FileText className="mr-2 h-4 w-4"/> PDF</TabsTrigger>
                <TabsTrigger value="text"><Type className="mr-2 h-4 w-4"/> Text</TabsTrigger>
              </TabsList>
              <TabsContent value="image" className="mt-4">
                 <div
                  {...getImageRootProps()}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                    isImageDragActive ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                  }`}
                >
                  <input {...getImageInputProps()} />
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <UploadCloud className="h-12 w-12" />
                    <p>Drag & drop an image, or click to select</p>
                  </div>
                </div>
                {preview && file && file.type.startsWith("image/") && (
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
              </TabsContent>
              <TabsContent value="pdf" className="mt-4">
                <div
                    {...getPdfRootProps()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                        isPdfDragActive ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                    }`}
                    >
                    <input {...getPdfInputProps()} />
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <UploadCloud className="h-12 w-12" />
                        <p>Drag & drop a PDF, or click to select</p>
                    </div>
                </div>
                {file && file.type === "application/pdf" && (
                    <div className="mt-4">
                        <h3 className="font-semibold mb-2">Selected PDF:</h3>
                        <div className="flex items-center gap-4 p-2 border rounded-lg">
                        <FileText className="h-10 w-10 text-primary" />
                        <div className="text-sm">
                            <p className="font-medium">{file.name}</p>
                            <p className="text-muted-foreground">
                            {(file.size / 1024).toFixed(2)} KB
                            </p>
                        </div>
                        </div>
                    </div>
                )}
              </TabsContent>
              <TabsContent value="text" className="mt-4">
                <Textarea
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Paste or type your lab notes here..."
                    className="min-h-[265px] text-base"
                />
              </TabsContent>
            </Tabs>
            
            <Button
                onClick={handleGenerateReport}
                disabled={isButtonDisabled}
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
            <div className="flex justify-between items-start">
                <div className="space-y-1.5">
                    <CardTitle>2. Generated Report</CardTitle>
                    <CardDescription>Your generated report is displayed below.</CardDescription>
                </div>
                {previousReport && (
                    <Button variant="outline" size="sm" onClick={toggleHistoryView}>
                        <History className="mr-2 h-4 w-4" />
                        {showingPrevious ? 'Show Current' : 'Show Previous'}
                    </Button>
                )}
            </div>
          </CardHeader>
          <CardContent className="min-h-[490px]">
            {isLoading ? (
              <div className="space-y-4 p-4 border rounded-md min-h-[490px] flex flex-col justify-center">
                  <Skeleton className="h-8 w-3/4 mb-4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-full" />
                  <p className="text-muted-foreground mt-4">Generating report...</p>
              </div>
            ) : displayedReport ? (
              <div>
                <div className="p-4 border rounded-md bg-muted/20 h-[600px] overflow-y-auto whitespace-pre-wrap">
                    {displayedReport}
                </div>
                <ExportControls 
                    title="Lab Report"
                    content={displayedReport}
                    fileName="lab_report"
                />
              </div>
            ) : (
              <div className="text-center text-muted-foreground min-h-[490px] flex items-center justify-center border rounded-md">
                  <p>Generated report will appear here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
