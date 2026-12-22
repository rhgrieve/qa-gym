import { marked } from 'marked';
import { useMemo } from 'react';

/** Renders markdown that ships with the site (lesson text, briefs, specs). Never learner input. */
export function Markdown({ text, className = 'md' }: { text: string; className?: string }) {
  const html = useMemo(() => marked.parse(text, { async: false }), [text]);
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
