/**
 * ChatBubble Component — Message bubbles for the chat interface
 * Design: Neural Core — Holographic Sci-Fi HUD
 */

import { motion } from 'framer-motion';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

interface ChatBubbleProps {
  message: ChatMessage;
}

export default function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-[80%] px-4 py-3 rounded-lg text-sm leading-relaxed ${
          isUser
            ? 'bg-cyan-500/15 border border-cyan-500/20 text-cyan-100 rounded-br-none'
            : 'bg-white/5 border border-white/10 text-slate-300 rounded-bl-none'
        }`}
        style={{
          backdropFilter: 'blur(8px)',
          boxShadow: isUser
            ? '0 0 15px rgba(0, 229, 255, 0.1)'
            : 'none',
        }}
      >
        {message.text}
        <div className={`text-[9px] mt-1.5 opacity-50 font-mono ${
          isUser ? 'text-cyan-400' : 'text-slate-500'
        }`}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </motion.div>
  );
}
