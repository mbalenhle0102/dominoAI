import React, { useState } from 'react';
import { Message, QuizData } from '../types';
import { IconBot, IconUser } from './Icons';

interface MessageBubbleProps {
  message: Message;
  onQuizAnswer?: (answer: string) => void;
}

const CodeBlock: React.FC<{ code: string; language: string }> = ({ code, language }) => (
  <div className="my-4 rounded-lg overflow-hidden bg-slate-900 shadow-md border border-slate-700">
    <div className="bg-slate-800 px-4 py-2 text-xs text-slate-400 font-mono flex justify-between items-center">
      <span>{language || 'code'}</span>
      <span className="text-slate-500">Copy</span>
    </div>
    <pre className="p-4 overflow-x-auto">
      <code className="font-mono text-sm text-green-400 whitespace-pre">{code}</code>
    </pre>
  </div>
);

const VisualPlaceholder = ({ label }: { label: string }) => (
  <div className="my-4 p-4 bg-rose-50 border border-rose-100 rounded-xl">
    <div className="flex flex-col items-center justify-center space-y-3 py-4">
      <div className="relative w-full max-w-xs h-32 bg-white rounded-lg border border-rose-100 shadow-inner flex items-center justify-center overflow-hidden">
        {/* Abstract animated visualization */}
        <div className="absolute inset-0 flex items-center justify-center opacity-20">
             <div className="w-16 h-16 bg-rose-500 rounded-full animate-ping"></div>
        </div>
        <div className="flex space-x-4 z-10">
            <div className="w-8 h-8 bg-rose-400 rounded-full animate-bounce delay-75"></div>
            <div className="w-8 h-8 bg-rose-500 rounded-full animate-bounce delay-150"></div>
            <div className="w-8 h-8 bg-rose-600 rounded-full animate-bounce delay-300"></div>
        </div>
      </div>
      <p className="text-xs font-semibold text-rose-700 uppercase tracking-wide">Interactive Visual: {label}</p>
    </div>
  </div>
);

