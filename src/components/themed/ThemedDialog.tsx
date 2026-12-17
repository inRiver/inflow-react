import { forwardRef } from 'react';
import {
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions,
  IconButton
} from '@mui/material';
import type { DialogProps } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { mergeSlotProps } from '@mui/material/utils';

export interface ThemedDialogProps extends Omit<DialogProps, 'title'> {
  /** The title of the dialog */
  title?: React.ReactNode;
  /** Actions to render at the bottom of the dialog */
  actions?: React.ReactNode;
  /** Callback fired when the component requests to be closed */
  onClose?: (event: object, reason: "backdropClick" | "escapeKeyDown" | "closeButtonClick") => void;
  /** Hide the default close button in the header */
  hideCloseButton?: boolean;
}

/**
 * ThemedDialog
 * 
 * A pre-rendered, themed dialog component that follows the Inflow design system.
 * Built-in slots for title, actions, and content, styling them with Inflow tokens.
 *
 * @example
 * ```tsx
 * import { Button } from '@mui/material';
 * import { ThemedDialog } from '@/components/themed';
 *
 * <ThemedDialog
 *   open={isOpen}
 *   onClose={handleClose}
 *   title="Edit Profile"
 *   actions={<Button onClick={handleClose}>Save</Button>}
 * >
 *   Dialog content goes here
 * </ThemedDialog>
 * ```
 */
export const ThemedDialog = forwardRef<HTMLDivElement, ThemedDialogProps>(
  ({ title, actions, children, onClose, hideCloseButton = false, sx, slotProps, ...props }, ref) => {
    return (
      <Dialog
        ref={ref}
        onClose={onClose}
        sx={[...(Array.isArray(sx) ? sx : [sx])]}
        {...props}
        slotProps={{
          ...slotProps,
          paper: mergeSlotProps(slotProps?.paper, {
            sx: (theme: Theme) => ({
              borderRadius: `${Number(theme.shape.borderRadius) * 5.6}px`,
            }),
          }),
        }}>
        {title && (
          <DialogTitle
            sx={(theme: Theme) => ({
              backgroundColor: 'inflow.surfaceHighest',
              padding: theme.spacing(1.5, 3),
              fontSize: '1.5rem',
              fontWeight: 400,
              lineHeight: 1.334,
              letterSpacing: 0,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            })}
          >
            {title}
            {!hideCloseButton && onClose && (
              <IconButton
                aria-label="close"
                onClick={(e) => onClose(e, 'closeButtonClick')}
                sx={{
                  color: 'text.secondary',
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M19 6.41L17.59 5L12 10.59L6.41 5L5 6.41L10.59 12L5 17.59L6.41 19L12 13.41L17.59 19L19 17.59L13.41 12L19 6.41Z" fill="currentColor"/>
                </svg>
              </IconButton>
            )}
          </DialogTitle>
        )}

        <DialogContent sx={(theme: Theme) => ({ padding: theme.spacing(3), paddingTop: `${theme.spacing(3)} !important` })}>
          {children}
        </DialogContent>

        {actions && (
          <DialogActions sx={(theme: Theme) => ({ padding: theme.spacing(1, 3, 3) })}>
            {actions}
          </DialogActions>
        )}
      </Dialog>
    );
  }
);

ThemedDialog.displayName = 'ThemedDialog';
