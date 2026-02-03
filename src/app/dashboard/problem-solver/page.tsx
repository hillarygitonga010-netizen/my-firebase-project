"use client";

import { useState } from "react";
import { solveChemistryBiologyProblem } from "@/ai/flows/solve-chemistry-biology-problems";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, BrainCircuit, FileText, History } from "lucide-react";
import { ExportControls } from "@/components/export-controls";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProblemSolverPage() {
  const [problem, setProblem] = useState<string>("");
  const [currentSolution, setCurrentSolution] = useState<string>("");
  const [previousSolution, setPreviousSolution] = useState<string | null>(null);
  const [showingPrevious, setShowingPrevious] = useState(false);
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
    if (currentSolution) {
        setPreviousSolution(currentSolution);
    }
    setShowingPrevious(false);
    setCurrentSolution("");

    try {
      const response = await solveChemistryBiologyProblem({ problem });
      const newSolution = `**Step-by-step Solution:**\n${response.solution}\n\n**Explanation:**\n${response.explanation}`;
      setCurrentSolution(newSolution);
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

  const toggleHistoryView = () => {
      if (previousSolution) {
          setShowingPrevious(prev => !prev);
      }
  }

  const displayedSolution = showingPrevious ? previousSolution : currentSolution;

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
                <div className="flex justify-between items-start">
                    <div className="space-y-1.5">
                        <CardTitle className="flex items-center gap-2 font-headline">
                            <FileText className="text-primary" />
                            Generated Solution
                        </CardTitle>
                        <CardDescription>Your solution and explanation are displayed below.</CardDescription>
                    </div>
                    {previousSolution && (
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
                    <p className="text-muted-foreground mt-4">Solving problem...</p>
                </div>
              ) : displayedSolution ? (
                <div>
                  <div className="p-4 border rounded-md bg-muted/20 h-[450px] overflow-y-auto whitespace-pre-wrap">
                      {displayedSolution}
                  </div>
                  <ExportControls 
                      title="Problem Solver Solution"
                      content={displayedSolution}
                      fileName="problem_solution"
                  />
                </div>
              ) : (
                <div className="text-center text-muted-foreground min-h-[490px] flex items-center justify-center border rounded-md">
                    <p>Generated solution will appear here.</p>
                </div>
              )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
