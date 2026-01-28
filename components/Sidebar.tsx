import React, { useState } from 'react';
import { SUGGESTED_FLOWS, COURSE_MODULES } from '../constants';
import { ConversationFlow, UserLevel, ChatSession } from '../types';
import { IconBrain, IconMessage, IconShield, IconBriefcase, IconCode, IconQuiz, IconHistory, IconSearch, IconTrash } from './Icons';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFlow: (flowId: ConversationFlow, prompt: string) => void;
  userLevel: UserLevel;
  onLevelChange: (level: UserLevel) => void;
  subscription: { isSubscribed: boolean; daysLeft: number };
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
}

const FlowIcon = ({ icon }: { icon: string }) => {
    switch (icon) {
        case 'brain': return <IconBrain className="w-5 h-5" />;
        case 'message': return <IconMessage className="w-5 h-5" />;
        case 'shield': return <IconShield className="w-5 h-5" />;
        case 'briefcase': return <IconBriefcase className="w-5 h-5" />;
        case 'code': return <IconCode className="w-5 h-5" />;
        case 'quiz': return <IconQuiz className="w-5 h-5" />;
        default: return <IconBrain className="w-5 h-5" />;
    }
}

export const Sidebar: React.FC<SidebarProps> = ({ 
    isOpen, onClose, onSelectFlow, userLevel, onLevelChange, subscription,
    sessions, currentSessionId, onSelectSession, onDeleteSession
}) => {
  const [activeTab, setActiveTab] = useState<'explore' | 'history'>('explore');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSessions = sessions.filter(session => {
      const query = searchQuery.toLowerCase();
      const matchesTitle = session.title.toLowerCase().includes(query);
      const matchesContent = session.messages.some(m => m.content.toLowerCase().includes(query));
      return matchesTitle || matchesContent;
  }).sort((a, b) => b.timestamp - a.timestamp);

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/30 z-20 md:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Sidebar Content */}
      <div className={`
        fixed md:relative z-30 inset-y-0 left-0 w-72 bg-slate-900 text-slate-100 transform transition-transform duration-300 ease-in-out flex flex-col h-full border-r border-slate-800 shadow-2xl
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 border-b border-slate-800 flex items-center space-x-3 bg-slate-900">
          <div className="bg-rose-600 p-2 rounded-lg shadow-lg shadow-rose-600/20">
             <IconBrain className="w-6 h-6 text-white" />
          </div>
          <div>
              <h1 className="text-xl font-bold tracking-tight">Domino AI</h1>
              <p className="text-xs text-slate-400">Advanced Knowledge System</p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-800">
            <button
                onClick={() => setActiveTab('explore')}
                className={`flex-1 py-3 text-sm font-medium transition-colors relative ${activeTab === 'explore' ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
                Explore
                {activeTab === 'explore' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-rose-500"></div>}
            </button>
            <button
                onClick={() => setActiveTab('history')}
                className={`flex-1 py-3 text-sm font-medium transition-colors relative ${activeTab === 'history' ? 'text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
                History
                {activeTab === 'history' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-rose-500"></div>}
            </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4 px-4 custom-scrollbar">
          
          {activeTab === 'explore' ? (
            <>
                {/* User Level Toggle */}
                <div className="mb-6 bg-slate-800/50 p-3 rounded-lg border border-slate-800">
                    <h3 className="text-[10px] uppercase font-bold text-slate-500 mb-2 tracking-wider">Proficiency Level</h3>
                    <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-700">
                        <button 
                            onClick={() => onLevelChange('Beginner')}
                            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                                userLevel === 'Beginner' 
                                ? 'bg-emerald-600 text-white shadow' 
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                        >
                            Beginner
                        </button>
                        <button 
                            onClick={() => onLevelChange('Advanced')}
                            className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                                userLevel === 'Advanced' 
                                ? 'bg-rose-600 text-white shadow' 
                                : 'text-slate-400 hover:text-slate-200'
                            }`}
                        >
                            Advanced
                        </button>
                    </div>
                </div>

                <div className="mb-8">
                    <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">Learning Sequences</h2>
                    <div className="space-y-2">
                    {SUGGESTED_FLOWS.map((flow) => (
                        <button
                        key={flow.id}
                        onClick={() => {
                            onSelectFlow(flow.id, flow.prompt);
                            if (window.innerWidth < 768) onClose();
                        }}
                        className="w-full flex items-center space-x-3 px-3 py-3 rounded-lg hover:bg-slate-800 transition-colors text-left group border border-transparent hover:border-slate-700"
                        >
                        <span className={`transition-colors ${
                            flow.id === ConversationFlow.QUIZ_ME ? 'text-amber-400' :
                            flow.id === ConversationFlow.CODE_DEMO ? 'text-blue-400' :
                            'text-slate-400 group-hover:text-rose-400'
                        }`}>
                            <FlowIcon icon={flow.icon} />
                        </span>
                        <span className="text-sm font-medium text-slate-300 group-hover:text-white">{flow.label}</span>
                        </button>
                    ))}
                    </div>
                </div>

                <div>
                    <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">Academic Modules</h2>
                    <div className="space-y-3">
                    {COURSE_MODULES.map((module) => (
                        <div key={module.id} className="p-3 bg-slate-800/50 rounded-lg border border-slate-800 hover:border-slate-700 transition-colors cursor-default">
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-rose-500">{module.id}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                                module.level === 'Beginner' ? 'bg-emerald-900/30 text-emerald-400' :
                                module.level === 'Intermediate' ? 'bg-amber-900/30 text-amber-400' :
                                'bg-red-900/30 text-rose-400'
                            }`}>
                                {module.level}
                            </span>
                        </div>
                        <h3 className="text-sm font-medium text-slate-200">{module.title}</h3>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{module.description}</p>
                        </div>
                    ))}
                    </div>
                </div>
            </>
          ) : (
            <div className="h-full flex flex-col">
                <div className="relative mb-4">
                    <input 
                        type="text" 
                        placeholder="Search conversations..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 text-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-rose-500"
                    />
                    <IconSearch className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                </div>
                
                {filteredSessions.length === 0 ? (
                    <div className="text-center mt-10 text-slate-500">
                        <IconHistory className="w-10 h-10 mx-auto mb-3 opacity-30" />
                        <p className="text-sm">No history found</p>
                    </div>
                ) : (
                    <div className="space-y-2">
                        {filteredSessions.map(session => (
                            <div 
                                key={session.id} 
                                className={`group relative p-3 rounded-lg border cursor-pointer transition-all ${
                                    currentSessionId === session.id 
                                    ? 'bg-slate-800 border-rose-500/50 shadow-sm' 
                                    : 'bg-slate-800/30 border-transparent hover:bg-slate-800 hover:border-slate-700'
                                }`}
                                onClick={() => {
                                    onSelectSession(session.id);
                                    if (window.innerWidth < 768) onClose();
                                }}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className={`text-sm font-medium line-clamp-1 ${currentSessionId === session.id ? 'text-rose-400' : 'text-slate-300'}`}>
                                        {session.title || 'Untitled Conversation'}
                                    </h4>
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDeleteSession(session.id);
                                        }}
                                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-700 rounded text-slate-500 hover:text-red-400 transition-all"
                                    >
                                        <IconTrash className="w-3 h-3" />
                                    </button>
                                </div>
                                <p className="text-xs text-slate-500 mb-2">
                                    {new Date(session.timestamp).toLocaleDateString()} • {new Date(session.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </p>
                                <div className="text-[10px] text-slate-400 line-clamp-2">
                                    {session.messages.find(m => m.role === 'model')?.content.substring(0, 100).replace(/[#*`]/g, '') || "No messages yet."}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
          )}

        </div>

        <div className="p-4 border-t border-slate-800 bg-slate-900">
           {/* Subscription Status Banner */}
           <div className={`mb-3 p-3 rounded-lg border ${subscription.isSubscribed ? 'bg-rose-900/30 border-rose-700/50' : 'bg-amber-900/20 border-amber-700/50'}`}>
                {subscription.isSubscribed ? (
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 rounded-full bg-rose-400 animate-pulse"></div>
                        <span className="text-xs font-semibold text-rose-200">Premium Active</span>
                    </div>
                ) : (
                    <div>
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-bold text-amber-500">Free Trial</span>
                            <span className="text-[10px] text-amber-400/80">{subscription.daysLeft} days left</span>
                        </div>
                        <div className="w-full bg-slate-700 rounded-full h-1.5 overflow-hidden">
                            <div 
                                className="bg-amber-500 h-1.5 rounded-full" 
                                style={{ width: `${(subscription.daysLeft / 30) * 100}%` }}
                            ></div>
                        </div>
                    </div>
                )}
           </div>

           <div className="bg-slate-800 rounded-lg p-3 border border-slate-700">
               <p className="text-xs text-slate-400 text-center">
                   {userLevel === 'Beginner' ? '🌱 Simplifying concepts via analogous reasoning.' : '🚀 Providing technical analysis & implementation details.'}
               </p>
           </div>
        </div>
      </div>
    </>
  );
};