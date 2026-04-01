import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

interface MermaidProps {
  chart: string;
}

const Mermaid: React.FC<MermaidProps> = ({ chart }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>('');
  const [isRendering, setIsRendering] = useState(false);

  useEffect(() => {
    // Initialize mermaid with specific settings to avoid layout errors
    mermaid.initialize({
      startOnLoad: false,
      theme: 'default',
      securityLevel: 'loose',
      fontFamily: 'monospace',
      flowchart: {
        htmlLabels: false, 
        useMaxWidth: true, // Enable max width to scale down large diagrams
        curve: 'monotoneX', 
        ranker: 'longest-path', 
        nodeSpacing: 40, // Reduced from 80 to prevent huge gaps
        rankSpacing: 40, // Reduced from 80
      },
      logLevel: 'fatal',
    });

    let isMounted = true;
    
    const renderChart = async (retryCount = 0) => {
      if (!containerRef.current || !chart) return;
      
      // Skip rendering if chart is too short (likely incomplete)
      if (chart.length < 10) return;

      setIsRendering(true);
      
      // Monkey-patch console.error to suppress the specific Mermaid/Dagre error
      const originalConsoleError = console.error;
      const originalConsoleLog = console.log;
      
      // Filter out the specific layout error messages
      const errorFilter = (args: any[]) => {
        const msg = args[0];
        if (typeof msg === 'string' && (
          msg.includes('Could not find a suitable point') || 
          msg.includes('Error parsing') ||
          msg.includes('Error executing queue')
        )) {
          return true;
        }
        return false;
      };

      console.error = (...args) => {
        if (!errorFilter(args)) originalConsoleError.apply(console, args);
      };
      
      // Also suppress console.log as Mermaid sometimes logs errors there too
      console.log = (...args) => {
        if (!errorFilter(args)) originalConsoleLog.apply(console, args);
      };

      try {
        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        // Attempt to render
        const { svg } = await mermaid.render(id, chart);
        
        if (isMounted) {
          setSvg(svg);
          setIsRendering(false);
        }
      } catch (error) {
        // Restore console immediately to log real errors if needed (though we suppress the specific one)
        console.error = originalConsoleError;
        console.log = originalConsoleLog;

        const errorMessage = error instanceof Error ? error.message : String(error);
        
        if (isMounted) {
          // Retry logic for specific layout errors
          if ((errorMessage.includes('Could not find a suitable point') || errorMessage.includes('Error')) && retryCount < 2) {
             // Don't log the retry to console to keep it clean
            setTimeout(() => renderChart(retryCount + 1), 300);
            return;
          }

          // Fallback UI showing the error and the source code
          setSvg(`
            <div class="flex flex-col gap-2 p-4 border border-red-200 bg-red-50 rounded text-sm text-red-600 font-mono overflow-auto w-full">
              <div class="font-bold flex items-center gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                Render Error
              </div>
              <div class="whitespace-pre-wrap">Diagram syntax error or layout failure.</div>
              <details class="mt-2">
                <summary class="cursor-pointer text-xs text-gray-500 hover:text-gray-700">Ver código fuente</summary>
                <pre class="mt-2 text-xs text-gray-700 bg-white p-2 rounded border border-gray-200 whitespace-pre-wrap">${chart.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</pre>
              </details>
            </div>
          `);
          setIsRendering(false);
        }
      } finally {
        // Always restore console
        console.error = originalConsoleError;
        console.log = originalConsoleLog;
      }
    };

    // Debounce rendering
    const timer = setTimeout(() => {
      renderChart();
    }, 500);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [chart]);

  return (
    <div
      ref={containerRef}
      className={`mermaid my-4 flex justify-center overflow-x-auto min-h-[100px] transition-opacity duration-200 ${isRendering ? 'opacity-60' : 'opacity-100'}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};

export default Mermaid;
