import React, { useMemo, useState } from 'react';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-tsx';
import 'prismjs/themes/prism-tomorrow.css';
import copy from 'clipboard-copy';

Prism.manual = true;

function resolvePrismGrammar(language: string, plain: boolean): { grammar: Prism.Grammar; normalizedLanguage: string } | null {
  const normalizedLanguage = language.toLowerCase();
  if (plain || !normalizedLanguage || !Object.hasOwn(Prism.languages, normalizedLanguage)) {
    return null;
  }

  const candidate = Prism.languages[normalizedLanguage];
  return candidate && typeof candidate === 'object' && Object.keys(candidate).length > 0
    ? { grammar: candidate, normalizedLanguage }
    : null;
}

interface CodeBlockProps {
  code: string;
  language?: string;
  plain?: boolean;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ code, language = 'tsx', plain = false }) => {
  const [copied, setCopied] = useState(false);
  const resolved = useMemo(() => resolvePrismGrammar(language, plain), [language, plain]);
  const prismLanguage = resolved?.normalizedLanguage ?? language.toLowerCase();

  const highlightedHtml = useMemo(() => {
    return resolved && code ? Prism.highlight(code, resolved.grammar, resolved.normalizedLanguage) : null;
  }, [code, resolved]);

  const handleCopy = async () => {
    try {
      await copy(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text', err);
    }
  };

  return (
    <Box
      className="code-block"
      sx={{
        position: 'relative',
        borderRadius: "5px",
        overflow: 'hidden',
        bgcolor: '#16243d',
        boxShadow: "0px 2px 8px rgba(0,0,0,0.15)",
        my: 2,
        maxWidth: '100%',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: 2.5,
          py: 1.25,
          bgcolor: 'rgba(255,255,255,0.04)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Typography sx={{ 
          fontFamily: "Roboto Mono, monospace",
          fontSize: 12,
          letterSpacing: "1.5px",
          fontWeight: 500,
          color: "rgba(255,255,255,0.55)"
        }}>
          {language.toUpperCase()}
        </Typography>
        <Tooltip title={copied ? 'Copied!' : 'Copy code'} placement="left">
          <IconButton 
            size="small" 
            onClick={handleCopy} 
            sx={{ 
              color: copied ? 'success.main' : 'rgba(255,255,255,0.7)',
              "&:hover": { color: "#fff", bgcolor: "rgba(255,255,255,0.08)" }
            }}
          >
            {copied ? <CheckIcon fontSize="small" /> : <ContentCopyIcon fontSize="small" />}
          </IconButton>
        </Tooltip>
      </Box>
      <Box 
        component="pre" 
        tabIndex={plain ? undefined : 0}
        className={plain ? undefined : `language-${prismLanguage}`}
        sx={{ 
          m: 0,
          px: 3,
          py: 2.5,
          fontFamily: "Roboto Mono, ui-monospace, SFMono-Regular, Consolas, monospace",
          fontSize: 14,
          lineHeight: 1.7,
          color: "#c9d4ea",
          whiteSpace: "pre",
          overflowX: "auto",
          backgroundColor: 'transparent',
          textAlign: 'left',
          '& code': {
            background: 'transparent',
            display: 'block',
            padding: 0,
            fontFamily: 'inherit',
            fontSize: 'inherit',
            lineHeight: 'inherit',
            letterSpacing: 'normal',
            ...(plain ? { color: '#c9d4ea' } : {}),
          },
        }}
      >
        {plain ? (
          <code key="plain">{code}</code>
        ) : highlightedHtml !== null ? (
          <code
            key="highlighted"
            className={`language-${prismLanguage}`}
            dangerouslySetInnerHTML={{ __html: highlightedHtml }}
          />
        ) : (
          <code key="text" className={`language-${prismLanguage}`}>
            {code}
          </code>
        )}
      </Box>
    </Box>
  );
};
