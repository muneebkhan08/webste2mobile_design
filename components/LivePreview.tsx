/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useEffect, useState, useRef } from 'react';
import { ArrowDownTrayIcon, PlusIcon, CodeBracketIcon, XMarkIcon, ClipboardDocumentListIcon, CheckIcon } from '@heroicons/react/24/outline';
import { Creation } from './CreationHistory';

interface LivePreviewProps {
  creation: Creation | null;
  isLoading: boolean;
  isFocused: boolean;
  onReset: () => void;
}

const LoadingStep = ({ text, active, completed }: { text: string, active: boolean, completed: boolean }) => (
    <div className={`flex items-center space-x-3 transition-all duration-500 ${active || completed ? 'opacity-100 translate-x-0' : 'opacity-30 translate-x-4'}`}>
        <div className={`w-4 h-4 flex items-center justify-center ${completed ? 'text-green-400' : active ? 'text-blue-400' : 'text-zinc-700'}`}>
            {completed ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            ) : active ? (
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse"></div>
            ) : (
                <div className="w-1.5 h-1.5 bg-zinc-700 rounded-full"></div>
            )}
        </div>
        <span className={`font-mono text-xs tracking-wide uppercase ${active ? 'text-zinc-200' : completed ? 'text-zinc-400 line-through' : 'text-zinc-600'}`}>{text}</span>
    </div>
);

