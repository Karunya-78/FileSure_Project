import React from 'react';
import { escapeRegExp, getQueryTokens } from '../utils/normalization';

interface HighlightTextProps {
  text: string;
  query: string;
  className?: string;
}

/**
 * Safely highlights matched query tokens using electric blue / cyan accents
 * without using dangerouslySetInnerHTML.
 */
export const HighlightText: React.FC<HighlightTextProps> = ({
  text,
  query,
  className = '',
}) => {
  const trimmed = query.trim();
  if (!trimmed || !text) {
    return <span className={className}>{text}</span>;
  }

  const tokens = getQueryTokens(trimmed).filter((t) => t.length >= 2);
  if (tokens.length === 0) {
    return <span className={className}>{text}</span>;
  }

  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(pattern);

  if (parts.length === 1) {
    return <span className={className}>{text}</span>;
  }

  const tokenSet = new Set(tokens.map((t) => t.toLowerCase()));

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (tokenSet.has(part.toLowerCase())) {
          return (
            <mark
              key={index}
              className="rounded-[3px] bg-[#00D9FF]/20 px-0.5 text-[#7CEBFF] font-semibold"
            >
              {part}
            </mark>
          );
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </span>
  );
};
