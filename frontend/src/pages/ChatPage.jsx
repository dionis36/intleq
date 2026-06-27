import { useState, useRef, useEffect } from 'react';
import ZeroState from '../components/Canvas/ZeroState';
import ConversationStream from '../components/Canvas/ConversationStream';
import FloatingInputAnchor from '../components/Canvas/FloatingInputAnchor';
import apiClient from '../api/client';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

// Helper to generate a quick ID
const generateId = () => Math.random().toString(36).substring(2, 9);

const ChatPage = () => {
  const { isAuthenticated } = useAuth();
  const [sessionId, setSessionId] = useState(generateId());
  const [messages, setMessages] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const bottomRef = useRef(null);
  const abortControllerRef = useRef(null);
  const { showToast } = useToast();

  // Listen for the sidebar's "New Session" or "Load Session" clicks
  useEffect(() => {
    const handleNewSession = () => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
      
      if (isAuthenticated) {
        setMessages((prevMessages) => {
          if (prevMessages.length > 0) {
            window.dispatchEvent(new CustomEvent('intleq_save_session', { detail: { messages: prevMessages } }));
          }
          return [];
        });
      } else {
        setMessages([]);
      }
      setSessionId(generateId());
      setIsGenerating(false);
    };

    const handleLoadSession = (e) => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
      setSessionId(e.detail.sessionId);
      setMessages(e.detail.messages);
      setIsGenerating(false);
    };

    window.addEventListener('intleq_new_session', handleNewSession);
    window.addEventListener('intleq_load_session', handleLoadSession);
    return () => {
      window.removeEventListener('intleq_new_session', handleNewSession);
      window.removeEventListener('intleq_load_session', handleLoadSession);
    };
  }, []);

  // Real-time synchronization of the active session to the Sidebar
  useEffect(() => {
    if (isAuthenticated && messages.length > 0) {
      window.dispatchEvent(new CustomEvent('intleq_sync_session', {
        detail: { sessionId, messages }
      }));
    }
  }, [messages, sessionId, isAuthenticated]);

  // Auto-scroll to the invisible bottom anchor whenever messages update
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const handleSend = async (query, contextFile) => {
    // 1. Instantly append the user's query and attached file to the stream
    const newMessages = [...messages, { role: 'user', content: query, attachedFile: contextFile?.name }];
    setMessages(newMessages);
    setIsGenerating(true);

    abortControllerRef.current = new AbortController();

    try {
      let extractedText = null;
      if (contextFile) {
        extractedText = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target.result);
          reader.onerror = (e) => reject(e);
          reader.readAsText(contextFile);
        });
      }

      // Slice last 6 messages to prevent context overflow
      const historyPayload = messages.slice(-6).map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await apiClient.post('/api/ask', { 
        question: query,
        history: historyPayload,
        context_document: extractedText
      }, {
        signal: abortControllerRef.current.signal
      });
      
      setMessages([
        ...newMessages, 
        { 
          role: 'system', 
          content: response.data.answer,
          log_id: response.data.log_id
        }
      ]);
    } catch (error) {
      if (error.name === 'CanceledError' || error.message === 'canceled') {
        showToast("Generation stopped.", "info");
      } else {
        showToast(error.response?.data?.detail || "Failed to communicate with INTLEQ.", "error");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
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
      <FloatingInputAnchor 
        onSend={handleSend} 
        onStop={handleStop}
        isLocked={isGenerating} 
      />
    </div>
  );
};

export default ChatPage;
