"use client";

import { useState } from "react";
import { humanizeText } from "@/ai/flows/humanize-generated-text";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowDown } from "lucide-react";
import { PdfDisplay } from "@/components/pdf-display";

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
            <CardTitle>Humanized Text (PDF)</CardTitle>
            <CardDescription>The rewritten, natural-sounding text will appear here as a PDF.</CardDescription>
          </CardHeader>
          <CardContent className="min-h-[300px]">
            <PdfDisplay 
                title="Humanized Text"
                content={humanizedText}
                isLoading={isLoading}
                fileName="humanized_text"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
