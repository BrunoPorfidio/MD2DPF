import React, { useState } from 'react';
import Editor from './components/Editor';
import Preview from './components/Preview';
import { Split } from 'lucide-react';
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

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white overflow-hidden font-sans">
      {/* App Header */}
      <header className="h-14 bg-gray-800 border-b border-gray-700 flex items-center px-4 justify-between shrink-0 print:hidden">
        <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <Split className="text-blue-500" />
          <span>MD2PDF</span>
        </div>
        <div className="text-xs text-gray-400">v1.0.0</div>
      </header>

      {/* Main Content (Split View) */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Top/Left Pane: Editor */}
        <div className="w-full h-1/2 md:w-1/2 md:h-full border-b md:border-b-0 md:border-r border-gray-700 flex flex-col print:hidden">
          <Editor value={markdown} onChange={setMarkdown} />
        </div>

        {/* Bottom/Right Pane: Preview */}
        <div className="w-full h-1/2 md:w-1/2 md:h-full flex flex-col bg-white text-black">
          <Preview markdown={debouncedMarkdown} />
        </div>
      </main>
    </div>
  );
};

export default App;