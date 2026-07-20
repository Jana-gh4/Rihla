import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, X, Send, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatStore, useTripStore } from '@/store';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useGetCurrentAuthUser } from '@workspace/api-client-react';

export default function FloatingChat() {
  const { t } = useTranslation();
  const { isOpen, toggleChat, messages, addMessage, clearMessages } = useChatStore();
  const { currentTrip } = useTripStore();
  const { data: authData } = useGetCurrentAuthUser();
  const user = authData?.user;
  
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickActions = [
    t('chat.quick_actions.replace_lunch'),
    t('chat.quick_actions.more_cafes'),
    t('chat.quick_actions.luxury_options'),
    t('chat.quick_actions.hidden_gems'),
    t('chat.quick_actions.shorten_trip'),
    t('chat.quick_actions.rainy_day'),
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, isOpen]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isTyping) return;
    
    addMessage({ role: 'user', content: text });
    setInput('');
    setIsTyping(true);

    try {
      // First, create a conversation if we don't have one and user is logged in
      let currentConvId = conversationId;
      if (!currentConvId && user) {
        const res = await fetch('/api/openai/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'Trip Update' })
        });
        if (res.ok) {
          const data = await res.json();
          currentConvId = data.id;
          setConversationId(data.id);
        }
      }

      if (currentConvId) {
         // Real SSE call
         const response = await fetch(`/api/openai/conversations/${currentConvId}/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content: text })
         });
         
         if (!response.ok) throw new Error("SSE failed");

         const reader = response.body?.getReader();
         const decoder = new TextDecoder();
         let done = false;
         let accumulated = '';

         // Add empty assistant message placeholder to UI
         // Note: Zustand store isn't great for streaming updates.
         // A better approach is a local state variable for the streaming message,
         // then pushing it to store when done.
         let streamText = '';

         while (reader && !done) {
            const { value, done: doneReading } = await reader.read();
            done = doneReading;
            if (value) {
               const chunk = decoder.decode(value, { stream: true });
               const lines = chunk.split('\n');
               for (const line of lines) {
                  if (line.startsWith('data: ')) {
                     const data = line.slice(6);
                     if (data === '[DONE]') {
                        done = true;
                        break;
                     }
                     try {
                        const parsed = JSON.parse(data);
                        // server sends { content } per chunk
                        if (parsed.content) {
                           streamText += parsed.content;
                        }
                     } catch(e) {}
                  }
               }
            }
         }
         setIsTyping(false);
         addMessage({ role: 'assistant', content: streamText || "I've noted that. Let me know if you want me to regenerate."});

      } else {
        // Fallback for guest users without SSE endpoint access
        setTimeout(() => {
          setIsTyping(false);
          addMessage({ 
            role: 'assistant', 
            content: "I've noted that. I can update your itinerary with those preferences. Just click on an activity you'd like to replace or let me know if you want me to regenerate the whole day." 
          });
        }, 1500);
      }
    } catch (error) {
      console.error(error);
      setIsTyping(false);
      addMessage({ role: 'assistant', content: "Sorry, I had trouble processing that request. Please try again." });
    }
  };

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleChat}
            className="fixed bottom-20 md:bottom-8 right-4 md:right-8 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center z-50 hover-elevate-2"
          >
            <Sparkles className="w-6 h-6" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Drawer / Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ y: 20, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 20, opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-16 md:bottom-24 right-0 md:right-8 w-full md:w-96 h-[60vh] md:h-[500px] max-h-[80vh] bg-card border border-border shadow-2xl z-50 flex flex-col md:rounded-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="h-14 border-b border-border flex items-center justify-between px-4 bg-muted/30">
              <div className="flex items-center gap-2 text-primary font-medium">
                <Sparkles className="w-5 h-5" />
                <span>{t('chat.title')}</span>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={clearMessages} className="text-xs h-8">
                  Clear
                </Button>
                <Button variant="ghost" size="icon" onClick={toggleChat} className="rounded-full h-8 w-8">
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="text-center text-muted-foreground text-sm mt-8">
                  <Sparkles className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>How can I help adjust your trip?</p>
                </div>
              )}
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-2 text-sm",
                    msg.role === 'user' 
                      ? "bg-primary text-primary-foreground ml-auto rounded-br-sm" 
                      : "bg-muted text-foreground mr-auto rounded-bl-sm"
                  )}
                >
                  {msg.content}
                </div>
              ))}
              {isTyping && (
                <div className="bg-muted text-foreground mr-auto rounded-2xl rounded-bl-sm px-4 py-2 max-w-[85%] flex items-center gap-1 w-16 h-9">
                  <div className="w-2 h-2 rounded-full bg-foreground/40 animate-bounce" />
                  <div className="w-2 h-2 rounded-full bg-foreground/40 animate-bounce" style={{ animationDelay: '0.2s' }} />
                  <div className="w-2 h-2 rounded-full bg-foreground/40 animate-bounce" style={{ animationDelay: '0.4s' }} />
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            <div className="px-3 py-2 flex overflow-x-auto hide-scrollbar gap-2 border-t border-border/50 bg-background shrink-0">
              {quickActions.map((action, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(action)}
                  className="whitespace-nowrap px-3 py-1.5 rounded-full bg-secondary/50 text-secondary-foreground text-xs font-medium hover:bg-secondary transition-colors"
                >
                  {action}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-3 bg-background border-t border-border shrink-0">
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
                className="flex items-center gap-2 bg-muted/50 rounded-full px-4 py-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t('chat.placeholder')}
                  className="flex-1 bg-transparent border-none outline-none text-sm placeholder:text-muted-foreground"
                />
                <button 
                  type="submit" 
                  disabled={!input.trim() || isTyping}
                  className="text-primary disabled:opacity-50 transition-opacity"
                >
                  {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}