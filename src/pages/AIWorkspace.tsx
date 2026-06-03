import * as React from 'react';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User as UserIcon, 
  FileText, 
  Users, 
  Layout,
  ChevronRight,
  RefreshCw,
  Copy,
  Plus,
  Clock,
  Zap,
  Calendar,
  Settings,
  MoreHorizontal,
  Mail,
  PieChart,
  MessageSquare,
  ListChecks
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { geminiService } from '@/services/gemini';
import { toast } from 'sonner';

interface Message {
  role: 'user' | 'model';
  content: string;
}

const RECENT_PROMPTS = [
  'Draft proposal for Client A',
  'Summarize last meeting notes',
  'Create marketing plan',
  'Analyze sales data',
  'Write introductory email',
  'Generate invoice template'
];

const SMART_ACTIONS = [
  { icon: ListChecks, label: 'Extract Action Items' },
  { icon: Calendar, label: 'Schedule Meeting' },
  { icon: Users, label: 'Create CRM Contact' },
  { icon: PieChart, label: 'Generate Report' },
];

const TEMPLATES = [
  { icon: Mail, label: 'Email Writer' },
  { icon: FileText, label: 'Proposal Generator' },
  { icon: Zap, label: 'Workflow Builder' },
  { icon: MessageSquare, label: 'Sales Script' },
];

const COMMAND_SUGGESTIONS = [
  { icon: FileText, label: '/generate-proposal' },
  { icon: MessageSquare, label: '/summarize-meeting' },
  { icon: ListChecks, label: '/create-task' },
  { icon: Sparkles, label: '/analyze-document' },
];


