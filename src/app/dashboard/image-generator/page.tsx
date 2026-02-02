"use client";

import { useState } from "react";
import { generateEthicalImage } from "@/ai/flows/generate-ethical-images";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ImageIcon, Wand2 } from "lucide-react";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";

export default function ImageGeneratorPage() {
  const [prompt, setPrompt] = useState<string>("");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        title: "Prompt is empty",
        description: "Please enter a description for the image you want to generate.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setImageUrl("");

    try {
      const response = await generateEthicalImage({ prompt });
      setImageUrl(response.imageUrl);
    } catch (error) {
      console.error("Error generating image:", error);
      toast({
        title: "Image Generation Failed",
        description: "An error occurred while generating the image. The prompt may have violated safety policies.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-headline font-bold">Ethical Image Generator</h1>
        <p className="text-muted-foreground">
          Create high-quality, ethical images for your reports and educational content.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Image Prompt</CardTitle>
          <CardDescription>
            Describe the image you want to create. Be detailed for best results.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex w-full items-center space-x-2">
            <Input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., 'A diagram of a plant cell with labels'"
              className="text-base"
            />
            <Button onClick={handleGenerate} disabled={isLoading} type="submit">
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
              <span className="ml-2 hidden sm:inline">Generate</span>
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
            <CardTitle>Generated Image</CardTitle>
        </CardHeader>
        <CardContent>
            <div className="aspect-video w-full flex items-center justify-center bg-muted/30 rounded-lg overflow-hidden">
            {isLoading ? (
                <Skeleton className="h-full w-full" />
            ) : imageUrl ? (
                <Image
                    src={imageUrl}
                    alt={prompt}
                    width={1280}
                    height={720}
                    className="object-contain"
                />
            ) : (
                <div className="text-center text-muted-foreground p-8">
                    <ImageIcon className="h-16 w-16 mx-auto mb-4" />
                    <p>Your generated image will appear here.</p>
                </div>
            )}
            </div>
        </CardContent>
      </Card>

    </div>
  );
}
