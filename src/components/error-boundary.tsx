'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

function CopyErrorButton({ error }: { error: Error | null}) {
    const { toast } = useToast();

    const handleCopyError = () => {
        if (error) {
          const errorDetails = `Error: ${error.message}\n\nStack Trace:\n${error.stack}`;
          navigator.clipboard.writeText(errorDetails).then(() => {
            toast({
                title: "Error details copied!",
                description: "Paste the details into the chat with the AI assistant."
            })
          });
        }
    };

    return (
        <Button onClick={handleCopyError}>
            Copy Error & Get Help
        </Button>
    )
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center min-h-[calc(100vh-200px)] p-4 bg-background">
            <Card className="max-w-2xl w-full">
                <CardHeader>
                    <CardTitle className="text-destructive">Application Error</CardTitle>
                    <CardDescription>Something went wrong. Please see the details below.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <p className="text-sm font-medium">An unexpected error occurred. You can try refreshing the page or report this issue.</p>
                        {this.state.error && (
                            <pre className="p-4 bg-muted rounded-md text-sm overflow-x-auto">
                                <code>
                                    {this.state.error.message}
                                </code>
                            </pre>
                        )}
                        <CopyErrorButton error={this.state.error} />
                         <p className="text-xs text-muted-foreground pt-2">
                            Clicking the button will copy the error details to your clipboard. Paste this information in your chat with the AI assistant to get help fixing the issue.
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
