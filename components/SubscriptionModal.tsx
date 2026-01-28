import React from 'react';

interface SubscriptionModalProps {
  isOpen: boolean;
  onSubscribe: () => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onSubscribe }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center border border-rose-100 relative overflow-hidden">
        
        {/* Decorative background element */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-rose-500 via-red-500 to-orange-400"></div>
        
        <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
          <svg className="w-8 h-8 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        
        <h2 className="text-2xl font-bold text-slate-900 mb-2 tracking-tight">Free Trial Expired</h2>
        <p className="text-slate-600 mb-6 leading-relaxed">
          Your 30-day access to Domino AI has concluded. Unlock unlimited access to continue mastering Artificial Intelligence.
        </p>
        
        <div className="bg-slate-50 rounded-xl p-5 mb-8 border border-slate-100 shadow-inner">
          <div className="flex items-end justify-center">
            <span className="text-4xl font-extrabold text-slate-900">$9.99</span>
            <span className="text-slate-500 mb-1 ml-1 font-medium">/ month</span>
          </div>
          <div className="mt-3 flex items-center justify-center space-x-2 text-xs text-slate-500">
             <span className="flex items-center"><span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></span>Unlimited Chats</span>
             <span className="flex items-center"><span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></span>Advanced Models</span>
          </div>
        </div>

        <button 
          onClick={onSubscribe}
          className="w-full py-3.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-rose-500/30 transform hover:-translate-y-0.5"
        >
          Subscribe Now
        </button>
        
        <p className="text-[10px] text-slate-400 mt-4">
          Secure payment processing. Cancel anytime.
        </p>
      </div>
    </div>
  );
};