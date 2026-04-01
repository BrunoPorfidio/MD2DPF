import React, { useRef } from 'react';
import { Upload } from 'lucide-react';

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
}

const Editor: React.FC<EditorProps> = ({ value, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result;
        if (typeof content === 'string') {
          onChange(content);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="bg-gray-800 text-gray-300 px-4 py-2 text-sm font-mono border-b border-gray-700 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-4">
          <span className="font-bold text-white">MARKDOWN INPUT</span>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 bg-gray-700 hover:bg-gray-600 px-2 py-1 rounded text-xs transition-colors"
            title="Upload .md file"
          >
            <Upload size={14} />
            <span>Load File</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".md,.markdown,.txt"
            className="hidden"
          />
        </div>
        <span className="text-xs opacity-50 hidden sm:inline">Supports GFM + Mermaid</span>
      </div>
      <textarea
        className="flex-1 w-full h-full bg-[#1e1e1e] text-gray-300 p-4 font-mono text-sm resize-none focus:outline-none leading-relaxed"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        placeholder="# Start typing or load a file..."
      />
    </div>
  );
};

export default Editor;