export function AIWorkspace() {
  const [messages, setMessages] = React.useState<Message[]>([
    { role: 'model', content: "Certainly! Here is a draft for the follow-up email:\n\nSubject: Following Up on Our Project Proposal Discussion\n\nHi Sarah,\n\nIt was great discussing the project proposal with you yesterday. I'm writing to follow up on a few points we covered and see if you have any further questions. I've refined the scope based on your feedback and attached the updated document for your review.\n\nLooking forward to your thoughts.\n\nBest regards,\n[Your Name]..." }
  ]);
  const [inputValue, setInputValue] = React.useState('');
  const [isTyping, setIsTyping] = React.useState(false);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = inputValue;
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInputValue('');
    setIsTyping(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));
      const response = await geminiService.assistantChat(userMessage, history);
      setMessages(prev => [...prev, { role: 'model', content: response }]);
    } catch (error) {
      toast.error('AI Assistant failed to respond');
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] overflow-hidden flex bg-pink-50 text-black">
      {/* Left Sidebar: Recent Prompts */}
      <aside className="w-64 border-r border-black/10 bg-pink-50 hidden lg:flex flex-col">
        <div className="p-6 border-b border-black/5">
          <h2 className="text-[10px] font-black text-black/50 mb-4 px-2 tracking-[0.2em] uppercase italic">Sync History</h2>
          <div className="space-y-1">
            {RECENT_PROMPTS.map((prompt, i) => (
              <Button 
                key={i} 
                variant="ghost" 
                className="w-full justify-start text-[11px] font-black uppercase tracking-widest text-black/60 hover:text-black hover:bg-black/5 h-9 px-2 gap-3 transition-all italic"
              >
                <Clock className="w-3.5 h-3.5 text-black/40" />
                <span className="truncate">{prompt}</span>
              </Button>
            ))}
          </div>
        </div>
        <div className="p-4 mt-auto">
          <Button variant="outline" className="w-full h-10 rounded-xl gap-2 text-black border-black/10 bg-black/5 hover:bg-black/10 font-black uppercase tracking-widest text-[10px] italic">
            <Plus className="w-4 h-4 text-black/50" /> 
            <span>Initialize Node</span>
          </Button>
        </div>
      </aside>

      {/* Main AI Workspace Area */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        <div className="p-6 flex items-center justify-between z-10 bg-pink-50/60 backdrop-blur-md border-b border-black/10">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-pink-600 shadow-[0_0_8px_rgba(225,29,72,0.8)] animate-pulse" />
            <h1 className="text-sm font-black text-black tracking-[0.2em] uppercase italic">Neural Workspace</h1>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="ghost" size="icon" className="h-8 w-8 text-black/60 hover:text-black hover:bg-black/10 transition-colors">
                <Settings className="w-4 h-4" />
             </Button>
             <Button variant="ghost" size="icon" className="h-8 w-8 text-black/60 hover:text-black hover:bg-black/10 transition-colors">
                <MoreHorizontal className="w-4 h-4" />
             </Button>
          </div>
        </div>

        <ScrollArea className="flex-1 p-6 lg:p-10">
          <div className="max-w-3xl mx-auto space-y-12 pb-10">
            {messages.map((message, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn(
                  "flex gap-6",
                  message.role === 'user' ? "flex-row-reverse" : ""
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-xl shrink-0 flex items-center justify-center shadow-lg border transition-transform hover:scale-110",
                  message.role === 'model' ? "bg-pink-100 border-pink-200 text-pink-600 shadow-pink-500/5" : "bg-black/5 border-black/10 text-black/50"
                )}>
                  {message.role === 'model' ? <Bot className="w-6 h-6 stroke-[1.5]" /> : <UserIcon className="w-6 h-6 stroke-[1.5]" />}
                </div>
                <div className={cn(
                  "flex-1 space-y-2",
                  message.role === 'user' ? "text-right" : ""
                )}>
                   <div className={cn(
                     "text-[10px] font-black uppercase tracking-[0.2em] text-black/50 mb-1 italic",
                     message.role === 'user' ? "text-right" : ""
                   )}>
                      {message.role === 'model' ? "Nichekala Core-01" : "Source Link"}
                   </div>
                   <div className={cn(
                    "text-[13px] leading-relaxed whitespace-pre-wrap font-sans tracking-tight",
                    message.role === 'model' ? "font-bold text-black" : "font-black text-black italic"
                   )}>
                     {message.content}
                   </div>
                   {message.role === 'model' && (
                     <div className="pt-4 flex items-center gap-2">
                        <div className="h-[1px] flex-1 bg-black/5 rounded-full overflow-hidden">
                           <div className="h-full w-full bg-pink-600/40 rounded-full" />
                        </div>
                        <span className="text-[9px] font-black text-pink-600 uppercase tracking-widest italic animate-pulse">Analysis Finalized</span>
                     </div>
                   )}
                </div>
              </motion.div>
            ))}
            {isTyping && (
              <div className="flex gap-6">
                <div className="w-10 h-10 rounded-xl bg-pink-100 border border-pink-200 flex items-center justify-center shrink-0">
                  <Bot className="w-6 h-6 text-pink-600 animate-bounce" />
                </div>
                <div className="flex-1 flex gap-1 items-center pt-2">
                   <div className="w-1 h-1 bg-pink-600/40 rounded-full animate-pulse" />
                   <div className="w-1 h-1 bg-pink-600/40 rounded-full animate-pulse delay-75" />
                   <div className="w-1 h-1 bg-pink-600/40 rounded-full animate-pulse delay-150" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Floating Input Area */}
        <div className="p-6 lg:p-10 pt-0 bg-pink-50 border-t border-black/5">
          <div className="max-w-3xl mx-auto space-y-4">
             {/* Suggestions */}
             <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2 duration-700">
               {COMMAND_SUGGESTIONS.map((s, i) => (
                 <button 
                  key={i}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/5 border border-black/10 shadow-sm text-[10px] font-black uppercase tracking-widest text-black/50 hover:border-pink-500/50 hover:text-black transition-all group italic"
                  onClick={() => setInputValue(s.label + ' ')}
                 >
                    <s.icon className="w-3.5 h-3.5 text-black/70 group-hover:text-pink-600" />
                    {s.label}
                 </button>
               ))}
            </div>

            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-pink-500/20 to-pink-400/20 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
              <div className="relative bg-white border border-black/10 rounded-2xl shadow-2xl shadow-black/10 overflow-hidden focus-within:border-pink-500/30">
                <Input 
                  placeholder="Transmit neural query or type '/' for protocol..." 
                  className="h-14 border-none bg-transparent pl-6 pr-16 text-sm font-black text-black italic placeholder:text-black/30 focus-visible:ring-0"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                />
                <Button 
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim() || isTyping}
                  className="absolute right-2 top-2 h-10 w-10 bg-black hover:bg-gray-800 text-white rounded-xl p-0 shadow-lg transition-transform active:scale-95"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Right Sidebar: Smart Actions & Templates */}
      <aside className="w-72 border-l border-black/10 bg-pink-50 hidden xl:flex flex-col p-6 space-y-10 overflow-y-auto">
        <section className="space-y-4">
           <div className="flex flex-col gap-1">
             <h3 className="text-[11px] font-black text-black tracking-[0.2em] uppercase italic">System Protocols</h3>
             <p className="text-[9px] text-black/60 font-black uppercase tracking-widest italic">Automated routine sequences</p>
           </div>
           
           <div className="space-y-4 pt-4 border-t border-black/5">
             <h4 className="text-[9px] font-black text-black/50 uppercase tracking-[0.2em] italic">Direct Commands</h4>
             <div className="space-y-2">
                {SMART_ACTIONS.map((action, i) => (
                 <Button key={i} variant="ghost" className="w-full justify-start gap-4 p-3 h-auto bg-black/5 hover:bg-black/10 border border-black/5 hover:border-black/10 rounded-xl font-black text-[11px] text-black/60 hover:text-black uppercase tracking-widest italic transition-all">
                    <action.icon className="w-4 h-4 text-black/50 group-hover:text-pink-600" />
                    {action.label}
                 </Button>
               ))}
             </div>
           </div>

           <div className="space-y-4 pt-4 border-t border-black/5">
             <h4 className="text-[9px] font-black text-black/50 uppercase tracking-[0.2em] italic">Core Templates</h4>
             <div className="space-y-2">
               {TEMPLATES.map((template, i) => (
                 <Button key={i} variant="ghost" className="w-full justify-start gap-4 p-3 h-auto bg-black/5 hover:bg-black/10 border border-black/5 hover:border-black/10 rounded-xl font-black text-[11px] text-black/60 hover:text-black uppercase tracking-widest italic transition-all">
                    <template.icon className="w-4 h-4 text-black/50 group-hover:text-pink-600" />
                    {template.label}
                 </Button>
               ))}
             </div>
           </div>
        </section>

        <section className="mt-auto p-4 bg-black/5 rounded-2xl border border-black/5 border-dashed relative overflow-hidden group">
           <Zap className="absolute -top-2 -right-2 w-12 h-12 text-black/5 group-hover:scale-110 transition-transform duration-700" />
           <p className="text-[9px] font-black text-pink-600 uppercase tracking-[0.2em] mb-1 italic">Optimization Tip</p>
           <p className="text-[10px] text-black/60 font-bold leading-relaxed italic tracking-tight">Toggle <kbd className="bg-black/5 border border-black/10 px-1 rounded text-black mx-0.5">ctrl + n</kbd> for rapid protocol swap.</p>
        </section>
      </aside>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
