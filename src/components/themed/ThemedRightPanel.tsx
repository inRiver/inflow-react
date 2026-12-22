import {
  Box,
  Button,
  Fade,
  Slide,
  useTheme,
} from '@mui/material';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
} from 'react';
import DragIndicatorOutlinedIcon from '@mui/icons-material/DragIndicatorOutlined';
import { inflowTokens } from '../../theme/index.js';
import { ThemedDialog } from './ThemedDialog.js';

export type ThemedRightPanelMode = 'push' | 'overlay';
export type ThemedRightPanelWidth = 'narrow' | 'medium' | 'wide';
export type ThemedRightPanelPosition = 'right' | 'bottom';
export type ThemedRightPanelVariant = 'assistant' | 'editor' | 'modal';

export interface ThemedRightPanelRenderApi {
  requestClose: () => void;
}

const WIDTH_PX: Record<ThemedRightPanelWidth, number> = {
  narrow: 320,
  medium: 400,
  wide: 520,
};

const DEFAULT_HEIGHT = 360;
const MIN_HEIGHT = 200;
const MAX_HEIGHT_RATIO = 0.9;
const CSS_VAR = '--infl-right-panel-width';
const MIN_WIDTH = 280;
const MAX_WIDTH = 720;
const RESIZE_STEP = 10;

interface ActivePanelRegistration {
  id: symbol;
  requestReplacement: () => Promise<boolean>;
}

let activePanel: ActivePanelRegistration | null = null;

/** Resolves to `never` on a bottom panel, so a right-panel-only prop is a type error there. */
type RightOnly<P extends ThemedRightPanelPosition, T> = P extends 'bottom' ? never : T;

export interface ThemedRightPanelProps<P extends ThemedRightPanelPosition = ThemedRightPanelPosition> {
  open: boolean;
  /**
   * Which edge the panel comes from. Use 'bottom' for content that is too wide for the right panel, such as a
   * wide table. A bottom panel sits over the page with no backdrop, so the page stays visible and interactive,
   * and is dragged up or down to change its height. `mode`, `width` and `topOffset` do not apply to it and are
   * type errors on it.
   */
  position?: P;
  /**
   * Position the panel and its backdrop inside the nearest positioned ancestor instead of the viewport, and leave
   * page scroll alone. Use it to show a panel inside a mock page or an embedded surface. A contained panel does not
   * take focus when it opens, ignores the one-panel-at-a-time rule, and closes on Esc only while focus is inside it.
   */
  contained?: boolean;
  /** Right panel only. */
  mode?: RightOnly<P, ThemedRightPanelMode>;
  variant?: ThemedRightPanelVariant;
  /** Right panel only. */
  width?: RightOnly<P, ThemedRightPanelWidth>;
  onClose: () => void;
  hasUnsavedChanges?: boolean;
  resizable?: boolean;
  closeOnNavigation?: boolean;
  /** Right panel only. */
  topOffset?: RightOnly<P, number>;
  children?: ReactNode | ((api: ThemedRightPanelRenderApi) => ReactNode);
  'aria-label'?: string;
}

