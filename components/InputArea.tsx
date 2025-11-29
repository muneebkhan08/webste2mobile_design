/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useCallback, useState, useRef, useEffect } from 'react';
import { PaperClipIcon, SparklesIcon, XMarkIcon, GlobeAltIcon, PencilSquareIcon, PhotoIcon } from '@heroicons/react/24/outline';

interface InputAreaProps {
  onGenerate: (websiteUrl: string, instructions: string, file?: File) => void;
  isGenerating: boolean;
  disabled?: boolean;
}

const SuggestionChip = ({ text, onClick }: { text: string, onClick: () => void }) => (
    <button 
        onClick={onClick}
        className="px-3 py-1.5 text-xs text-zinc-400 bg-zinc-800/50 hover:bg-zinc-700 hover:text-zinc-200 border border-zinc-700 rounded-full transition-colors text-left flex items-center gap-1.5"
    >
        <GlobeAltIcon className="w-3 h-3 opacity-70" />
        {text}
    </button>
);

export const InputArea: React.FC<InputAreaProps> = ({ onGenerate, isGenerating, disabled = false }) => {
  const [url, setUrl] = useState("");
  const [instructions, setInstructions] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [instructions]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        setAttachedFile(e.target.files[0]);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || isGenerating) return;
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        setAttachedFile(e.dataTransfer.files[0]);
    }
  }, [disabled, isGenerating]);

  const handlePaste = (e: React.ClipboardEvent) => {
    // Handle text paste normally
    // Handle image paste
    const items = e.clipboardData.items;
    let foundImage = false;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
            setAttachedFile(blob);
            foundImage = true;
        }
      }
    }
    // Only prevent default if we handled an image, otherwise let text paste happen
    if (foundImage) {
        e.preventDefault();
    }
  };

  const handleSubmit = () => {
      if ((!url.trim() && !instructions.trim() && !attachedFile)) return;
      onGenerate(url, instructions, attachedFile || undefined);
      setUrl("");
      setInstructions("");
      setAttachedFile(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSubmit();
      }
  };

  const handleSuggestion = (suggestionUrl: string) => {
      setUrl(suggestionUrl);
      textareaRef.current?.focus();
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 relative z-20">
      
      <div 
        className={`
            relative flex flex-col
            bg-zinc-900/80 backdrop-blur-xl
            rounded-2xl border transition-all duration-300
            ${isDragging ? 'border-blue-500 shadow-[0_0_30px_rgba(59,130,246,0.2)]' : 'border-zinc-700 shadow-2xl'}
            ${isGenerating ? 'opacity-50 pointer-events-none' : ''}
        `}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
      >
        
        {/* INPUT 1: Website URL */}
        <div className="p-3 border-b border-zinc-700/50 flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">
                <GlobeAltIcon className="w-5 h-5 text-blue-400" />
             </div>
             <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => { if(e.key === 'Enter') textareaRef.current?.focus(); }}
                placeholder="https://www.your-website.com"
                className="w-full bg-transparent text-white placeholder-zinc-500 text-base focus:outline-none"
                disabled={isGenerating}
             />
        </div>

        {/* INPUT 2: Instructions + Files */}
        <div className="p-3">
             <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 mt-1">
                    <PencilSquareIcon className="w-5 h-5 text-purple-400" />
                </div>
                <div className="flex-1">
                    <textarea
                        ref={textareaRef}
                        value={instructions}
                        onChange={(e) => setInstructions(e.target.value)}
                        onKeyDown={handleKeyDown}
                        onPaste={handlePaste}
                        placeholder="Add design flow, instructions, or paste image (Ctrl+V)..."
                        className="w-full bg-transparent text-white placeholder-zinc-500 text-base focus:outline-none resize-none min-h-[60px]"
                        rows={1}
                        disabled={isGenerating}
                    />
                    
                    {/* Attached File Preview */}
                    {attachedFile && (
                        <div className="mt-2 inline-flex items-center gap-2 p-1.5 pr-3 bg-zinc-800 rounded-md border border-zinc-700 group max-w-full">
                            <div className="w-8 h-8 bg-black/40 rounded flex items-center justify-center shrink-0 overflow-hidden">
                                {attachedFile.type.includes('image') ? (
                                    <img src={URL.createObjectURL(attachedFile)} className="w-full h-full object-cover" alt="preview" />
                                ) : (
                                    <PaperClipIcon className="w-4 h-4 text-zinc-400" />
                                )}
                            </div>
                            <span className="text-xs text-zinc-300 truncate max-w-[150px]">{attachedFile.name}</span>
                            <button 
                                onClick={() => setAttachedFile(null)}
                                className="ml-1 p-0.5 hover:bg-zinc-700 rounded-full text-zinc-500 hover:text-zinc-300 transition-colors"
                            >
                                <XMarkIcon className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}
                </div>
             </div>
        </div>

        {/* Toolbar & Actions */}
        <div className="px-4 pb-3 flex items-center justify-between">
            <div className="flex items-center space-x-1 pl-11"> 
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 -ml-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors group flex items-center gap-2"
                    title="Upload Image"
                >
                    <PhotoIcon className="w-5 h-5" />
                </button>
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors group flex items-center gap-2"
                    title="Attach File"
                >
                    <PaperClipIcon className="w-5 h-5" />
                </button>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*,application/pdf"
                    className="hidden"
                />
            </div>

            <button
                onClick={handleSubmit}
                disabled={(!url.trim() && !instructions.trim() && !attachedFile) || isGenerating}
                className={`
                    flex items-center space-x-2 px-5 py-2 rounded-lg font-medium text-sm transition-all duration-200
                    ${(!url.trim() && !instructions.trim() && !attachedFile) 
                        ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white shadow-lg shadow-blue-900/20'
                    }
                `}
            >
                {isGenerating ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                    <>
                        <SparklesIcon className="w-4 h-4" />
                        <span>Generate App</span>
                    </>
                )}
            </button>
        </div>
      </div>

      {/* Drag Overlay */}
      {isDragging && (
          <div className="absolute inset-0 m-1 rounded-xl border-2 border-dashed border-blue-500 bg-zinc-900/95 backdrop-blur-sm z-30 flex flex-col items-center justify-center text-blue-400 pointer-events-none">
              <PhotoIcon className="w-10 h-10 mb-2" />
              <span className="font-medium">Drop to attach images or resources</span>
          </div>
      )}

      {/* Suggestions */}
      {!isGenerating && !url && !instructions && !attachedFile && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
            <SuggestionChip text="www.spotify.com" onClick={() => handleSuggestion("www.spotify.com")} />
            <SuggestionChip text="www.airbnb.com" onClick={() => handleSuggestion("www.airbnb.com")} />
            <SuggestionChip text="www.tesla.com" onClick={() => handleSuggestion("www.tesla.com")} />
        </div>
      )}

    </div>
  );
};
