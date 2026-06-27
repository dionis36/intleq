import { useState, useRef, useEffect } from 'react';
import ZeroState from '../components/Canvas/ZeroState';
import ConversationStream from '../components/Canvas/ConversationStream';
import FloatingInputAnchor from '../components/Canvas/FloatingInputAnchor';
import apiClient from '../api/client';
import { useToast } from '../context/ToastContext';

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const bottomRef = useRef(null);
  const { showToast } = useToast();

  // Auto-scroll to the invisible bottom anchor whenever messages update
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const handleSend = async (query) => {
    // 1. Instantly append the user's query to the stream
    const newMessages = [...messages, { role: 'user', content: query }];
    setMessages(newMessages);
    setIsGenerating(true);

    try {
      const response = await apiClient.post('/api/ask', { question: query });
      
      setMessages([
        ...newMessages, 
        { 
          role: 'system', 
          content: response.data.answer,
          log_id: response.data.log_id
        }
      ]);
    } catch (error) {
      showToast(error.response?.data?.detail || "Failed to communicate with INTLEQ.", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden">
      {/* The vertically flowing canvas with theme-agnostic mask fading */}
      <div 
        className="flex-1 overflow-y-auto overflow-x-hidden p-6 md:p-12 scroll-smooth"
        style={{
          maskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 10%, black 100%)'
        }}
      >
        {messages.length === 0 ? (
          <ZeroState onSelect={handleSend} />
        ) : (
          <ConversationStream messages={messages} isGenerating={isGenerating} />
        )}
        
        {/* Invisible Spacer to guarantee clearance above the Floating Input Anchor */}
        <div ref={bottomRef} className="h-40 w-full shrink-0" />
      </div>

      {/* The Floating Anchor */}
      <FloatingInputAnchor onSend={handleSend} isLocked={isGenerating} />
    </div>
  );
};

export default ChatPage;
