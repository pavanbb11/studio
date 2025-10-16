
'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { LoaderCircle, Send, MessageSquare, User, Sparkles, ArrowLeft } from 'lucide-react';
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
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isLoaded && !user) {
      router.replace('/login');
    }
  }, [user, isLoaded, router]);

  useEffect(() => {
    if (scrollAreaRef.current) {
        setTimeout(() => {
            scrollAreaRef.current!.scrollTop = scrollAreaRef.current!.scrollHeight;
        }, 100);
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
    <div className="flex flex-col h-screen w-full bg-muted/20">
        <header className="border-b p-4 flex-shrink-0 bg-background shadow-sm">
          <div className="flex items-center justify-between gap-3 max-w-4xl mx-auto">
            <div className="flex items-center gap-3">
              <Link href="/" passHref>
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <Avatar className="w-10 h-10 border-2 border-primary">
                  <AvatarFallback className="bg-primary/10 text-primary">
                      <Sparkles className="w-5 h-5" />
                  </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="font-headline text-2xl font-bold text-primary">Dr. Farmer</h1>
                <p className="text-sm text-muted-foreground">Your AI farming assistant</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
            <ScrollArea className="h-full">
                <div className="p-4 md:p-6 space-y-6 max-w-4xl mx-auto" ref={scrollAreaRef}>
                    {messages.length === 0 && !isLoading && (
                        <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground pt-24">
                            <MessageSquare className="h-16 w-16 mx-auto mb-4 text-primary/30" />
                            <p className="font-semibold text-xl text-foreground">Welcome to Dr. Farmer!</p>
                            <p className="text-md">Ask me anything about cultivation, plant diseases, soil health, and more.</p>
                        </div>
                    )}
                    {messages.map((message, index) => (
                    <div
                        key={index}
                        className={cn(
                        'flex items-end gap-3 w-full',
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
                            'max-w-xl rounded-xl px-4 py-3 shadow-sm',
                            message.sender === 'user'
                            ? 'bg-primary text-primary-foreground rounded-br-none'
                            : 'bg-background text-foreground rounded-bl-none'
                        )}
                        >
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>
                        </div>
                        {message.sender === 'user' && (
                        <Avatar className="w-9 h-9">
                                <AvatarFallback className="bg-muted-foreground/20 text-muted-foreground">
                                <User className="w-5 h-5" />
                                </AvatarFallback>
                        </Avatar>
                        )}
                    </div>
                    ))}
                    {isLoading && (
                        <div className="flex items-end gap-3 justify-start w-full">
                            <Avatar className="w-9 h-9 border-2 border-primary/50">
                                    <AvatarFallback className="bg-primary/10 text-primary">
                                    <Sparkles className="w-5 h-5" />
                                </AvatarFallback>
                            </Avatar>
                            <div className="max-w-md rounded-xl px-4 py-3 bg-background text-foreground shadow-sm rounded-bl-none">
                                <LoaderCircle className="w-5 h-5 animate-spin text-primary" />
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>
        </main>

        <footer className="p-4 border-t bg-background">
            <div className="max-w-4xl mx-auto w-full">
                <form onSubmit={handleSubmit} className="flex items-center gap-3">
                <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask Dr. Farmer a question..."
                    className="flex-grow resize-none rounded-full bg-muted border-muted-foreground/20 focus-visible:ring-primary/50"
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
                <p className="text-xs text-muted-foreground text-center pt-2">Dr. Farmer can make mistakes. Consider checking important information.</p>
            </div>
        </footer>
    </div>
  );
}
