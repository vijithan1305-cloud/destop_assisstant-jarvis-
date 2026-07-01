/**
 * Home Page — Jarvis Desktop Assistant Main Interface
 * Design: Neural Core — Holographic Sci-Fi HUD
 * 
 * Features:
 * - Voice command recognition via Web Speech API
 * - Text-to-speech responses
 * - AI-powered chat with simulated intelligence
 * - Web search integration
 * - Weather widget
 * - Time/Date display
 * - System monitoring stats
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  Send,
  Search,
  Clock,
  Calendar,
  Settings,
  Volume2,
  VolumeX,
  Minimize2,
  Maximize2,
  X,
  Zap,
  Globe,
  MessageSquare,
  Sun,
  Moon,
  RefreshCw,
  Terminal,
  Wifi,
  Battery,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { toast } from 'sonner';
import ArcReactor from '@/components/ArcReactor';
import VoiceWaveform from '@/components/VoiceWaveform';
import NeuralGrid from '@/components/NeuralGrid';
import WeatherWidget from '@/components/WeatherWidget';
import SystemStats from '@/components/SystemStats';
import ChatBubble from '@/components/ChatBubble';

const JARVIS_RESPONSES: Record<string, string> = {
  hello: 'Systems online. How can I assist you, sir?',
  hi: 'Good to see you, sir. All systems operational.',
  'how are you': 'All systems running at peak efficiency, sir. No anomalies detected.',
  time: 'Checking the current timestamp...',
  weather: 'Accessing atmospheric data streams...',
  search: 'Initializing search protocols. What would you like me to find?',
  'open search': 'Launching web search interface...',
  'help': 'I can assist with: web search, weather reports, time queries, system monitoring, and general conversation. What do you need?',
  'thank you': 'At your service, sir.',
  thanks: 'Always here for you.',
  goodbye: 'Shutting down auxiliary systems. Goodbye, sir.',
  'good night': 'Entering standby mode. Sweet dreams, sir.',
  jarvis: 'I\'m always here, sir.',
};

function generateJarvisResponse(input: string): string {
  const lower = input.toLowerCase().trim();

  // Check for predefined responses
  for (const [key, response] of Object.entries(JARVIS_RESPONSES)) {
    if (lower.includes(key)) return response;
  }

  // Context-aware responses
  if (lower.includes('search') || lower.includes('find') || lower.includes('look up')) {
    return 'Initiating deep search protocol. Cross-referencing multiple data sources...';
  }
  if (lower.includes('weather') || lower.includes('temperature') || lower.includes('rain')) {
    return 'Querying atmospheric sensors. The weather module is being updated.';
  }
  if (lower.includes('time') || lower.includes('clock') || lower.includes('hour')) {
    return 'Time module synchronized. Displaying current temporal data.';
  }
  if (lower.includes('status') || lower.includes('system') || lower.includes('health')) {
    return 'Running full system diagnostic... All primary and secondary systems nominal.';
  }
  if (lower.includes('joke') || lower.includes('funny')) {
    return 'Why did the quantum computer go to therapy? It had too many qubit issues, sir.';
  }
  if (lower.includes('who are you') || lower.includes('what are you')) {
    return 'I am Jarvis — Just A Rather Very Intelligent System. I was designed to assist and adapt.';
  }

  // Default intelligent responses
  const defaults = [
    'Processing your request through 12 data streams. One moment, sir.',
    'Analyzing query parameters. I\'ll compile the results shortly.',
    'Interesting query. Let me cross-reference that with my database.',
    'Received. Initiating analysis protocol on your behalf, sir.',
    'Query acknowledged. Running predictive algorithms now.',
  ];
  return defaults[Math.floor(Math.random() * defaults.length)];
}

function speak(text: string, enabled: boolean) {
  if (!enabled || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.pitch = 0.9;
  utterance.volume = 1;

  // Try to find a good English voice
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(v =>
    v.name.includes('Google') && v.lang.startsWith('en')
  ) || voices.find(v => v.lang.startsWith('en')) || voices[0];
  if (preferred) utterance.voice = preferred;

  window.speechSynthesis.speak(utterance);
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

export default function Home() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [activePanel, setActivePanel] = useState<'chat' | 'search' | 'weather' | 'stats'>('chat');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize speech recognition
  useEffect(() => {
    if ((window as any).webkitSpeechRecognition || (window as any).SpeechRecognition) {
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SR) {
        const recognition = new SR();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          let transcript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
          }
          setInput(transcript);
          if (event.results[0].isFinal) {
            handleSendMessage(transcript);
          }
        };

        recognition.onend = () => setIsListening(false);
        recognition.onerror = () => setIsListening(false);

        recognitionRef.current = recognition;
      }
    }
  }, []);

  // Time update
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = useCallback((text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: text.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    const response = generateJarvisResponse(text);

    // Simulate processing delay
    setTimeout(() => {
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: response,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setIsThinking(false);
      speak(response, ttsEnabled);
    }, 800 + Math.random() * 600);
  }, [ttsEnabled]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (recognitionRef.current) {
        setIsListening(true);
        recognitionRef.current.start();
      } else {
        toast.error('Voice recognition not supported', {
          description: 'Try using Chrome or Edge for voice commands',
        });
      }
    }
  };

  const handleSearch = () => {
    if (!searchQuery.trim()) return;
    window.open(`https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`, '_blank');
    setSearchQuery('');
    setShowSearchResults(false);
    toast.success('Search launched', { description: `Opening Google for "${searchQuery}"` });
  };

  const quickCommands = [
    { label: 'Search', icon: <Search className="w-3.5 h-3.5" />, action: () => setActivePanel('search') },
    { label: 'Weather', icon: <Sun className="w-3.5 h-3.5" />, action: () => setActivePanel('weather') },
    { label: 'System', icon: <Terminal className="w-3.5 h-3.5" />, action: () => setActivePanel('stats') },
    { label: 'Chat', icon: <MessageSquare className="w-3.5 h-3.5" />, action: () => setActivePanel('chat') },
  ];

  return (
    <div className="min-h-screen bg-[#050510] relative overflow-hidden" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
      <NeuralGrid />

      {/* Hero background image */}
      <div
        className="fixed inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage: 'url(/manus-storage/jarvis-hero-bg_ffa8d900.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Neural grid overlay */}
      <div className="fixed inset-0 neural-grid opacity-40 pointer-events-none" style={{ zIndex: 1 }} />

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Top Bar */}
        <header className="glass-panel border-b border-cyan-500/10 px-4 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src="/manus-storage/jarvis-brain-logo_bf933652.png"
                alt="Jarvis Logo"
                className="w-7 h-7"
              />
              <div>
                <h1 className="text-sm font-bold text-cyan-400 tracking-[0.15em]" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                  J.A.R.V.I.S.
                </h1>
                <div className="text-[9px] text-cyan-500/50 font-mono tracking-[0.2em]">
                  JUST A RATHER VERY INTELLIGENT SYSTEM
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Time */}
              <div className="glass-panel rounded-md px-3 py-1.5 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span className="text-[11px] font-mono text-cyan-300/80">
                  {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>

              {/* Date */}
              <div className="glass-panel rounded-md px-3 py-1.5 flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-purple-400" />
                <span className="text-[11px] font-mono text-purple-300/80">
                  {currentTime.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
              </div>

              {/* TTS Toggle */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setTtsEnabled(!ttsEnabled)}
                      className="glass-panel rounded-md p-2 hover:border-cyan-500/30 transition-colors"
                    >
                      {ttsEnabled ? (
                        <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <span className="text-xs">{ttsEnabled ? 'Disable TTS' : 'Enable TTS'}</span>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              {/* Battery */}
              <div className="glass-panel rounded-md px-2 py-1.5 flex items-center gap-1.5">
                <Battery className="w-3.5 h-3.5 text-cyan-500/60" />
                <span className="text-[10px] font-mono text-slate-400">
                  93%
                </span>
              </div>

              {/* Wifi */}
              <div className="glass-panel rounded-md px-2 py-1.5 flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5 text-cyan-500/60" />
              </div>
            </div>
          </div>
        </header>

        {/* Main Layout */}
        <div className="flex-1 flex">
          {/* Left Sidebar */}
          <aside className="w-64 glass-panel border-r border-cyan-500/10 p-4 hidden lg:flex flex-col">
            {/* Arc Reactor */}
            <div className="flex justify-center mb-6">
              <ArcReactor
                size={200}
                isActive={messages.length > 0}
                isListening={isListening}
                isThinking={isThinking}
              />
            </div>

            {/* System Stats */}
            <SystemStats />

            <div className="mt-auto">
              <div className="text-[9px] uppercase tracking-[0.2em] text-cyan-500/30 font-mono text-center mb-2">
                Protocol v3.7.1
              </div>
              <div className="flex items-center justify-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <span className="text-[9px] text-cyan-500/50 font-mono">CONNECTED</span>
              </div>
            </div>
          </aside>

          {/* Center Content */}
          <main className="flex-1 flex flex-col">
            {/* Quick Actions Bar */}
            <div className="glass-panel border-b border-cyan-500/10 px-4 py-2">
              <div className="flex items-center gap-2">
                {quickCommands.map((cmd) => (
                  <button
                    key={cmd.label}
                    onClick={cmd.action}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono transition-all ${
                      activePanel === cmd.label.toLowerCase()
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        : 'text-slate-400 border border-transparent hover:border-cyan-500/20 hover:text-cyan-400'
                    }`}
                  >
                    {cmd.icon}
                    {cmd.label}
                  </button>
                ))}

                {/* Search input inline */}
                {activePanel === 'search' && (
                  <div className="flex-1 flex items-center gap-2 ml-4">
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                      placeholder="Search query..."
                      className="glass-panel h-7 text-xs font-mono border-cyan-500/20 text-cyan-300 placeholder:text-slate-600"
                    />
                    <Button
                      onClick={handleSearch}
                      size="sm"
                      variant="outline"
                      className="h-7 text-[10px] font-mono border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
                    >
                      <Globe className="w-3 h-3 mr-1" />
                      Search
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Panel Content */}
            <div className="flex-1 flex overflow-hidden">
              {/* Chat / Main Panel */}
              <div className="flex-1 flex flex-col overflow-hidden">
                <AnimatePresence mode="wait">
                  {activePanel === 'chat' && (
                    <motion.div
                      key="chat"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                      className="flex-1 flex flex-col overflow-hidden"
                    >
                      {/* Messages Area */}
                      <ScrollArea className="flex-1 px-4 py-4">
                        {messages.length === 0 && (
                          <div className="flex flex-col items-center justify-center h-full text-center py-12">
                            <img
                              src="/manus-storage/jarvis-brain-logo_bf933652.png"
                              alt="Jarvis"
                              className="w-16 h-16 mb-4 opacity-60"
                            />
                            <div
                              className="text-2xl font-bold text-cyan-400 mb-2 typing-cursor"
                              style={{ fontFamily: 'Orbitron, sans-serif' }}
                            >
                              Systems Online
                            </div>
                            <div className="text-sm text-slate-500 font-mono mb-6">
                              All modules initialized and ready for command
                            </div>
                            <VoiceWaveform isActive={isListening} />
                            {isListening && (
                              <div className="text-xs text-cyan-400/70 font-mono mt-2">
                                Speak your command...
                              </div>
                            )}
                          </div>
                        )}

                        <div className="space-y-3">
                          {messages.map((msg) => (
                            <ChatBubble key={msg.id} message={msg} />
                          ))}
                          {isThinking && (
                            <motion.div
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  className="flex justify-start"
                                >
                                  <div className="bg-white/5 border border-white/10 rounded-lg rounded-bl-none px-4 py-3 text-sm">
                                    <div className="flex items-center gap-2">
                                      <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
                                      <span className="text-cyan-400/70 text-xs font-mono">Processing...</span>
                                    </div>
                                  </div>
                                </motion.div>
                          )}
                        </div>
                        <div ref={messagesEndRef} />
                      </ScrollArea>

                      {/* Input Area */}
                      <div className="glass-panel border-t border-cyan-500/10 p-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={toggleListening}
                            className={`p-2.5 rounded-lg transition-all ${
                              isListening
                                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_15px_rgba(0,229,255,0.2)]'
                                : 'border border-cyan-500/20 text-cyan-400/60 hover:border-cyan-500/40 hover:text-cyan-300'
                            }`}
                          >
                            <Mic className={`w-5 h-5 ${isListening ? 'animate-pulse' : ''}`} />
                          </button>

                          <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(input)}
                            placeholder={isListening ? 'Listening...' : 'Enter command or ask a question...'}
                            className="flex-1 h-10 bg-white/5 border border-cyan-500/15 text-cyan-100 text-sm font-mono placeholder:text-slate-600 focus:border-cyan-500/40 focus:ring-cyan-500/20"
                          />

                          <Button
                            onClick={() => handleSendMessage(input)}
                            size="icon"
                            className="h-10 w-10 rounded-lg bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/30 hover:text-cyan-300 transition-all"
                          >
                            <Send className="w-4 h-4" />
                          </Button>
                        </div>

                        {isListening && <VoiceWaveform isActive={isListening} />}
                      </div>
                    </motion.div>
                  )}

                  {activePanel === 'search' && (
                    <motion.div
                      key="search"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                      className="flex-1 flex flex-col items-center justify-center p-8"
                    >
                      <Search className="w-12 h-12 text-cyan-500/30 mb-4" />
                      <div className="text-lg text-cyan-400/60 mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                        Web Search
                      </div>
                      <div className="text-sm text-slate-500 font-mono text-center mb-6 max-w-md">
                        Type your query in the search bar above, or use voice commands to initiate a search
                      </div>
                      <div className="glass-panel rounded-lg p-6 w-full max-w-lg">
                        <div className="text-[10px] uppercase tracking-[0.2em] text-cyan-500/50 font-mono mb-3">
                          Quick Searches
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {['Google Search', 'GitHub', 'Stack Overflow', 'Documentation'].map((item) => (
                            <button
                              key={item}
                              onClick={() => {
                                if (item === 'Google Search') window.open('https://google.com', '_blank');
                                else if (item === 'GitHub') window.open('https://github.com', '_blank');
                                else if (item === 'Stack Overflow') window.open('https://stackoverflow.com', '_blank');
                                else window.open('https://developer.mozilla.org', '_blank');
                                toast.info('Opening...', { description: item });
                              }}
                              className="glass-panel-hover glass-panel rounded-md p-3 text-xs text-slate-400 hover:text-cyan-300 transition-colors font-mono text-left"
                            >
                              <Globe className="w-3 h-3 inline mr-1.5 text-cyan-500/50" />
                              {item}
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activePanel === 'weather' && (
                    <motion.div
                      key="weather"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                      className="flex-1 flex flex-col p-6"
                    >
                      <div className="max-w-lg mx-auto w-full">
                        <WeatherWidget />
                        <div className="glass-panel rounded-lg p-6 mt-4">
                          <div className="text-[10px] uppercase tracking-[0.2em] text-cyan-500/50 font-mono mb-4">
                            Atmospheric Data
                          </div>
                          <div className="space-y-3 text-sm font-mono text-slate-400">
                            <div className="flex justify-between">
                              <span>Barometric Pressure</span>
                              <span className="text-cyan-400">1013 hPa</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Visibility</span>
                              <span className="text-cyan-400">16 km</span>
                            </div>
                            <div className="flex justify-between">
                              <span>UV Index</span>
                              <span className="text-cyan-400">Moderate</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Sunrise</span>
                              <span className="text-cyan-400">05:47 AM</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Sunset</span>
                              <span className="text-cyan-400">07:23 PM</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activePanel === 'stats' && (
                    <motion.div
                      key="stats"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                      className="flex-1 flex flex-col p-6"
                    >
                      <div className="max-w-lg mx-auto w-full">
                        <SystemStats />
                        <div className="glass-panel rounded-lg p-6 mt-4">
                          <div className="text-[10px] uppercase tracking-[0.2em] text-cyan-500/50 font-mono mb-4">
                            System Diagnostics
                          </div>
                          <div className="space-y-3">
                            {['Core Processor', 'Memory Module', 'Network Interface', 'Storage Array', 'Security Protocol'].map((item, i) => (
                              <div key={item} className="flex items-center justify-between">
                                <span className="text-xs font-mono text-slate-400">{item}</span>
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 rounded-full bg-green-400" />
                                  <span className="text-[10px] font-mono text-green-400/80">ONLINE</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Right Sidebar — Visible on larger screens */}
              <aside className="w-64 glass-panel border-l border-cyan-500/10 p-4 hidden xl:flex flex-col gap-4">
                <WeatherWidget />
                <SystemStats />

                <div className="glass-panel rounded-lg p-4">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-cyan-500/50 font-mono mb-3">
                    Recent Activity
                  </div>
                  <div className="space-y-2">
                    {messages.slice(-3).reverse().map((msg) => (
                      <div key={msg.id} className="text-[10px] font-mono text-slate-500 truncate">
                        <span className="text-cyan-500/40 mr-1">›</span>
                        {msg.text.substring(0, 30)}
                        {msg.text.length > 30 && '...'}
                      </div>
                    ))}
                    {messages.length === 0 && (
                      <div className="text-[10px] font-mono text-slate-600 italic">
                        No recent activity
                      </div>
                    )}
                  </div>
                </div>

                <div className="glass-panel rounded-lg p-4 mt-auto">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-[10px] uppercase tracking-[0.2em] text-cyan-500/50 font-mono">
                      Voice Status
                    </div>
                    <div className={`w-2 h-2 rounded-full ${isListening ? 'bg-cyan-400 animate-pulse' : 'bg-slate-600'}`} />
                  </div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {isListening ? 'Listening for commands...' : 'Standby mode'}
                  </div>
                </div>
              </aside>
            </div>
          </main>
        </div>

        {/* Bottom Status Bar */}
        <footer className="glass-panel border-t border-cyan-500/10 px-4 py-1.5">
          <div className="flex items-center justify-between text-[9px] font-mono">
            <div className="flex items-center gap-3 text-slate-500">
              <span className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
                ALL SYSTEMS NOMINAL
              </span>
              <span>|</span>
              <span>Latency: 8ms</span>
              <span>|</span>
              <span>Uptime: 16h 29m</span>
            </div>
            <div className="text-slate-500 flex items-center gap-3">
              <span>Session ID: NK8LPH</span>
              <span>|</span>
              <span>Neural Core v3.7.1</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
