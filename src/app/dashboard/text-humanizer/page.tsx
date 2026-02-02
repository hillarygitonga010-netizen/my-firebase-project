"use client";

import { useState } from "react";
import { humanizeText } from "@/ai/flows/humanize-generated-text";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Wand2, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function TextHumanizerPage() {
  const [inputText, setInputText] = useState<string>("");
  const [humanizedText, setHumanizedText] = useState<string>("");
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
    setHumanizedText("");

    try {
      const response = await humanizeText(inputText);
      setHumanizedText(response.humanizedText);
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

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-headline font-bold">Text Humanizer</h1>
        <p className="text-muted-foreground">
          Rewrite AI-generated text to sound more natural and avoid plagiarism.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Card>
          <CardHeader>
            <CardTitle>Original Text</CardTitle>
            <CardDescription>Paste your AI-generated text here.</CardDescription>
          </CardHeader>
          <CardContent>
            <Textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste text here..."
              className="min-h-[300px] text-base"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Humanized Text</CardTitle>
            <CardDescription>The rewritten, natural-sounding text will appear here.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3 min-h-[300px]">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            ) : (
              <Textarea
                value={humanizedText}
                readOnly
                placeholder="Result will be shown here..."
                className="min-h-[300px] text-base bg-muted/50"
              />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="text-center">
        <Button
          onClick={handleHumanize}
          disabled={isLoading || !inputText.trim()}
          size="lg"
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Wand2 className="mr-2 h-4 w-4" />
          )}
          Humanize Text
        </Button>
      </div>
    </div>
  );
}
