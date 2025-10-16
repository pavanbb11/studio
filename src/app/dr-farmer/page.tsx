
'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { LoaderCircle, Send, MessageSquare, User, Sparkles } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { askDrFarmerAction } from '@/app/actions';
import { cn } from '@/lib/utils';

type Message = {
  sender: 'user' | 'ai';
  text: string;
};

export default function DrFarmerPage() {
  const { user, isLoaded } = useAuth();
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isLoaded && !user) {
      router.replace('/login');
    }
  }, [user, isLoaded, router]);

  useEffect(() => {
    if (scrollAreaRef.current) {
        // Access the actual scrollable viewport
        const viewport = scrollAreaRef.current.querySelector('div[data-radix-scroll-area-viewport]');
        if (viewport) {
            viewport.scrollTop = viewport.scrollHeight;
        }
    }
}, [messages]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { sender: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const result = await askDrFarmerAction({ question: input });

    setIsLoading(false);

    if (result.success) {
      const aiMessage: Message = { sender: 'ai', text: result.data.answer };
      setMessages((prev) => [...prev, aiMessage]);
    } else {
      const errorMessage: Message = {
        sender: 'ai',
        text: `Sorry, something went wrong. ${result.error}`,
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
  };
  
    if (!isLoaded || !user) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <LoaderCircle className="h-12 w-12 animate-spin text-primary" />
            </div>
        );
    }

  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center p-4">
      <Card className="w-full max-w-2xl animate-in fade-in-50 duration-700 flex flex-col h-[80vh]">
        <CardHeader className="border-b">
          <CardTitle className="font-headline text-3xl flex items-center gap-2">
            <MessageSquare className="h-7 w-7 text-primary" />
            Dr. Farmer
          </CardTitle>
          <CardDescription>Your AI assistant for all farming and plant-related questions.</CardDescription>
        </CardHeader>
        <CardContent className="flex-grow p-0 flex flex-col">
            <ScrollArea className="flex-grow p-6" ref={scrollAreaRef}>
                <div className="space-y-6">
                {messages.length === 0 ? (
                    <div className="text-center text-muted-foreground pt-16">
                        <Sparkles className="h-10 w-10 mx-auto mb-4 text-primary/50" />
                        <p className="font-semibold">Welcome to Dr. Farmer!</p>
                        <p className="text-sm">Ask me anything about cultivation, plant diseases, soil health, and more.</p>
                    </div>
                ) : (
                    messages.map((message, index) => (
                    <div
                        key={index}
                        className={cn(
                        'flex items-start gap-3',
                        message.sender === 'user' ? 'justify-end' : 'justify-start'
                        )}
                    >
                        {message.sender === 'ai' && (
                        <Avatar className="w-8 h-8 border-2 border-primary/50">
                            <AvatarFallback className="bg-primary/20 text-primary">
                                <Sparkles className="w-5 h-5" />
                            </AvatarFallback>
                        </Avatar>
                        )}
                        <div
                        className={cn(
                            'max-w-md rounded-lg px-4 py-3 text-sm',
                            message.sender === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-foreground'
                        )}
                        >
                        {message.text}
                        </div>
                        {message.sender === 'user' && (
                        <Avatar className="w-8 h-8">
                             <AvatarFallback className="bg-muted-foreground/20 text-muted-foreground">
                                <User className="w-5 h-5" />
                             </AvatarFallback>
                        </Avatar>
                        )}
                    </div>
                    ))
                )}
                {isLoading && (
                    <div className="flex items-start gap-3 justify-start">
                        <Avatar className="w-8 h-8 border-2 border-primary/50">
                             <AvatarFallback className="bg-primary/20 text-primary">
                                <Sparkles className="w-5 h-5" />
                            </AvatarFallback>
                        </Avatar>
                        <div className="max-w-md rounded-lg px-4 py-3 text-sm bg-muted text-foreground">
                            <LoaderCircle className="w-5 h-5 animate-spin" />
                        </div>
                    </div>
                )}
                </div>
            </ScrollArea>

          <div className="p-4 border-t bg-muted/50">
            <form onSubmit={handleSubmit} className="flex items-center gap-3">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Dr. Farmer a question..."
                className="flex-grow resize-none"
                rows={1}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit(e as unknown as React.FormEvent);
                    }
                }}
              />
              <Button type="submit" disabled={isLoading || !input.trim()} size="icon">
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
