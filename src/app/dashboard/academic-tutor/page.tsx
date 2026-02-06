'use client';

import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  solveWithNotes,
  type SolveWithNotesOutput,
} from '@/ai/flows/academic-tutor';
import {
  extractContentFromUrl,
  type ExtractContentInput,
  type ExtractContentOutput,
} from '@/ai/flows/extract-content-from-url';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  UploadCloud,
  FileText,
  Loader2,
  GraduationCap,
  Sparkles,
  BookOpen,
  AlertTriangle,
  Lightbulb,
  Link as LinkIcon,
  Trash2
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { ExportControls } from '@/components/export-controls';
import { getFunctions, httpsCallable } from 'firebase/functions';
import type { SolveWithNotesInput } from '@/ai/flows/academic-tutor';

type InputMode = 'pdf' | 'url';

export default function AcademicTutorPage() {
  const [isMounted, setIsMounted] = useState(false);
  const [inputMode, setInputMode] = useState<InputMode>('pdf');
  const [question, setQuestion] = useState('');
  const [url, setUrl] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  
  const [extractedContent, setExtractedContent] = useState<ExtractContentOutput | null>(null);
  const [isExtracting, setIsExtracting] = useState<boolean>(false);

  const [output, setOutput] = useState<SolveWithNotesOutput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();

  useEffect(() => {
    setIsMounted(true);
  }, []);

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
  
  const resetInputs = () => {
    setFiles([]);
    setUrl('');
    setExtractedContent(null);
  };

  const onTabChange = (value: string) => {
    setInputMode(value as InputMode);
    resetInputs();
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setFiles((prevFiles) => [...prevFiles, ...acceptedFiles]);
    setExtractedContent(null); // Clear URL content if a file is added
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': [] },
  });

  const removeFile = (fileToRemove: File) => {
    setFiles((prevFiles) => prevFiles.filter((file) => file !== fileToRemove));
  };
  
  // PIPELINE A: CONTENT INGESTION - This pipeline does NOT consume trials.
  const handleExtractContent = async () => {
    if (!url.trim()) {
        toast({ title: 'URL is empty', description: 'Please enter a valid URL to extract content.', variant: 'destructive' });
        return;
    }
    
    setIsExtracting(true);
    setExtractedContent(null);
    setFiles([]); // Clear file content if URL is used

    try {
        const input: ExtractContentInput = { url };
        const result = await extractContentFromUrl(input);

        if (result.sourceType === 'Unsupported' || !result.extractedText) {
            toast({ title: 'Extraction Failed', description: result.status, variant: 'destructive' });
        } else {
            setExtractedContent(result);
            toast({ title: 'Extraction Successful', description: result.status });
        }
    } catch (error) {
        console.error('Error extracting content:', error);
        toast({ title: 'Extraction Failed', description: 'An unexpected error occurred while processing the URL.', variant: 'destructive' });
    } finally {
        setIsExtracting(false);
    }
  };

  // PIPELINE B: TUTORING/REASONING - This is the ONLY pipeline that consumes a trial.
  const handleGenerateAnswer = async () => {
    const hasPdf = files.length > 0;
    const hasUrlContent = !!extractedContent?.extractedText;

    if (!question.trim()) {
      toast({ title: 'Question is empty', description: 'Please enter the question you need help with.', variant: 'destructive' });
      return;
    }
    if (!hasPdf && !hasUrlContent) {
      toast({ title: 'No context provided', description: 'Please upload PDF notes or provide a URL with extracted content.', variant: 'destructive' });
      return;
    }

    // Step 1: Validate and consume a trial. This is the only place this happens.
    const hasTrial = await useTrial();
    if (!hasTrial) {
      return; // Stop if user is out of trials.
    }

    // Step 2: Proceed with AI reasoning ONLY after trial is successfully consumed.
    setIsLoading(true);
    setOutput(null);

    try {
      const input: SolveWithNotesInput = {
        question,
      };

      if(hasUrlContent) {
        input.contextText = extractedContent.extractedText;
      } else if (hasPdf) {
        input.pdfDataUris = await Promise.all(
          files.map(
            (file) =>
              new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => resolve(reader.result as string);
                reader.onerror = (error) => reject(error);
              })
          )
        );
      }

      const result = await solveWithNotes(input);
      setOutput(result);
    } catch (error) {
      console.error('Error in academic tutor:', error);
      toast({ title: 'Solving Failed', description: 'An error occurred while generating the explanation.', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  const formatContentForExport = (data: SolveWithNotesOutput | null): string => {
    if (!data) return '';
    return `
QUESTION: ${question}

---

**Topic:**
${data.topic}

---

**Key Idea from Notes:**
${data.keyIdeaFromNotes}

---

**Explanation:**
${data.explanation}

---

**Step-by-Step Solution:**
${data.stepByStepSolution}

---

**Common Mistakes:**
${data.commonMistakes}

---

**Summary and Learning Tip:**
${data.summaryAndTip}
    `.trim();
  };
  
  const hasContext = files.length > 0 || !!extractedContent?.extractedText;
  const isButtonDisabled = isLoading || isExtracting || !question.trim() || !hasContext;

  if (!isMounted) {
    // This skeleton is rendered on the server and initial client load to prevent hydration mismatch
    // and provide a good loading experience without layout shift.
    return (
      <div className="container mx-auto p-4 space-y-6">
        <div className="text-center">
          <Skeleton className="h-9 w-2/5 mx-auto" />
          <Skeleton className="h-5 w-3/5 mx-auto mt-2" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle><Skeleton className="h-7 w-1/3" /></CardTitle>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-[150px] w-full" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle><Skeleton className="h-7 w-1/3" /></CardTitle>
                <CardDescription><Skeleton className="h-4 w-1/2" /></CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-[250px] w-full" />
                </div>
              </CardContent>
            </Card>
            <Skeleton className="h-12 w-full" />
          </div>
          <Card>
            <CardHeader>
              <CardTitle><Skeleton className="h-7 w-1/3" /></CardTitle>
              <CardDescription><Skeleton className="h-4 w-1/2" /></CardDescription>
            </CardHeader>
            <CardContent className="min-h-[700px]">
              <div className="text-center text-muted-foreground min-h-[700px] flex flex-col items-center justify-center border rounded-md">
                <GraduationCap className="h-12 w-12 mb-4" />
                <p>Your explanation will appear here.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-headline font-bold">AI Academic Tutor</h1>
        <p className="text-muted-foreground">
          Get expert help on your questions using your own lecture notes or online content.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Column */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>1. Enter Your Question</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g., 'What is the role of ATP in cellular respiration according to my notes?'"
                className="min-h-[150px] text-base"
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>2. Provide Your Context</CardTitle>
              <CardDescription>
                Upload PDF notes or provide a URL to a video or article.
              </CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs value={inputMode} onValueChange={onTabChange} className="w-full">
                    <TabsList className='grid w-full grid-cols-2'>
                        <TabsTrigger value="pdf"><FileText className="mr-2 h-4 w-4"/> Upload PDF(s)</TabsTrigger>
                        <TabsTrigger value="url"><LinkIcon className="mr-2 h-4 w-4"/> Use URL</TabsTrigger>
                    </TabsList>
                    <TabsContent value="pdf" className="mt-4">
                        <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${isDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'}`}>
                            <input {...getInputProps()} />
                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <UploadCloud className="h-10 w-10" />
                            <p>Drag & drop PDF files here, or click to select</p>
                            </div>
                        </div>
                        {files.length > 0 && (
                            <div className="mt-4 space-y-2">
                            <h3 className="font-semibold">Uploaded Files:</h3>
                            {files.map((file, index) => (
                                <div key={index} className="flex items-center justify-between gap-2 p-2 border rounded-lg bg-muted/50">
                                <div className="flex items-center gap-2 overflow-hidden">
                                    <FileText className="h-6 w-6 text-primary flex-shrink-0" />
                                    <span className="truncate text-sm font-medium">{file.name}</span>
                                </div>
                                <Button variant="ghost" size="icon" onClick={() => removeFile(file)}>
                                    <Trash2 className='h-4 w-4'/>
                                </Button>
                                </div>
                            ))}
                            </div>
                        )}
                    </TabsContent>
                    <TabsContent value="url" className="mt-4">
                        <div className='space-y-4'>
                            <div className="flex items-center gap-2">
                                <Input
                                    type="url"
                                    placeholder="Enter YouTube, video, or article URL"
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    disabled={isExtracting}
                                />
                                <Button onClick={handleExtractContent} disabled={isExtracting || !url.trim()}>
                                    {isExtracting ? <Loader2 className="h-4 w-4 animate-spin"/> : 'Fetch'}
                                </Button>
                            </div>
                            {isExtracting && (
                                <div className="text-sm text-muted-foreground flex items-center gap-2 justify-center p-4">
                                    <Loader2 className="h-4 w-4 animate-spin"/>
                                    <span>Extracting and transcribing content...</span>
                                </div>
                            )}
                            {extractedContent && (
                                <div className="p-4 border rounded-md bg-muted/50 space-y-2">
                                    <h4 className="font-semibold text-sm">Extracted Content Outline:</h4>
                                    <ul className="list-disc list-inside text-sm text-muted-foreground">
                                        {extractedContent.structuredOutline.map((item, i) => <li key={i}>{item}</li>)}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </TabsContent>
                </Tabs>
            </CardContent>
          </Card>
          <Button onClick={handleGenerateAnswer} disabled={isButtonDisabled} className="w-full" size="lg">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <GraduationCap className="mr-2 h-4 w-4" />}
            Tutor Me
          </Button>
        </div>

        {/* Output Column */}
        <Card>
          <CardHeader>
            <CardTitle>3. Your Tutoring Session</CardTitle>
            <CardDescription>
              Your step-by-step explanation will appear below.
            </CardDescription>
          </CardHeader>
          <CardContent className="min-h-[700px]">
            {isLoading ? (
              <div className="space-y-4 p-4 border rounded-md min-h-[700px] flex flex-col">
                <Skeleton className="h-8 w-1/3 mb-4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-16 w-full mt-4" />
                <Skeleton className="h-24 w-full mt-4" />
                <p className="text-muted-foreground mt-auto text-center">Your tutor is thinking...</p>
              </div>
            ) : output ? (
              <div className="h-[740px] overflow-y-auto pr-2 space-y-6">
                
                <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-primary flex items-center gap-2"><Sparkles className="h-5 w-5" /> Topic</h3>
                    <p className="text-muted-foreground">{output.topic}</p>
                </div>

                <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-primary flex items-center gap-2"><BookOpen className="h-5 w-5" /> Key Idea from Notes</h3>
                    <p className="text-muted-foreground p-3 bg-muted/50 rounded-md border border-dashed whitespace-pre-wrap">{output.keyIdeaFromNotes}</p>
                </div>

                <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-primary flex items-center gap-2"><GraduationCap className="h-5 w-5" /> Explanation</h3>
                    <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">{output.explanation}</div>
                </div>

                <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-primary flex items-center gap-2">🔢 Step-by-step Solution</h3>
                    <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">{output.stepByStepSolution}</div>
                </div>

                <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-primary flex items-center gap-2"><AlertTriangle className="h-5 w-5" /> Common Mistakes</h3>
                    <p className="text-muted-foreground">{output.commonMistakes}</p>
                </div>
                
                <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-primary flex items-center gap-2"><Lightbulb className="h-5 w-5" /> Summary & Tip</h3>
                    <p className="text-muted-foreground">{output.summaryAndTip}</p>
                </div>

                <div className="mt-6">
                  <ExportControls title="AI Tutor Session" content={formatContentForExport(output)} fileName="tutor_session" />
                </div>
              </div>
            ) : (
              <div className="text-center text-muted-foreground min-h-[700px] flex flex-col items-center justify-center border rounded-md">
                <GraduationCap className="h-12 w-12 mb-4" />
                <p>Your explanation will appear here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
