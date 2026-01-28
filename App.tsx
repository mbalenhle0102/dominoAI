import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { MessageBubble } from './components/MessageBubble';
import { SubscriptionModal } from './components/SubscriptionModal';
import { IconSend, IconMenu, IconRefresh } from './components/Icons';
import { sendMessageToGemini, resetChat, initializeChat } from './services/gemini';
import { getSubscriptionStatus, activateSubscription, SubscriptionState } from './services/subscription';
import { getHistory, saveHistory, generateSessionTitle, deleteHistorySession } from './services/history';
import { Message, ConversationFlow, UserLevel, ChatSession } from './types';
import { INITIAL_GREETING } from './constants';

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [userLevel, setUserLevel] = useState<UserLevel>('Beginner');
  const [subscription, setSubscription] = useState<SubscriptionState>({ isExpired: false, isSubscribed: false, daysLeft: 30 });
  
  // History State
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check subscription status
    setSubscription(getSubscriptionStatus());
    
    // Load history
    const history = getHistory();
    setSessions(history);
    
    // Start new session
    startNewSession();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Save messages to history whenever they change
  useEffect(() => {
      if (!currentSessionId || messages.length <= 1) return; // Don't save if only greeting exists

      const updatedSessions = sessions.map(session => {
          if (session.id === currentSessionId) {
              return {
                  ...session,
                  messages,
                  title: session.title === 'New Conversation' ? generateSessionTitle(messages) : session.title,
                  timestamp: Date.now()
              };
          }
          return session;
      });

      // If session doesn't exist in array (e.g. new), add it
      if (!updatedSessions.find(s => s.id === currentSessionId)) {
          const newSession: ChatSession = {
              id: currentSessionId,
              title: generateSessionTitle(messages),
              timestamp: Date.now(),
              messages
          };
          updatedSessions.unshift(newSession);
      }

      setSessions(updatedSessions);
      saveHistory(updatedSessions);
  }, [messages, currentSessionId]);

  const startNewSession = async () => {
    resetChat();
    const newId = Date.now().toString();
    setCurrentSessionId(newId);
    setMessages([]);
    setIsLoading(true);
    await initializeChat(); // Start fresh Gemini session
    setMessages([{
        id: 'init-1',
        role: 'model',
        content: INITIAL_GREETING,
        timestamp: Date.now()
    }]);
    setIsLoading(false);
  };

  const handleSelectSession = async (sessionId: string) => {
      const session = sessions.find(s => s.id === sessionId);
      if (session) {
          setCurrentSessionId(sessionId);
          setMessages(session.messages);
          // Restore Gemini context with history
          await initializeChat(session.messages);
      }
  };

  const handleDeleteSession = (sessionId: string) => {
      const updated = deleteHistorySession(sessionId);
      setSessions(updated);
      if (currentSessionId === sessionId) {
          startNewSession();
      }
  };

  const handleSubscribe = () => {
    activateSubscription();
    setSubscription(getSubscriptionStatus());
  };

  const handleSendMessage = async (text: string, isHiddenContextUpdate: boolean = false) => {
    // Prevent sending if expired and not subscribed
    if (subscription.isExpired && !subscription.isSubscribed) return;

    if ((!text.trim() && !isHiddenContextUpdate) || isLoading) return;

    if (!isHiddenContextUpdate) {
        const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: text,
        timestamp: Date.now()
        };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
    }
    
    setIsLoading(true);

    try {
      // If updating context invisibly, prefix the text
      const promptToSend = isHiddenContextUpdate 
        ? `[SYSTEM UPDATE: The user has switched to ${userLevel} mode. Adjust your complexity accordingly.] ${text}` 
        : text;

      const responseText = await sendMessageToGemini(promptToSend);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        timestamp: Date.now()
      };
      
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
       const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "Connection to the service could not be established. Please retry.",
        timestamp: Date.now(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFlowSelect = (flowId: ConversationFlow, prompt: string) => {
    handleSendMessage(prompt);
  };

  const handleLevelChange = (newLevel: UserLevel) => {
    setUserLevel(newLevel);
    // Send an invisible message to the bot to update context without showing it in the UI bubbles
    handleSendMessage(`Switching context to ${newLevel} mode. Please acknowledge briefly and adjust explanation style.`, true);
  };

  const handleQuizAnswer = (answer: string) => {
      handleSendMessage(`I select answer: ${answer}. Please verify correctness and explain.`);
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(input);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      
      <SubscriptionModal 
        isOpen={subscription.isExpired && !subscription.isSubscribed} 
        onSubscribe={handleSubscribe} 
      />

      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
        onSelectFlow={handleFlowSelect}
        userLevel={userLevel}
        onLevelChange={handleLevelChange}
        subscription={subscription}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={handleSelectSession}
        onDeleteSession={handleDeleteSession}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full w-full relative">
        
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 flex-shrink-0 z-10 shadow-sm">
          <div className="flex items-center">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 mr-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <IconMenu />
            </button>
            <h2 className="text-lg font-bold text-slate-800 tracking-tight">Domino AI</h2>
            <span className={`ml-3 text-[10px] px-2 py-0.5 rounded-full font-medium ${
                userLevel === 'Beginner' ? 'bg-emerald-100 text-emerald-700' : 'bg-purple-100 text-purple-700'
            }`}>
                {userLevel} Mode
            </span>
          </div>
          <div className="flex items-center space-x-2">
             <button 
                onClick={startNewSession}
                className="flex items-center text-xs font-medium text-slate-500 hover:text-rose-600 px-3 py-1.5 rounded-full hover:bg-rose-50 transition-colors"
                title="Reset Conversation"
             >
                 <IconRefresh className="w-4 h-4 mr-1.5" />
                 <span>New Session</span>
             </button>
          </div>
        </header>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50/50">
          <div className="max-w-3xl mx-auto">
            {messages.map((msg) => (
              <MessageBubble 
                key={msg.id} 
                message={msg} 
                onAnswer={handleQuizAnswer}
              />
            ))}
            
            {isLoading && (
              <div className="flex justify-start mb-6 animate-pulse">
                <div className="flex-shrink-0 h-10 w-10 rounded-full bg-rose-100 text-rose-600 mr-3 flex items-center justify-center">
                   <IconMenu className="w-5 h-5" /> 
                </div>
                <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none shadow-sm flex items-center space-x-1">
                  <div className="w-2 h-2 bg-rose-400 rounded-full typing-dot"></div>
                  <div className="w-2 h-2 bg-rose-400 rounded-full typing-dot"></div>
                  <div className="w-2 h-2 bg-rose-400 rounded-full typing-dot"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-200 flex-shrink-0">
          <div className="max-w-3xl mx-auto relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={userLevel === 'Beginner' ? "Inquire about fundamental concepts..." : "Inquire about architectural mechanics..."}
              className="w-full pr-12 pl-4 py-3.5 bg-slate-50 border-slate-200 focus:border-rose-500 focus:ring-2 focus:ring-rose-200 rounded-xl resize-none text-slate-800 placeholder:text-slate-400 focus:outline-none transition-all shadow-sm text-sm"
              rows={1}
              style={{ minHeight: '52px', maxHeight: '150px' }}
            />
            <button
              onClick={() => handleSendMessage(input)}
              disabled={!input.trim() || isLoading}
              className={`absolute right-2 top-2 p-2 rounded-lg transition-colors ${
                input.trim() && !isLoading
                  ? 'bg-rose-600 text-white hover:bg-rose-700 shadow-md' 
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              <IconSend className="w-5 h-5" />
            </button>
          </div>
          <p className="text-center text-[10px] text-slate-400 mt-2">
            Domino AI | Proficiency: {userLevel} | Reference academic modules for details.
          </p>
        </div>

      </div>
    </div>
  );
}

export default App;