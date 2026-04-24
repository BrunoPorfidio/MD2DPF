import React, { useState, useRef, useEffect } from 'react';
import Editor from './components/Editor';
import Preview from './components/Preview';
import { Split, GripVertical } from 'lucide-react';
import { useDebounce } from './hooks/useDebounce';

const App: React.FC = () => {
  const [markdown, setMarkdown] = useState<string>(`# Welcome to Markdown PDF Converter

This is a **live preview** editor. You can write Markdown on the left and see the result on the right.

## Features

- **Real-time conversion**
- **GitHub Flavored Markdown** (tables, task lists, etc.)
- **Mermaid Diagrams** support
- **PDF Export** with high fidelity

## Code Example

\`\`\`javascript
const greet = (name) => {
  console.log(\`Hello, \${name}!\`);
};
greet('World');
\`\`\`

## Mermaid Diagram Example

\`\`\`mermaid
graph TD;
    A[Start] --> B{Is it working?};
    B -- Yes --> C[Great!];
    B -- No --> D[Debug];
    D --> B;
\`\`\`

## Table Example

| Feature | Status |
| :--- | :--- |
| Markdown | ✅ |
| Mermaid | ✅ |
| PDF Export | ✅ |

Enjoy!
`);

  const debouncedMarkdown = useDebounce(markdown, 300);

  // Resize logic state
  const [leftWidth, setLeftWidth] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (e: PointerEvent) => {
      if (!containerRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      const newLeftWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
      // Clamp between 20% and 80% to avoid collapsing a pane entirely
      setLeftWidth(Math.min(Math.max(newLeftWidth, 20), 80));
    };

    const handlePointerUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerup', handlePointerUp);
    
    // Disable text selection globally while dragging
    document.body.style.userSelect = 'none';

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerup', handlePointerUp);
      document.body.style.userSelect = '';
    };
  }, [isDragging]);

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white overflow-hidden font-sans">
      {/* App Header */}
      <header className="h-14 bg-gray-800 border-b border-gray-700 flex items-center px-4 justify-between shrink-0 print:hidden z-20">
        <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <Split className="text-blue-500" />
          <span>MD2PDF</span>
        </div>
        <div className="text-xs text-gray-400">v1.0.0</div>
      </header>

      {/* Main Content (Split View) */}
      <main 
        ref={containerRef}
        className="flex-1 flex flex-col md:flex-row overflow-hidden relative"
        style={{ '--left-width': `${leftWidth}%` } as React.CSSProperties}
      >
        {/* Top/Left Pane: Editor */}
        <div className="w-full h-1/2 md:w-[var(--left-width)] md:h-full border-b md:border-b-0 flex flex-col print:hidden shrink-0">
          <Editor value={markdown} onChange={setMarkdown} />
        </div>

        {/* Resizer Divider (Desktop only) */}
        <div 
          className={`hidden md:flex w-1.5 cursor-col-resize bg-gray-900 border-x border-gray-800 hover:bg-blue-600 active:bg-blue-500 items-center justify-center shrink-0 z-10 transition-colors group ${isDragging ? '!bg-blue-500' : ''}`}
          onPointerDown={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
        >
          <GripVertical className="text-gray-400 group-hover:text-white w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

        {/* Bottom/Right Pane: Preview */}
        <div className="w-full h-1/2 md:w-0 md:flex-1 md:h-full flex flex-col bg-white text-black min-w-[20%]">
          <Preview markdown={debouncedMarkdown} />
        </div>
      </main>
    </div>
  );
};

export default App;