const QuizCard = ({ data, onAnswer }: { data: QuizData; onAnswer?: (ans: string) => void }) => {
  const [selected, setSelected] = useState<number | null>(null);

  const handleSelect = (idx: number) => {
    if (selected !== null) return; // Prevent multiple clicks
    setSelected(idx);
    if (onAnswer) {
        onAnswer(data.options[idx]);
    }
  };

  return (
    <div className="mt-4 bg-white/10 rounded-xl p-4 border border-rose-200/20 shadow-sm backdrop-blur-sm">
      <div className="flex items-center space-x-2 mb-3">
        <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-0.5 rounded-full">ASSESSMENT MODE</span>
      </div>
      <h4 className="font-semibold text-md mb-4">{data.question}</h4>
      <div className="space-y-2">
        {data.options.map((opt, idx) => (
          <button
            key={idx}
            onClick={() => handleSelect(idx)}
            disabled={selected !== null}
            className={`w-full text-left p-3 rounded-lg text-sm transition-all duration-200 border ${
              selected === idx 
                ? idx === data.correctIndex 
                    ? 'bg-green-100 border-green-500 text-green-800' 
                    : 'bg-red-100 border-red-500 text-red-800'
                : selected !== null && idx === data.correctIndex
                    ? 'bg-green-50 border-green-300 text-green-700' // Show correct answer if wrong one picked
                    : 'bg-white/50 border-slate-200 hover:bg-white hover:border-rose-300'
            }`}
          >
            <span className="font-bold mr-2">{String.fromCharCode(65 + idx)}:</span> {opt}
          </button>
        ))}
      </div>
      {selected !== null && (
        <div className="mt-3 text-sm p-3 bg-slate-50 rounded-lg border border-slate-200 animate-in fade-in slide-in-from-top-1">
          <p className="font-semibold mb-1 text-slate-700">{selected === data.correctIndex ? 'Correct Response.' : 'Incorrect Response.'}</p>
          <p className="text-slate-600">{data.explanation}</p>
        </div>
      )}
    </div>
  );
};

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onAnswer }) => {
  const isBot = message.role === 'model';
  
  // Extract special content
  let content = message.content;
  let quizData: QuizData | null = null;
  const quizMatch = content.match(/\|\|\|QUIZ_START\|\|\|([\s\S]*?)\|\|\|QUIZ_END\|\|\|/);
  
  if (quizMatch && quizMatch[1]) {
      try {
          quizData = JSON.parse(quizMatch[1]);
          content = content.replace(quizMatch[0], ''); // Remove raw JSON from display text
      } catch (e) {
          console.error("Failed to parse quiz", e);
      }
  }

  const renderContent = (text: string) => {
    // Split by code blocks
    const parts = text.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, i) => {
      // Code Block
      if (part.startsWith('```') && part.endsWith('```')) {
        const inner = part.slice(3, -3);
        const newLineIdx = inner.indexOf('\n');
        const lang = newLineIdx > -1 ? inner.slice(0, newLineIdx).trim() : '';
        const code = newLineIdx > -1 ? inner.slice(newLineIdx + 1) : inner;
        return <CodeBlock key={i} code={code} language={lang} />;
      }
      
      // Visual Trigger Placeholder
      if (part.includes('[VISUAL_DIAGRAM]')) {
          return (
            <React.Fragment key={i}>
                <span dangerouslySetInnerHTML={{ __html: formatText(part.replace('[VISUAL_DIAGRAM]', '')) }} />
                <VisualPlaceholder label="Concept Architecture" />
            </React.Fragment>
          )
      }

      // Regular Markdown-ish text
      return <div key={i} dangerouslySetInnerHTML={{ __html: formatText(part) }} />;
    });
  };

  const formatText = (text: string) => {
    let formatted = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
      .replace(/### (.*?)\n/g, '<h3 class="text-lg font-bold text-rose-700 mt-4 mb-2">$1</h3>') // Headings
      .replace(/\n- (.*?)/g, '<li class="ml-4 list-disc marker:text-rose-400 pl-1 mb-1">$1</li>') // Lists
      .replace(/\n/g, '<br />'); // Line breaks

    // Handle "Further Learning" box
    if (formatted.includes('Recommended Study Module:')) {
        formatted = formatted.replace(
            /Recommended Study Module: (.*?)<br \/>/g,
            '<div class="mt-4 p-3 bg-rose-50 border-l-4 border-rose-500 rounded-r text-sm"><span class="font-bold text-rose-900 block mb-1">🎓 Recommended Module</span><span class="text-rose-800">$1</span></div>'
        );
    }
    return formatted;
  };

  return (
    <div className={`flex w-full mb-6 ${isBot ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] ${isBot ? 'flex-row' : 'flex-row-reverse'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center shadow-sm ${isBot ? 'bg-rose-600 text-white mr-3' : 'bg-slate-200 text-slate-600 ml-3'}`}>
          {isBot ? <IconBot /> : <IconUser />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col`}>
            <div className={`
            flex flex-col p-4 rounded-2xl text-sm shadow-sm
            ${isBot 
                ? 'bg-white border border-slate-100 text-slate-700 rounded-tl-none' 
                : 'bg-rose-600 text-white rounded-tr-none'
            }
            `}>
                <div className={`${isBot ? 'text-slate-800' : 'text-white'}`}>
                    {renderContent(content)}
                    {quizData && <QuizCard data={quizData} onAnswer={onAnswer} />}
                </div>
            </div>

            {/* Feedback & Timestamp */}
            <div className={`flex items-center mt-1 space-x-2 ${isBot ? 'justify-start ml-1' : 'justify-end mr-1'}`}>
                <span className="text-[10px] text-slate-400">
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                {isBot && !message.isError && (
                    <div className="flex space-x-1 opacity-0 hover:opacity-100 transition-opacity">
                        <button className="p-1 text-slate-300 hover:text-green-500" title="Helpful">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                            </svg>
                        </button>
                        <button className="p-1 text-slate-300 hover:text-red-500" title="Not Helpful">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.92m-7.5 10v5a2 2 0 002 2h.096c.5 0 .905-.405.905-.904 0-.715.211-1.413.608-2.008L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5" />
                            </svg>
                        </button>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};