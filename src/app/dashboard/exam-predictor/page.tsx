"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { predictExamQuestions } from "@/ai/flows/predict-exam-questions-from-pdf";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { UploadCloud, FileText, Loader2, FileQuestion, History } from "lucide-react";
import { ExportControls } from "@/components/export-controls";
import { Skeleton } from "@/components/ui/skeleton";

export default function ExamPredictorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [currentQuestions, setCurrentQuestions] = useState<string[]>([]);
  const [previousQuestions, setPreviousQuestions] = useState<string[] | null>(null);
  const [showingPrevious, setShowingPrevious] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      setFile(selectedFile);
      setCurrentQuestions([]);
      setPreviousQuestions(null);
      setShowingPrevious(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [] },
    multiple: false,
  });

  const handlePrediction = async () => {
    if (!file) {
      toast({
        title: "No file selected",
        description: "Please upload a PDF of your lecture notes.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    if(currentQuestions.length > 0) {
      setPreviousQuestions(currentQuestions);
    }
    setShowingPrevious(false);
    setCurrentQuestions([]);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        try {
            const base64File = reader.result as string;
            const result = await predictExamQuestions({ pdfDataUri: base64File });
            setCurrentQuestions(result.predictedQuestions);
        } catch (error) {
            console.error("Error predicting questions:", error);
            toast({
                title: "Prediction Failed",
                description: "An error occurred while predicting exam questions.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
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
      console.error("Error predicting questions:", error);
      toast({
        title: "Prediction Failed",
        description: "An error occurred while predicting exam questions.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };
  
  const toggleHistoryView = () => {
      if(previousQuestions) {
          setShowingPrevious(prev => !prev);
      }
  }

  const displayedQuestions = showingPrevious ? previousQuestions : currentQuestions;

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-headline font-bold">Exam Question Predictor</h1>
        <p className="text-muted-foreground">
          Upload your PDF lecture notes to get potential exam questions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>1. Upload Lecture Notes (PDF)</CardTitle>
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
                  <p>Drop the PDF here...</p>
                ) : (
                  <p>Drag & drop a PDF, or click to select</p>
                )}
              </div>
            </div>

            {file && (
              <div className="mt-4">
                <h3 className="font-semibold mb-2">Selected File:</h3>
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
            
            <Button
                onClick={handlePrediction}
                disabled={!file || isLoading}
                className="w-full mt-6"
                size="lg"
            >
                {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <FileQuestion className="mr-2 h-4 w-4" />
                )}
                Predict Questions
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
                <div className="space-y-1.5">
                    <CardTitle>2. Predicted Questions</CardTitle>
                    <CardDescription>Predicted questions from your document are displayed below.</CardDescription>
                </div>
                {previousQuestions && (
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
                  <p className="text-muted-foreground mt-4">Predicting questions...</p>
              </div>
            ) : displayedQuestions && displayedQuestions.length > 0 ? (
              <div>
                <div className="p-4 border rounded-md bg-muted/20 min-h-[350px] whitespace-pre-wrap font-mono text-sm">
                  <ol className="list-decimal list-inside space-y-2">
                    {displayedQuestions.map((q, i) => <li key={i}>{q}</li>)}
                  </ol>
                </div>
                <ExportControls 
                    title="Predicted Exam Questions"
                    content={displayedQuestions.map((q, i) => `${i+1}. ${q}`).join('\n')}
                    fileName="predicted_questions"
                />
              </div>
            ) : (
              <div className="text-center text-muted-foreground min-h-[490px] flex items-center justify-center border rounded-md">
                  <p>Predicted questions will appear here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
