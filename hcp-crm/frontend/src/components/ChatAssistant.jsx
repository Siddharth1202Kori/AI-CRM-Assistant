import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { submitChatInteraction, fetchInteractions } from '../features/crmSlice';
import { Send, Bot, User, Wrench, CheckCircle2, Loader2 } from 'lucide-react';

const ChatAssistant = () => {
  const [messages, setMessages] = useState([
    { 
      role: 'assistant', 
      text: 'Hi! I\'m your AI CRM Assistant. I can help you:\n\n• **Log interactions** — "Met Dr. Smith today, discussed Product X, positive outcome"\n• **Look up HCPs** — "Look up Dr. Johnson"\n• **Edit records** — "Change sentiment of interaction 3 to Positive"\n• **Schedule follow-ups** — "Schedule a follow-up for interaction 5 on 2026-05-10"\n• **Get suggestions** — "Suggest next actions for HCP 1"' 
    }
  ]);
  const [input, setInput] = useState('');
  const dispatch = useDispatch();
  const status = useSelector((state) => state.crm.chatStatus);
  const toolCalls = useSelector((state) => state.crm.toolCalls);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, status]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = { role: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    try {
      const responseData = await dispatch(submitChatInteraction(userMessage.text)).unwrap();
      
      // Build the assistant message with tool call info
      const assistantMsg = { 
        role: 'assistant', 
        text: responseData.response,
        toolCalls: responseData.tool_calls || [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
      
      // Refresh interaction list after any tool call
      if (responseData.tool_calls && responseData.tool_calls.length > 0) {
        dispatch(fetchInteractions());
      }
    } catch (err) {
      setMessages((prev) => [...prev, { 
        role: 'assistant', 
        text: '❌ Sorry, I encountered an error. Please make sure the backend is running and the GROQ_API_KEY is set.' 
      }]);
    }
  };

  const renderToolCalls = (calls) => {
    if (!calls || calls.length === 0) return null;
    
    const toolIcons = {
      log_interaction: '📝',
      edit_interaction: '✏️',
      lookup_hcp: '🔍',
      schedule_follow_up: '📅',
      analyze_sentiment: '💭',
      suggest_next_actions: '💡',
    };
    
    return (
      <div className="tool-calls-container">
        {calls.map((tc, idx) => (
          <div key={idx} className="tool-call-badge">
            <Wrench size={12} />
            <span>{toolIcons[tc.tool] || '🔧'} {tc.tool.replace(/_/g, ' ')}</span>
            {tc.result && <CheckCircle2 size={12} color="#4ade80" />}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="card chat-container">
      <h2 className="card-title">
        <Bot size={24} color="var(--primary)" /> AI Assistant
      </h2>
      <div className="chat-messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.role}`}>
            <div className="message-header">
              {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
              <span className="message-role">{msg.role === 'user' ? 'You' : 'Assistant'}</span>
            </div>
            <div className="message-text" dangerouslySetInnerHTML={{ 
              __html: msg.text
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\n/g, '<br/>') 
            }} />
            {msg.toolCalls && renderToolCalls(msg.toolCalls)}
          </div>
        ))}
        {status === 'loading' && (
          <div className="message assistant">
            <div className="message-header">
              <Bot size={14} />
              <span className="message-role">Assistant</span>
            </div>
            <div className="typing-indicator">
              <Loader2 size={16} className="spin" />
              <span>Processing with AI agent...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="chat-input-wrapper">
        <input 
          type="text" 
          placeholder="e.g. 'Met Dr. Smith, discussed Product X, positive sentiment'" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          disabled={status === 'loading'}
        />
        <button 
          className="btn" 
          onClick={handleSend} 
          disabled={status === 'loading' || !input.trim()}
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default ChatAssistant;