export const LivePreview: React.FC<LivePreviewProps> = ({ creation, isLoading, isFocused, onReset }) => {
    const [loadingStep, setLoadingStep] = useState(0);
    const [copiedPrompt, setCopiedPrompt] = useState(false);

    // Handle loading animation steps
    useEffect(() => {
        if (isLoading) {
            setLoadingStep(0);
            const interval = setInterval(() => {
                setLoadingStep(prev => (prev < 4 ? prev + 1 : prev));
            }, 2000); // 2 seconds per step
            return () => clearInterval(interval);
        } else {
            setLoadingStep(0);
        }
    }, [isLoading]);

    const handleDownloadHtml = () => {
        if (!creation) return;
        const blob = new Blob([creation.html], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${creation.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleCopyPrompt = () => {
        if (!creation) return;
        // Regex to extract the prompt from the hidden script tag
        const match = creation.html.match(/<script id="design-prompt-data" type="text\/plain">([\s\S]*?)<\/script>/);
        let promptText = "";
        
        if (match && match[1]) {
            promptText = match[1].trim();
        } else {
            // Fallback: Construct a basic prompt from the name/content if regex fails
            promptText = `Create a mobile app design for ${creation.name}. Include modern UI, Tailwind CSS, and full interactive flow.`;
        }

        navigator.clipboard.writeText(promptText).then(() => {
            setCopiedPrompt(true);
            setTimeout(() => setCopiedPrompt(false), 2000);
        });
    };

  return (
    <div
      className={`
        fixed z-40 flex flex-col
        rounded-lg overflow-hidden border border-zinc-800 bg-[#0E0E10] shadow-2xl
        transition-all duration-700 cubic-bezier(0.2, 0.8, 0.2, 1)
        ${isFocused
          ? 'inset-2 md:inset-4 opacity-100 scale-100'
          : 'top-1/2 left-1/2 w-[90%] h-[60%] -translate-x-1/2 -translate-y-1/2 opacity-0 scale-95 pointer-events-none'
        }
      `}
    >
      {/* Minimal Technical Header */}
      <div className="bg-[#121214] px-4 py-3 flex items-center justify-between border-b border-zinc-800 shrink-0">
        {/* Left: Controls */}
        <div className="flex items-center space-x-3 w-32">
           <div className="flex space-x-2 group/controls">
                <button 
                  onClick={onReset}
                  className="w-3 h-3 rounded-full bg-zinc-700 group-hover/controls:bg-red-500 hover:!bg-red-600 transition-colors flex items-center justify-center focus:outline-none"
                  title="Close Preview"
                >
                  <XMarkIcon className="w-2 h-2 text-black opacity-0 group-hover/controls:opacity-100" />
                </button>
                <div className="w-3 h-3 rounded-full bg-zinc-700 group-hover/controls:bg-yellow-500 transition-colors"></div>
                <div className="w-3 h-3 rounded-full bg-zinc-700 group-hover/controls:bg-green-500 transition-colors"></div>
           </div>
        </div>
        
        {/* Center: Title */}
        <div className="flex items-center space-x-2 text-zinc-500">
            <CodeBracketIcon className="w-3 h-3" />
            <span className="text-[11px] font-mono uppercase tracking-wider">
                {isLoading ? 'Processing Feature Canvas...' : creation ? creation.name : 'Preview Mode'}
            </span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center justify-end space-x-2 w-auto">
            {!isLoading && creation && (
                <>
                    {/* Copy Prompt Button */}
                    <button 
                        onClick={handleCopyPrompt}
                        title="Download App as Copy Prompt"
                        className={`flex items-center space-x-2 px-3 py-1.5 rounded-md transition-all border ${copiedPrompt ? 'bg-green-500/10 border-green-500/50 text-green-400' : 'bg-zinc-800 border-transparent text-zinc-400 hover:text-white hover:bg-zinc-700'}`}
                    >
                        {copiedPrompt ? <CheckIcon className="w-4 h-4" /> : <ClipboardDocumentListIcon className="w-4 h-4" />}
                        <span className="text-xs font-medium hidden sm:inline">{copiedPrompt ? 'Copied!' : 'Copy Prompt'}</span>
                    </button>

                    <button 
                        onClick={handleDownloadHtml}
                        title="Download App (HTML)"
                        className="text-zinc-500 hover:text-zinc-300 transition-colors px-3 py-1.5 rounded-md hover:bg-zinc-800 flex items-center space-x-2"
                    >
                        <ArrowDownTrayIcon className="w-4 h-4" />
                        <span className="text-xs font-medium hidden sm:inline">Download HTML</span>
                    </button>

                    <button 
                        onClick={onReset}
                        title="New Upload"
                        className="flex items-center space-x-1 text-xs font-bold bg-white text-black hover:bg-zinc-200 px-3 py-1.5 rounded-md transition-colors"
                    >
                        <PlusIcon className="w-3 h-3" />
                        <span className="hidden sm:inline">New</span>
                    </button>
                </>
            )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative w-full flex-1 bg-[#09090b] flex overflow-hidden">
        {isLoading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 w-full">
             {/* Technical Loading State */}
             <div className="w-full max-w-md space-y-8">
                <div className="flex flex-col items-center">
                    <div className="w-12 h-12 mb-6 text-blue-500 animate-spin-slow">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                           <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h3 className="text-zinc-100 font-mono text-lg tracking-tight">Processing Feature Canvas</h3>
                    <p className="text-zinc-500 text-sm mt-2">Deconstructing design tokens and brand DNA...</p>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 animate-[loading_8s_ease-in-out_infinite] w-1/3"></div>
                </div>

                 {/* Terminal Steps */}
                 <div className="border border-zinc-800 bg-black/50 rounded-lg p-4 space-y-3 font-mono text-sm">
                     <LoadingStep text="Analyzing Feature Canvas & Visuals..." active={loadingStep === 0} completed={loadingStep > 0} />
                     <LoadingStep text="Defining Color, Typography, & Physics..." active={loadingStep === 1} completed={loadingStep > 1} />
                     <LoadingStep text="Generating High-Fidelity Screens..." active={loadingStep === 2} completed={loadingStep > 2} />
                     <LoadingStep text="Building Interactive Prototype..." active={loadingStep === 3} completed={loadingStep > 3} />
                     <LoadingStep text="Finalizing Professional Design Board..." active={loadingStep === 4} completed={loadingStep > 4} />
                 </div>
             </div>
          </div>
        ) : creation?.html ? (
          <>
            {/* App Preview Panel */}
            <div className="relative w-full h-full bg-zinc-900/50 flex items-center justify-center">
                 <iframe
                    title="Mobile App Preview"
                    srcDoc={creation.html}
                    className="w-full h-full border-none"
                    sandbox="allow-scripts allow-forms allow-popups allow-modals allow-same-origin"
                />
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};