const ForwardedThemedRightPanel = forwardRef<HTMLDivElement, ThemedRightPanelProps>(
  function ThemedRightPanel(
    {
      open,
      position = 'right',
      contained = false,
      mode = 'push',
      variant = 'assistant',
      width,
      onClose,
      hasUnsavedChanges = false,
      resizable,
      closeOnNavigation,
      topOffset = 64,
      children,
      'aria-label': ariaLabel = 'Right panel',
    },
    ref,
  ) {
    const theme = useTheme();
    const panelId = useRef(Symbol('themed-right-panel'));
    const panelRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<{ start: number; startSize: number } | null>(null);
    const replacementResolverRef = useRef<((replace: boolean) => void) | null>(null);
    const [discardOpen, setDiscardOpen] = useState(false);
    const resolvedWidth = width ?? (variant === 'assistant' ? 'medium' : 'wide');
    const [panelWidth, setPanelWidth] = useState(WIDTH_PX[resolvedWidth]);
    const [panelHeight, setPanelHeight] = useState(DEFAULT_HEIGHT);
    const [isDragging, setIsDragging] = useState(false);
    const isBottom = position === 'bottom';
    const maxHeight = useCallback(() => {
      const available = contained ? panelRef.current?.parentElement?.clientHeight || window.innerHeight : window.innerHeight;
      return Math.round(available * MAX_HEIGHT_RATIO);
    }, [contained]);
    const clampHeight = useCallback(
      (height: number) => Math.max(MIN_HEIGHT, Math.min(maxHeight(), height)),
      [maxHeight],
    );
    const [activationGranted, setActivationGranted] = useState(false);
    const visibleOpen = open && activationGranted;

    useImperativeHandle(ref, () => panelRef.current!);

    useEffect(() => {
      setPanelWidth(WIDTH_PX[resolvedWidth]);
    }, [resolvedWidth]);

    useEffect(() => {
      if (isBottom || contained || mode !== 'push' || !visibleOpen) return undefined;

      const host = panelRef.current?.closest<HTMLElement>('[data-inflow-root]');
      if (!host) return undefined;

      host.style.setProperty(CSS_VAR, `${panelWidth}px`);
      return () => host.style.setProperty(CSS_VAR, '0px');
    }, [contained, isBottom, mode, panelWidth, visibleOpen]);

    useEffect(() => {
      if (contained || isBottom || mode !== 'overlay' || !visibleOpen) return undefined;

      const { body } = document;
      const previousOverflow = body.style.overflow;
      body.style.overflow = 'hidden';
      return () => {
        body.style.overflow = previousOverflow;
      };
    }, [contained, isBottom, mode, visibleOpen]);

    const requestClose = useCallback(() => {
      if (hasUnsavedChanges) {
        setDiscardOpen(true);
      } else {
        onClose();
      }
    }, [hasUnsavedChanges, onClose]);

    const requestReplacement = useCallback(() => {
      if (!hasUnsavedChanges) {
        setActivationGranted(false);
        onClose();
        return Promise.resolve(true);
      }

      setDiscardOpen(true);
      return new Promise<boolean>((resolve) => {
        replacementResolverRef.current = resolve;
      });
    }, [hasUnsavedChanges, onClose]);

    const keepEditing = useCallback(() => {
      setDiscardOpen(false);
      replacementResolverRef.current?.(false);
      replacementResolverRef.current = null;
    }, []);

    const discardChanges = useCallback(() => {
      setDiscardOpen(false);
      setActivationGranted(false);
      onClose();
      replacementResolverRef.current?.(true);
      replacementResolverRef.current = null;
    }, [onClose]);

    useEffect(() => {
      let cancelled = false;
      const registration: ActivePanelRegistration = {
        id: panelId.current,
        requestReplacement,
      };

      if (!open) {
        setActivationGranted(false);
        return undefined;
      }

      // A contained panel is an embedded surface, so it does not take part in the one-panel-at-a-time rule.
      if (contained) {
        setActivationGranted(true);
        return undefined;
      }

      const activate = async () => {
        const currentPanel = activePanel;
        if (currentPanel && currentPanel.id !== registration.id) {
          const canReplace = await currentPanel.requestReplacement();
          if (cancelled) return;
          if (!canReplace) {
            onClose();
            return;
          }
        }

        if (cancelled) return;
        activePanel = registration;
        setActivationGranted(true);
      };

      void activate();
      return () => {
        cancelled = true;
        if (activePanel?.id === registration.id) activePanel = null;
        replacementResolverRef.current?.(false);
        replacementResolverRef.current = null;
      };
    }, [contained, onClose, open, requestReplacement]);

    useEffect(() => {
      const shouldCloseOnNavigation = closeOnNavigation ?? variant === 'editor';
      if (!visibleOpen || !shouldCloseOnNavigation) return undefined;

      const handleNavigation = () => requestClose();
      window.addEventListener('hashchange', handleNavigation);
      window.addEventListener('popstate', handleNavigation);
      return () => {
        window.removeEventListener('hashchange', handleNavigation);
        window.removeEventListener('popstate', handleNavigation);
      };
    }, [closeOnNavigation, requestClose, variant, visibleOpen]);

    useEffect(() => {
      if (!visibleOpen || contained) return undefined;

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') requestClose();
      };

      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [contained, requestClose, visibleOpen]);

    useEffect(() => {
      if (visibleOpen && !contained) panelRef.current?.focus();
    }, [contained, visibleOpen]);

    useEffect(() => {
      const onPointerMove = (event: PointerEvent) => {
        if (!dragRef.current) return;

        if (isBottom) {
          setPanelHeight(clampHeight(dragRef.current.startSize + dragRef.current.start - event.clientY));
        } else {
          setPanelWidth(
            Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, dragRef.current.startSize + dragRef.current.start - event.clientX)),
          );
        }
      };
      const stopDragging = () => {
        dragRef.current = null;
        setIsDragging(false);
      };

      document.addEventListener('pointermove', onPointerMove);
      document.addEventListener('pointerup', stopDragging);
      document.addEventListener('pointercancel', stopDragging);
      return () => {
        document.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerup', stopDragging);
        document.removeEventListener('pointercancel', stopDragging);
      };
    }, [clampHeight, isBottom]);

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
      event.preventDefault();
      dragRef.current = isBottom
        ? { start: event.clientY, startSize: panelHeight }
        : { start: event.clientX, startSize: panelWidth };
      setIsDragging(true);
    };

    const handleResizeKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (isBottom) {
        let nextHeight: number;
        switch (event.key) {
          case 'ArrowUp':
            nextHeight = panelHeight + RESIZE_STEP;
            break;
          case 'ArrowDown':
            nextHeight = panelHeight - RESIZE_STEP;
            break;
          case 'Home':
            nextHeight = MIN_HEIGHT;
            break;
          case 'End':
            nextHeight = maxHeight();
            break;
          default:
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        setPanelHeight(clampHeight(nextHeight));
        return;
      }

      let nextWidth: number;
      switch (event.key) {
        case 'ArrowLeft':
          nextWidth = panelWidth + RESIZE_STEP;
          break;
        case 'ArrowRight':
          nextWidth = panelWidth - RESIZE_STEP;
          break;
        case 'Home':
          nextWidth = MIN_WIDTH;
          break;
        case 'End':
          nextWidth = MAX_WIDTH;
          break;
        default:
          return;
      }
      event.preventDefault();
      event.stopPropagation();
      setPanelWidth(Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, nextWidth)));
    };

    const isOverlay = isBottom || mode === 'overlay';
    const canResize = resizable ?? (isBottom || variant !== 'modal');
    const panelContent = typeof children === 'function' ? children({ requestClose }) : children;
    const panelSx = {
      position: contained ? 'absolute' : 'fixed',
      ...(isBottom
        ? { left: 0, right: 0, bottom: 0, height: panelHeight, maxHeight: contained ? `${MAX_HEIGHT_RATIO * 100}%` : `${MAX_HEIGHT_RATIO * 100}vh` }
        : { top: isOverlay ? 0 : topOffset, right: 0, bottom: 0, width: panelWidth, maxWidth: '100vw' }),
      zIndex: isOverlay ? theme.zIndex.modal + 1 : variant === 'editor' ? theme.zIndex.appBar + 1 : theme.zIndex.appBar,
      display: 'flex',
      flexDirection: 'column',
      overflow: isBottom ? 'visible' : 'hidden',
      bgcolor: theme.palette.background.paper,
      ...(isBottom ? { borderTop: 1 } : { borderLeft: 1 }),
      borderColor: theme.palette.divider,
      boxShadow: isBottom
        ? 'none'
        : variant === 'editor'
          ? '-10px 0 28px rgba(11,45,110,0.1)'
          : variant === 'modal'
            ? '-12px 0 32px rgba(11,45,110,0.2)'
            : 'none',
      fontFamily: String(theme.typography.fontFamily),
    };

    return (
      <>
        {isOverlay && !isBottom && (
          <Fade in={visibleOpen} mountOnEnter unmountOnExit>
            <Box
              aria-hidden="true"
              data-testid="right-panel-backdrop"
              onClick={requestClose}
              sx={{
                position: contained ? 'absolute' : 'fixed',
                inset: 0,
                zIndex: theme.zIndex.modal,
                bgcolor: 'rgba(0, 0, 0, 0.5)',
              }}
            />
          </Fade>
        )}

        <Slide direction={isBottom ? 'up' : 'left'} in={visibleOpen} mountOnEnter unmountOnExit>
          <Box
            ref={panelRef}
            component="aside"
            role="complementary"
            aria-label={ariaLabel}
            tabIndex={-1}
            onKeyDown={contained ? (event) => { if (event.key === 'Escape') requestClose(); } : undefined}
            sx={panelSx}
          >
            {canResize && (
              <Box
                role="separator"
                aria-label="Resize panel"
                aria-orientation={isBottom ? 'horizontal' : 'vertical'}
                aria-valuemin={isBottom ? MIN_HEIGHT : MIN_WIDTH}
                aria-valuemax={isBottom ? maxHeight() : MAX_WIDTH}
                aria-valuenow={isBottom ? panelHeight : panelWidth}
                tabIndex={0}
                onKeyDown={handleResizeKeyDown}
                data-testid="right-panel-resize-handle"
                onPointerDown={handlePointerDown}
                sx={{
                  position: 'absolute',
                  ...(isBottom
                    ? { top: -3, left: 0, right: 0, height: 7, cursor: 'row-resize' }
                    : { left: -3, top: 0, bottom: 0, width: 7, cursor: 'col-resize' }),
                  touchAction: 'none',
                  zIndex: 1,
                  outline: 'none',
                  '&:focus-visible::after': { bgcolor: theme.palette.primary.main },
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    ...(isBottom
                      ? { top: 3, left: 0, right: 0, height: 2 }
                      : { left: 3, top: 0, bottom: 0, width: 2 }),
                    bgcolor: isDragging && !isBottom ? theme.palette.primary.main : 'transparent',
                    transition: theme.transitions.create('background', {
                      duration: theme.transitions.duration.shortest,
                    }),
                  },
                }}
              >
                {isBottom && (
                  <Box
                    aria-hidden="true"
                    data-testid="bottom-panel-grip"
                    sx={{
                      alignItems: 'center',
                      bgcolor: theme.palette.background.paper,
                      border: 1,
                      borderColor: theme.palette.divider,
                      borderRadius: inflowTokens.radius.full,
                      color: theme.palette.text.secondary,
                      display: 'flex',
                      height: theme.spacing(2),
                      justifyContent: 'center',
                      left: '50%',
                      ml: theme.spacing(-2.5),
                      position: 'absolute',
                      top: theme.spacing(-0.625),
                      width: theme.spacing(5),
                    }}
                  >
                    <DragIndicatorOutlinedIcon sx={{ fontSize: theme.typography.pxToRem(14), transform: 'rotate(90deg)' }} />
                  </Box>
                )}
              </Box>
            )}
            <Box sx={{ flex: '1 1 auto', minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              {panelContent}
            </Box>
          </Box>
        </Slide>

        <ThemedDialog
          open={discardOpen}
          onClose={keepEditing}
          title="Discard changes?"
          actions={(
            <>
              <Button variant="outlined" onClick={discardChanges}>
                Discard
              </Button>
              <Button variant="contained" onClick={keepEditing}>
                Keep Editing
              </Button>
            </>
          )}
        >
          Your progress will be lost.
        </ThemedDialog>
      </>
    );
  },
);

ForwardedThemedRightPanel.displayName = 'ThemedRightPanel';

// Generic on position so that position="bottom" narrows the right-panel-only props to never.
export const ThemedRightPanel = ForwardedThemedRightPanel as <
  P extends ThemedRightPanelPosition = ThemedRightPanelPosition,
>(
  props: ThemedRightPanelProps<P> & RefAttributes<HTMLDivElement>,
) => ReactElement | null;
