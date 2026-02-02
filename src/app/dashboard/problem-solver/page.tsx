"use client";

import { useState } from "react";
import { solveChemistryBiologyProblem } from "@/ai/flows/solve-chemistry-biology-problems";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, BrainCircuit, Lightbulb } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProblemSolverPage() {
  const [problem, setProblem] = useState<string>("");
  const [result, setResult] = useState<{ solution: string; explanation: string } | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!problem.trim()) {
      toast({
        title: "Problem is empty",
        description: "Please enter a chemistry or biology problem to solve.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const response = await solveChemistryBiologyProblem({ problem });
      setResult(response);
    } catch (error) {
      console.error("Error solving problem:", error);
      toast({
        title: "Solving Failed",
        description: "An error occurred while solving the problem.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-4 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-headline font-bold">AI Problem Solver</h1>
        <p className="text-muted-foreground">
          Enter any chemistry or biology problem and get a step-by-step solution.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Enter Your Problem</CardTitle>
          <CardDescription>
            Be as specific as possible for the best results.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            placeholder="e.g., 'Balance the chemical equation: Fe + O2 -> Fe2O3' or 'Explain the process of mitosis.'"
            className="min-h-[150px] text-base"
          />
          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full mt-4"
            size="lg"
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <BrainCircuit className="mr-2 h-4 w-4" />
            )}
            Solve Problem
          </Button>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Skeleton className="h-6 w-6 rounded-full" />
                <Skeleton className="h-6 w-40" />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Skeleton className="h-6 w-6 rounded-full" />
                <Skeleton className="h-6 w-40" />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </CardContent>
          </Card>
        </div>
      )}

      {result && (
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <Lightbulb className="text-primary" />
                Step-by-step Solution
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap">
              {result.solution}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <BrainCircuit className="text-primary" />
                Explanation
              </CardTitle>
            </CardHeader>
            <CardContent className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap">
              {result.explanation}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
