
'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { LoaderCircle, Send, MessageSquare, User, Sparkles } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { askDrFarmerAction } from '@/app/actions';
import { cn } from '@/lib/utils';
import { CardDescription, CardTitle } from '@/components/ui/card';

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
  const scrollAreaViewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isLoaded && !user) {
      router.replace('/login');
    }
  }, [user, isLoaded, router]);

  useEffect(() => {
    if (scrollAreaViewportRef.current) {
      scrollAreaViewportRef.current.scrollTop = scrollAreaViewportRef.current.scrollHeight;
    }
  }, [messages, isLoading]);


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
    <div className="flex flex-col h-full w-full">
        <header className="border-b p-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-7 w-7 text-primary" />
            <div>
              <CardTitle className="font-headline text-2xl">Dr. Farmer</CardTitle>
              <CardDescription className="text-sm">Your AI farming assistant</CardDescription>
            </div>
          </div>
        </header>

        <main className="flex-grow p-0 flex flex-col">
            <ScrollArea className="flex-grow">
                <div className="p-6 space-y-6" ref={scrollAreaViewportRef}>
                    {messages.length === 0 && !isLoading && (
                        <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground pt-16">
                            <MessageSquare className="h-12 w-12 mx-auto mb-4 text-primary/50" />
                            <p className="font-semibold text-lg">Welcome to Dr. Farmer!</p>
                            <p className="text-sm">Ask me anything about cultivation, plant diseases, soil health, and more.</p>
                        </div>
                    )}
                    {messages.map((message, index) => (
                    <div
                        key={index}
                        className={cn(
                        'flex items-start gap-3 w-full max-w-2xl mx-auto',
                        message.sender === 'user' ? 'justify-end' : 'justify-start'
                        )}
                    >
                        {message.sender === 'ai' && (
                        <Avatar className="w-9 h-9 border-2 border-primary/50">
                            <AvatarFallback className="bg-primary/10 text-primary">
                                <Sparkles className="w-5 h-5" />
                            </AvatarFallback>
                        </Avatar>
                        )}
                        <div
                        className={cn(
                            'max-w-xl rounded-xl px-4 py-3 shadow-md',
                            message.sender === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-foreground'
                        )}
                        >
                        <p className="text-sm leading-relaxed">{message.text}</p>
                        </div>
                        {message.sender === 'user' && (
                        <Avatar className="w-9 h-9">
                                <AvatarFallback className="bg-muted-foreground/10 text-muted-foreground">
                                <User className="w-5 h-5" />
                                </AvatarFallback>
                        </Avatar>
                        )}
                    </div>
                    ))}
                    {isLoading && (
                        <div className="flex items-start gap-3 justify-start w-full max-w-2xl mx-auto">
                            <Avatar className="w-9 h-9 border-2 border-primary/50">
                                    <AvatarFallback className="bg-primary/10 text-primary">
                                    <Sparkles className="w-5 h-5" />
                                </AvatarFallback>
                            </Avatar>
                            <div className="max-w-md rounded-xl px-4 py-3 bg-muted text-foreground shadow-md">
                                <LoaderCircle className="w-5 h-5 animate-spin text-primary" />
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>

            <div className="p-4 border-t bg-muted/50">
                <form onSubmit={handleSubmit} className="flex items-center gap-3 max-w-2xl mx-auto w-full">
                <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your question for Dr. Farmer..."
                    className="flex-grow resize-none rounded-full"
                    rows={1}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSubmit(e as unknown as React.FormEvent);
                        }
                    }}
                />
                <Button type="submit" disabled={isLoading || !input.trim()} size="icon" className="rounded-full flex-shrink-0">
                    <Send className="h-5 w-5" />
                </Button>
                </form>
            </div>
        </main>
    </div>
  );
}
