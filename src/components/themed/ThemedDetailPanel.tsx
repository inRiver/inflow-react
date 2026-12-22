import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import { Box, IconButton, Typography } from '@mui/material';
import { forwardRef, type ReactNode } from 'react';

export interface ThemedDetailPanelSectionProps {
  title: ReactNode;
  headerAction?: ReactNode;
  children: ReactNode;
}

export interface ThemedDetailPanelProps {
  title: ReactNode;
  /** Shows a back arrow before the title, for a secondary view that replaces the original in place. */
  onBack?: () => void;
  onClose?: () => void;
  children?: ReactNode;
  actions?: ReactNode;
  /**
   * Compact layout for a bottom panel. The title is smaller, the actions move to the top right of the header
   * before the close X, there is no footer, and the content runs edge to edge.
   */
  compact?: boolean;
  /** Short caption next to a compact title, for example a count. */
  subtitle?: ReactNode;
  width?: number | string;
  /** Accessible label for the back button. */
  backAriaLabel?: string;
}

export const ThemedDetailPanel = forwardRef<HTMLDivElement, ThemedDetailPanelProps>(
  function ThemedDetailPanel({ title, onBack, onClose, children, actions, compact = false, subtitle, width = '100%', backAriaLabel = 'Back' }, ref) {
    return (
      <Box
        ref={ref}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width,
          height: '100%',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={(theme) => ({
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: compact ? theme.spacing(0.5, 1, 0.5, 2) : theme.spacing(2, 2, 1.5, 2),
            minHeight: compact ? theme.spacing(6) : undefined,
            borderBottom: compact ? `1px solid ${theme.palette.divider}` : undefined,
            flexShrink: 0,
          })}
        >
          <Box sx={(theme) => ({ display: 'flex', alignItems: 'center', gap: theme.spacing(1), minWidth: 0 })}>
            {onBack && (
              <IconButton
                aria-label={backAriaLabel}
                size="small"
                onClick={onBack}
                sx={{ color: 'text.secondary', borderRadius: 1 }}
              >
                <ArrowBackOutlinedIcon sx={{ fontSize: 24 }} />
              </IconButton>
            )}
            <Typography
              variant={compact ? 'subtitle2' : 'h6'}
              sx={(theme) => ({ fontWeight: 700, lineHeight: theme.spacing(compact ? 2.5 : 3.5), color: 'primary.main' })}
            >
              {title}
            </Typography>
            {compact && subtitle && (
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          {compact && actions && (
            <Box sx={(theme) => ({ display: 'flex', alignItems: 'center', gap: theme.spacing(1), ml: 'auto', pl: 2 })}>
              {actions}
            </Box>
          )}
          {onClose && (
            <IconButton
              aria-label="Close detail panel"
              size="small"
              onClick={onClose}
              sx={{ color: 'text.secondary', borderRadius: 1, ml: compact ? 1 : undefined }}
            >
              <CloseOutlinedIcon sx={{ fontSize: 24 }} />
            </IconButton>
          )}
        </Box>

        <Box
          sx={(theme) => ({
            flex: '1 1 auto',
            overflowY: 'auto',
            padding: compact ? 0 : theme.spacing(0, 2, 2),
            display: 'flex',
            flexDirection: 'column',
            gap: compact ? 0 : theme.spacing(2.5),
          })}
        >
          {children}
        </Box>

        {actions && !compact && (
          <Box
            sx={(theme) => ({
              display: 'flex',
              justifyContent: 'flex-end',
              gap: theme.spacing(1),
              padding: theme.spacing(2),
              flexShrink: 0,
            })}
          >
            {actions}
          </Box>
        )}
      </Box>
    );
  },
);

ThemedDetailPanel.displayName = 'ThemedDetailPanel';

export const ThemedDetailPanelSection = forwardRef<HTMLDivElement, ThemedDetailPanelSectionProps>(
  function ThemedDetailPanelSection({ title, headerAction, children }, ref) {
    return (
      <Box ref={ref} sx={(theme) => ({ display: 'flex', flexDirection: 'column', gap: theme.spacing(1.5) })}>
        {(title || headerAction) && (
          <Box sx={(theme) => ({ display: 'flex', alignItems: 'center', gap: theme.spacing(1) })}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'primary.main', lineHeight: '20px' }}>
              {title}
            </Typography>
            {headerAction}
          </Box>
        )}
        {children}
      </Box>
    );
  },
);

ThemedDetailPanelSection.displayName = 'ThemedDetailPanelSection';
