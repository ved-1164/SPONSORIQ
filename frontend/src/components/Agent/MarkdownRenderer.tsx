import React, { useMemo } from 'react';
import { marked } from 'marked';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  className = ''
}) => {
  const parsedHtml = useMemo(() => {
    if (!content) return '';

    try {
      // Configure marked with GitHub Flavored Markdown and line breaks
      marked.setOptions({
        gfm: true,
        breaks: true,
      });

      let rawHtml = marked.parse(content) as string;

      // Wrap any <table> element in a horizontally scrollable container with custom border
      rawHtml = rawHtml.replace(
        /<table(\s|>)/gi,
        '<div class="overflow-x-auto my-2.5 rounded-xl border border-slate-200 bg-white shadow-sm"><table$1'
      );
      rawHtml = rawHtml.replace(/<\/table>/gi, '</table></div>');

      return rawHtml;
    } catch (err) {
      console.error('Failed to parse markdown:', err);
      return content;
    }
  }, [content]);

  return (
    <div
      className={`chat-markdown ${className}`}
      dangerouslySetInnerHTML={{ __html: parsedHtml }}
    />
  );
};
