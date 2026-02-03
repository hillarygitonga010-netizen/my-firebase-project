"use client";

import { useState } from "react";
import { solveChemistryBiologyProblem } from "@/ai/flows/solve-chemistry-biology-problems";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, BrainCircuit, FileText } from "lucide-react";
import { PdfDisplay } from "@/components/pdf-display";

export default function ProblemSolverPage() {
  const [problem, setProblem] = useState<string>("");
  const [pdfContent, setPdfContent] = useState<string>("");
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
    setPdfContent("");

    try {
      const response = await solveChemistryBiologyProblem({ problem });
      setPdfContent(`**Step-by-step Solution:**\n${response.solution}\n\n**Explanation:**\n${response.explanation}`);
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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

        <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline">
                <FileText className="text-primary" />
                Generated Solution
              </CardTitle>
              <CardDescription>Your solution and explanation are displayed below as a PDF.</CardDescription>
            </CardHeader>
            <CardContent>
               <PdfDisplay 
                    title="Problem Solver Solution"
                    content={pdfContent}
                    isLoading={isLoading}
                    fileName="problem_solution"
                />
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
