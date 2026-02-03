"use client";

import { useState } from "react";
import { humanizeText } from "@/ai/flows/humanize-generated-text";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowDown, History } from "lucide-react";
import { ExportControls } from "@/components/export-controls";
import { Skeleton } from "@/components/ui/skeleton";


export default function TextHumanizerPage() {
  const [inputText, setInputText] = useState<string>("");
  const [currentHumanizedText, setCurrentHumanizedText] = useState<string>("");
  const [previousHumanizedText, setPreviousHumanizedText] = useState<string|null>(null);
  const [showingPrevious, setShowingPrevious] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();

  const handleHumanize = async () => {
    if (!inputText.trim()) {
      toast({
        title: "Input text is empty",
        description: "Please paste the text you want to humanize.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    if (currentHumanizedText) {
      setPreviousHumanizedText(currentHumanizedText);
    }
    setShowingPrevious(false);
    setCurrentHumanizedText("");

    try {
      const response = await humanizeText(inputText);
      setCurrentHumanizedText(response.humanizedText);
    } catch (error) {
      console.error("Error humanizing text:", error);
      toast({
        title: "Humanizing Failed",
        description: "An error occurred while humanizing the text.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleHistoryView = () => {
    if (previousHumanizedText) {
        setShowingPrevious(prev => !prev);
    }
  }

  const displayedText = showingPrevious ? previousHumanizedText : currentHumanizedText;

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-headline font-bold">Text Humanizer</h1>
        <p className="text-muted-foreground">
          Rewrite AI-generated text to sound more natural and avoid plagiarism.
        </p>
      </div>

      <div className="flex flex-col items-center gap-6">
        <Card className="w-full max-w-4xl">
          <CardHeader>
            <CardTitle>Original Text</CardTitle>
            <CardDescription>Paste your AI-generated text here.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste text here..."
              className="min-h-[250px] text-base"
            />
          </CardContent>
        </Card>

        <div className="flex justify-center">
            <Button
            onClick={handleHumanize}
            disabled={isLoading || !inputText.trim()}
            size="lg"
            >
            {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
                <ArrowDown className="mr-2 h-4 w-4" />
            )}
            Humanize Text
            </Button>
        </div>

        <Card className="w-full max-w-4xl">
          <CardHeader>
              <div className="flex justify-between items-start">
                  <div className="space-y-1.5">
                      <CardTitle>Humanized Text</CardTitle>
                      <CardDescription>The rewritten, natural-sounding text will appear here.</CardDescription>
                  </div>
                  {previousHumanizedText && (
                      <Button variant="outline" size="sm" onClick={toggleHistoryView}>
                          <History className="mr-2 h-4 w-4" />
                          {showingPrevious ? 'Show Current' : 'Show Previous'}
                      </Button>
                  )}
              </div>
          </CardHeader>
          <CardContent className="min-h-[300px]">
            {isLoading ? (
              <div className="space-y-4 p-4 border rounded-md min-h-[300px] flex flex-col justify-center">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                   <Skeleton className="h-4 w-full" />
                  <p className="text-muted-foreground mt-4">Humanizing text...</p>
              </div>
            ) : displayedText ? (
                <div>
                    <div className="p-4 border rounded-md bg-muted/20 min-h-[250px] whitespace-pre-wrap">
                        {displayedText}
                    </div>
                    <ExportControls 
                        title="Humanized Text"
                        content={displayedText}
                        fileName="humanized_text"
                    />
                </div>
            ) : (
              <div className="text-center text-muted-foreground min-h-[300px] flex items-center justify-center border rounded-md">
                <p>Generated text will appear here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
