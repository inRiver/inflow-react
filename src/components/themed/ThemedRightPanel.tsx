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
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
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

/** Right-only options require a known right edge, even for a union-valued position. */
type RightOnly<P extends ThemedRightPanelPosition, T> = 'bottom' extends P ? never : T;

/** Defaults to the original right panel so existing typed props can still be spread into JSX. */
export interface ThemedRightPanelProps<P extends ThemedRightPanelPosition = 'right'> {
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

// The CLI reads the named interface. Discriminate here so JSX and ComponentProps
// keep each position paired with its allowed props, even when callers spread them.
export const ThemedRightPanel = forwardRef<
  HTMLDivElement,
  ThemedRightPanelProps<'right'> | (ThemedRightPanelProps<'bottom'> & { position: 'bottom' })
>(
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
      'aria-label': ariaLabel = position === 'bottom' ? 'Bottom panel' : 'Right panel',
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
    const [preferredHeight, setPreferredHeight] = useState(DEFAULT_HEIGHT);
    const [maxHeight, setMaxHeight] = useState(DEFAULT_HEIGHT);
    const [isDragging, setIsDragging] = useState(false);
    const isBottom = position === 'bottom';
    const locksPageScroll = !contained && !isBottom && mode === 'overlay';
    // Keep the user's preferred height when a short viewport temporarily limits the panel.
    const minHeight = Math.min(MIN_HEIGHT, maxHeight);
    const clampHeight = useCallback(
      (height: number) => Math.max(minHeight, Math.min(maxHeight, height)),
      [minHeight, maxHeight],
    );
    const panelHeight = clampHeight(preferredHeight);
    const [activationGranted, setActivationGranted] = useState(false);
    const visibleOpen = open && activationGranted;

    useImperativeHandle(ref, () => panelRef.current!);

    useLayoutEffect(() => {
      const panel = panelRef.current;
      if (!visibleOpen || !isBottom || !panel) return;

      // The absolute panel's containing block may be above its immediate parent.
      const host = contained ? panel.offsetParent ?? panel.parentElement : null;
      const measure = () => {
        const available = host?.clientHeight || window.innerHeight;
        setMaxHeight(Math.round(available * MAX_HEIGHT_RATIO));
      };
      measure();
      window.addEventListener('resize', measure);
      const observer = host && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
      if (host) observer?.observe(host);
      return () => {
        window.removeEventListener('resize', measure);
        observer?.disconnect();
      };
    }, [contained, isBottom, visibleOpen]);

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
      if (!locksPageScroll || !visibleOpen) return undefined;

      const { body } = document;
      const previousOverflow = body.style.overflow;
      body.style.overflow = 'hidden';
      return () => {
        body.style.overflow = previousOverflow;
      };
    }, [locksPageScroll, visibleOpen]);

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
        if (event.key === 'Escape' && !event.defaultPrevented) requestClose();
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
          setPreferredHeight(clampHeight(dragRef.current.startSize + dragRef.current.start - event.clientY));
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
            nextHeight = minHeight;
            break;
          case 'End':
            nextHeight = maxHeight;
            break;
          default:
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        setPreferredHeight(clampHeight(nextHeight));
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
    // MUI portals menus, autocomplete lists and the discard dialog at the modal layer.
    const overlayZIndex = theme.zIndex.modal - 1;
    const canResize = resizable ?? (isBottom || variant !== 'modal');
    const panelContent = typeof children === 'function' ? children({ requestClose }) : children;
    const panelSx = {
      position: contained ? 'absolute' : 'fixed',
      ...(isBottom
        ? { left: 0, right: 0, bottom: 0, height: panelHeight, maxHeight: contained ? `${MAX_HEIGHT_RATIO * 100}%` : `${MAX_HEIGHT_RATIO * 100}vh` }
        : { top: isOverlay ? 0 : topOffset, right: 0, bottom: 0, width: panelWidth, maxWidth: '100vw' }),
      zIndex: isOverlay ? overlayZIndex : variant === 'editor' ? theme.zIndex.appBar + 1 : theme.zIndex.appBar,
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
                zIndex: overlayZIndex - 1,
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
            onKeyDown={contained ? (event) => {
              if (event.key !== 'Escape' || event.defaultPrevented) return;
              event.stopPropagation();
              requestClose();
            } : undefined}
            sx={panelSx}
          >
            {canResize && (
              <Box
                role="separator"
                aria-label="Resize panel"
                aria-orientation={isBottom ? 'horizontal' : 'vertical'}
                aria-valuemin={isBottom ? minHeight : MIN_WIDTH}
                aria-valuemax={isBottom ? maxHeight : MAX_WIDTH}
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
          disableScrollLock={locksPageScroll}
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

ThemedRightPanel.displayName = 'ThemedRightPanel';
