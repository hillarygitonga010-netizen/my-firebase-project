'use client';

import { useState, useRef, useEffect } from 'react';
import { chat, type Message } from '@/ai/flows/chat-flow';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Send, Loader2, Bot, User, FlaskConical, Dna, BrainCircuit, Atom } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

const PromptSuggestion = ({ icon: Icon, text, onClick }: { icon: React.ElementType; text: string; onClick: () => void }) => (
    <button
      onClick={onClick}
      className="p-4 border rounded-lg hover:bg-muted transition-colors flex flex-col items-center text-center gap-2 h-full"
    >
      <Icon className="h-6 w-6 text-primary" />
      <span className="text-sm text-muted-foreground">{text}</span>
    </button>
  );

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
      { role: 'model', content: "Hello! I'm Hillbot, your AI academic assistant. How can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (messageContent: string) => {
    if (!messageContent.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: messageContent };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chat({
        history: messages,
        message: messageContent,
      });
      const modelMessage: Message = { role: 'model', content: response.response };
      setMessages((prev) => [...prev, modelMessage]);
    } catch (error: any) {
      console.error('Error calling chat flow:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to get a response. Please try again.',
        variant: 'destructive',
      });
       const errorBotMessage: Message = { role: 'model', content: `I'm sorry, I encountered an error and couldn't process your request. Please try again. \n\n**Error:** ${error.message}` };
       setMessages((prev) => [...prev, errorBotMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  }

  const suggestions = [
      { icon: Dna, text: "Explain the process of photosynthesis", prompt: "Explain the process of photosynthesis step-by-step for a university student." },
      { icon: Atom, text: "Balance a chemical equation", prompt: "Balance the chemical equation: C3H8 + O2 -> CO2 + H2O" },
      { icon: BrainCircuit, text: "Compare and contrast concepts", prompt: "What are the differences between a prokaryotic and eukaryotic cell?" },
      { icon: FlaskConical, text: "Summarize a key principle", prompt: "Summarize the key principles of Mendelian genetics." },
    ];


  return (
    <div className="h-full flex flex-col gap-6">
        <div className="text-center">
            <h1 className="text-3xl font-headline font-bold">AI Chat</h1>
            <p className="text-muted-foreground">
            Chat with Hillbot for instant academic assistance.
            </p>
        </div>

        <Card className="flex-1 flex flex-col">
            <CardContent className="flex-1 flex flex-col p-0">
                <ScrollArea className="flex-1 p-6">
                    <div className="space-y-6">
                    {messages.map((message, index) => (
                        <div
                        key={index}
                        className={cn(
                            'flex items-start gap-4',
                            message.role === 'user' ? 'justify-end' : 'justify-start'
                        )}
                        >
                        {message.role === 'model' && (
                            <Avatar className="h-8 w-8 border-2 border-primary">
                            <AvatarFallback>
                                <Bot className="h-5 w-5" />
                            </AvatarFallback>
                            </Avatar>
                        )}
                        <div
                            className={cn(
                            'max-w-xl rounded-lg p-3 text-sm shadow-md',
                            message.role === 'user'
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-muted'
                            )}
                        >
                            <p className="whitespace-pre-wrap">{message.content}</p>
                        </div>
                        {message.role === 'user' && (
                            <Avatar className="h-8 w-8">
                            <AvatarFallback>
                                <User className="h-5 w-5" />
                            </AvatarFallback>
                            </Avatar>
                        )}
                        </div>
                    ))}
                    {messages.length === 1 && !isLoading && (
                        <div className="pt-8">
                            <h3 className="text-center text-muted-foreground mb-4">Or try one of these example prompts:</h3>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                {suggestions.map((suggestion) => (
                                    <PromptSuggestion 
                                        key={suggestion.text}
                                        icon={suggestion.icon} 
                                        text={suggestion.text} 
                                        onClick={() => handleSendMessage(suggestion.prompt)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                    {isLoading && (
                        <div className="flex items-start gap-4 justify-start">
                            <Avatar className="h-8 w-8 border-2 border-primary">
                            <AvatarFallback>
                                <Bot className="h-5 w-5" />
                            </AvatarFallback>
                            </Avatar>
                            <div className="bg-muted rounded-lg p-3 text-sm shadow-md">
                                <Loader2 className="h-5 w-5 animate-spin" />
                            </div>
                        </div>
                    )}
                     <div ref={messagesEndRef} />
                    </div>
                </ScrollArea>
                <div className="p-4 border-t">
                    <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask about chemistry, biology, or anything else..."
                        className="flex-1"
                        disabled={isLoading}
                        autoComplete="off"
                    />
                    <Button type="submit" size="icon" disabled={isLoading || !input.trim()}>
                        {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                        <Send className="h-4 w-4" />
                        )}
                        <span className="sr-only">Send</span>
                    </Button>
                    </form>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
