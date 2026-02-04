'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  solveExamQuestion,
  type SolveExamQuestionInput,
  type SolveExamQuestionOutput,
} from '@/ai/flows/solve-exam-questions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import {
  UploadCloud,
  FileImage,
  Loader2,
  Wand2,
  FileText,
  Type,
  History,
  ClipboardCheck,
  AlertTriangle,
} from 'lucide-react';
import Image from 'next/image';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ExportControls } from '@/components/export-controls';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

type InputType = 'text' | 'image' | 'pdf';

export default function ExamSolverPage() {
  const [inputType, setInputType] = useState<InputType>('text');
  const [question, setQuestion] = useState('');
  const [contextText, setContextText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [currentAnswer, setCurrentAnswer] = useState<SolveExamQuestionOutput | null>(null);
  const [previousAnswer, setPreviousAnswer] = useState<SolveExamQuestionOutput | null>(null);
  const [showingPrevious, setShowingPrevious] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();

  const resetState = () => {
    setFile(null);
    setPreview(null);
    setContextText('');
  };

  const onTabChange = (value: string) => {
    setInputType(value as InputType);
    resetState();
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      setFile(selectedFile);
      if (selectedFile.type.startsWith('image/')) {
        const previewUrl = URL.createObjectURL(selectedFile);
        setPreview(previewUrl);
      } else {
        setPreview(null);
      }
    }
  }, []);

  const { getRootProps: getImageRootProps, getInputProps: getImageInputProps, isDragActive: isImageDragActive } = useDropzone({ onDrop, accept: { 'image/*': [] }, multiple: false });
  const { getRootProps: getPdfRootProps, getInputProps: getPdfInputProps, isDragActive: isPdfDragActive } = useDropzone({ onDrop, accept: { 'application/pdf': [] }, multiple: false });

  const handleGenerateAnswer = async () => {
    if (!question.trim()) {
      toast({ title: 'No question provided', description: 'Please enter the exam question you want to solve.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);
    if (currentAnswer) {
      setPreviousAnswer(currentAnswer);
    }
    setShowingPrevious(false);
    setCurrentAnswer(null);

    try {
      let input: SolveExamQuestionInput = { question };

      if (inputType === 'text') {
        if (contextText.trim()) input.contextText = contextText;
      } else if (file) {
        const base64File = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = (error) => reject(error);
        });

        if (inputType === 'image') {
          input.contextPhotoDataUri = base64File;
        } else if (inputType === 'pdf') {
          input.contextPdfDataUri = base64File;
        }
      }

      const result = await solveExamQuestion(input);
      setCurrentAnswer(result);
    } catch (error) {
      console.error('Error solving question:', error);
      toast({ title: 'Solving Failed', description: 'An error occurred while generating the answer.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleHistoryView = () => {
    if (previousAnswer) {
      setShowingPrevious((prev) => !prev);
    }
  };

  const displayedAnswer = showingPrevious ? previousAnswer : currentAnswer;
  const isButtonDisabled = isLoading || !question.trim();

  const formatContentForExport = (answer: SolveExamQuestionOutput | null): string => {
    if (!answer) return '';
    return `
QUESTION: ${question}

---

**DIRECT ANSWER:**
${answer.directAnswer}

---

**KEY MARKING POINTS:**
${answer.keyMarkingPoints.map(p => `- ${p}`).join('\n')}

---

**EXAMINER TIPS:**
${answer.examinerTips}

---

**COMMON MISTAKES:**
${answer.commonMistakes}

---

CONFIDENCE: ${answer.confidenceLevel}
${answer.confidenceReason ? `REASON: ${answer.confidenceReason}` : ''}
    `.trim();
  };

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-headline font-bold">Exam Question Solver</h1>
        <p className="text-muted-foreground">
          Get marks-oriented answers for past papers and revision questions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>1. Enter Exam Question</CardTitle>
                </CardHeader>
                <CardContent>
                    <Textarea
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="e.g., 'Explain the process of photosynthesis and its importance to ecosystems.'"
                        className="min-h-[150px] text-base"
                    />
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>2. Provide Context (Optional)</CardTitle>
                    <CardDescription>Upload or paste lecture notes or past paper content.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs value={inputType} onValueChange={onTabChange} className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="text"><Type className="mr-2 h-4 w-4"/> Text</TabsTrigger>
                        <TabsTrigger value="image"><FileImage className="mr-2 h-4 w-4"/> Image</TabsTrigger>
                        <TabsTrigger value="pdf"><FileText className="mr-2 h-4 w-4"/> PDF</TabsTrigger>
                    </TabsList>
                    <TabsContent value="text" className="mt-4">
                        <Textarea value={contextText} onChange={(e) => setContextText(e.target.value)} placeholder="Paste your context here..." className="min-h-[190px]"/>
                    </TabsContent>
                    <TabsContent value="image" className="mt-4">
                        <div {...getImageRootProps()} className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${isImageDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
                            <input {...getImageInputProps()} />
                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                <UploadCloud className="h-10 w-10" />
                                <p>Drag & drop an image, or click to select</p>
                            </div>
                        </div>
                        {preview && file && file.type.startsWith('image/') && (
                            <div className="mt-4 flex items-center gap-4 p-2 border rounded-lg">
                                <Image src={preview} alt="Preview" width={60} height={60} className="rounded-md object-cover"/>
                                <p className="text-sm font-medium">{file.name}</p>
                            </div>
                        )}
                    </TabsContent>
                    <TabsContent value="pdf" className="mt-4">
                        <div {...getPdfRootProps()} className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${isPdfDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
                            <input {...getPdfInputProps()} />
                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                <UploadCloud className="h-10 w-10" />
                                <p>Drag & drop a PDF, or click to select</p>
                            </div>
                        </div>
                        {file && file.type === 'application/pdf' && (
                            <div className="mt-4 flex items-center gap-4 p-2 border rounded-lg">
                                <FileText className="h-8 w-8 text-primary" />
                                <p className="text-sm font-medium">{file.name}</p>
                            </div>
                        )}
                    </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
            <Button onClick={handleGenerateAnswer} disabled={isButtonDisabled} className="w-full" size="lg">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                Generate Answer
            </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div className="space-y-1.5">
                <CardTitle>3. Generated Answer</CardTitle>
                <CardDescription>Your exam-focused answer is displayed below.</CardDescription>
              </div>
              {previousAnswer && (
                <Button variant="outline" size="sm" onClick={toggleHistoryView}>
                  <History className="mr-2 h-4 w-4" />
                  {showingPrevious ? 'Show Current' : 'Show Previous'}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="min-h-[700px]">
            {isLoading ? (
              <div className="space-y-4 p-4 border rounded-md min-h-[700px] flex flex-col justify-center">
                <Skeleton className="h-8 w-3/4 mb-4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-full" />
                <p className="text-muted-foreground mt-4">Generating marks-oriented answer...</p>
              </div>
            ) : displayedAnswer ? (
              <div className="h-[740px] overflow-y-auto pr-2">
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-primary">Confidence Level</h3>
                    <Badge variant={displayedAnswer.confidenceLevel === 'High' ? 'default' : displayedAnswer.confidenceLevel === 'Medium' ? 'secondary' : 'destructive'}>
                        {displayedAnswer.confidenceLevel}
                    </Badge>
                  </div>
                  {displayedAnswer.confidenceReason && (
                    <div className="flex items-start gap-2 text-sm text-muted-foreground p-3 bg-muted/50 rounded-md border border-dashed">
                        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                        <span>{displayedAnswer.confidenceReason}</span>
                    </div>
                  )}

                  <div>
                    <h3 className="text-lg font-semibold text-primary border-b pb-2 mb-2">Direct Exam Answer</h3>
                    <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">{displayedAnswer.directAnswer}</div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-primary border-b pb-2 mb-2">Key Marking Points</h3>
                    <ul className="list-disc list-inside space-y-2">
                      {displayedAnswer.keyMarkingPoints.map((point, i) => <li key={i}>{point}</li>)}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-primary border-b pb-2 mb-2">Examiner Tips</h3>
                    <p className="text-sm">{displayedAnswer.examinerTips}</p>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-primary border-b pb-2 mb-2">Common Mistakes to Avoid</h3>
                    <p className="text-sm">{displayedAnswer.commonMistakes}</p>
                  </div>
                </div>
                <div className="mt-6">
                    <ExportControls title="Exam Question Answer" content={formatContentForExport(displayedAnswer)} fileName="exam_answer" />
                </div>
              </div>
            ) : (
              <div className="text-center text-muted-foreground min-h-[700px] flex flex-col items-center justify-center border rounded-md">
                <ClipboardCheck className="h-12 w-12 mb-4" />
                <p>Generated answer will appear here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
