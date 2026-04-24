import React, { useRef, memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import { Download, FileText } from 'lucide-react';
import Mermaid from './Mermaid';

interface PreviewProps {
  markdown: string;
}

const Preview: React.FC<PreviewProps> = memo(({ markdown }) => {
  const previewRef = useRef<HTMLDivElement>(null);

  const handleExportPDF = () => {
    // Use native browser print for "digitalized" (selectable text) PDF
    window.print();
  };

  return (
    <div className="h-full flex flex-col relative bg-white">
      {/* Header / Toolbar */}
      <div className="bg-gray-100 border-b border-gray-200 px-4 py-2 flex justify-between items-center shadow-sm z-10 print:hidden">
        <div className="flex items-center gap-2 text-gray-600 text-sm font-medium">
          <FileText size={16} />
          <span>PREVIEW</span>
        </div>
        <button
          onClick={handleExportPDF}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded text-sm font-medium transition-colors shadow-sm"
        >
          <Download size={16} />
          Export PDF
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto bg-gray-200 p-4 sm:p-8 md:p-12 print:bg-white print:p-0 print:overflow-visible">
        <div 
          id="printable-content"
          ref={previewRef} 
          className="mx-auto max-w-[850px] bg-white p-8 sm:p-16 sm:px-20 shadow-xl rounded-sm print:shadow-none print:max-w-none print:p-0 print:m-0 print:rounded-none markdown-body prose prose-slate max-w-none prose-pre:bg-[#1e1e1e] prose-pre:text-[#d4d4d4] prose-headings:font-bold prose-headings:tracking-tight prose-h1:text-4xl prose-h1:border-b prose-h1:pb-4 prose-h1:mb-8 prose-h2:text-2xl prose-h2:border-b prose-h2:pb-2 prose-h2:mt-10 prose-h3:text-xl prose-a:text-blue-600 hover:prose-a:underline print:prose-a:text-[#111827]"
        >
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              pre: ({ children, ...props }: any) => {
                // Check if the child is a code element
                if (React.isValidElement(children)) {
                  const childProps = children.props as any;
                  const className = childProps.className || '';
                  const match = /language-(\w+)/.exec(className);
                  
                  // Handle Mermaid diagrams (don't wrap in pre)
                  if (match && match[1] === 'mermaid') {
                    return <>{children}</>;
                  }

                  // Handle standard code blocks
                  // Clone the child to pass a flag indicating it's inside a pre (block context)
                  // We don't wrap in pre here because SyntaxHighlighter provides its own pre
                  return (
                    <div className="my-4">
                      {React.cloneElement(children as React.ReactElement, { isBlock: true } as any)}
                    </div>
                  );
                }

                // Fallback for non-code pre content
                return <pre {...props}>{children}</pre>;
              },
              code: ({ node, className, children, isBlock, ...props }: any) => {
                const match = /language-(\w+)/.exec(className || '');
                const language = match ? match[1] : '';

                // Handle Mermaid diagrams
                if (language === 'mermaid') {
                  return <Mermaid chart={String(children).replace(/\n$/, '')} />;
                }

                // If it's a block (inside pre), use syntax highlighter
                if (isBlock) {
                  const content = String(children).replace(/\n$/, '');
                  return (
                    <SyntaxHighlighter
                      style={vscDarkPlus as any}
                      language={language || 'text'}
                      PreTag="div"
                      className="rounded-lg !my-4 !bg-[#1e1e1e] print:!overflow-x-hidden"
                      showLineNumbers={true}
                      wrapLongLines={true}
                      lineNumberStyle={{ userSelect: 'none', WebkitUserSelect: 'none', MozUserSelect: 'none', msUserSelect: 'none', opacity: 0.5 }}
                      {...props}
                    >
                      {content}
                    </SyntaxHighlighter>
                  );
                }

                // Inline code styling
                return (
                  <code 
                    className={`${className || ''} !bg-[#e5e7eb] !text-[#111827] px-1.5 py-0.5 rounded-md font-mono text-sm border border-[#d1d5db] leading-none whitespace-normal break-all`} 
                    {...props}
                  >
                    {children}
                  </code>
                );
              }
            }}
          >
            {markdown}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
});

export default Preview;
