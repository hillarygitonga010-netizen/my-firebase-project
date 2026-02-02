'use client';

import { useState, useRef, useEffect } from 'react';
import { chat, type Message } from '@/ai/flows/chat-flow';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Send, Loader2, Bot, User } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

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
  }, [messages, isLoading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    try {
      const response = await chat({
        history: messages,
        message: currentInput,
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
       setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col gap-6">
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
                    <form onSubmit={handleSendMessage} className="flex items-center gap-2">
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
