import React, { useMemo, useState } from 'react';
import type { KeyboardEvent } from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Icon,
  Typography,
  Divider,
  Box,
  useMediaQuery,
  useTheme,
  TextField,
  InputAdornment,
  Tooltip
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  COMPONENT_CATEGORIES,
  getComponentLabel,
  normalizeComponentId,
} from '../../showcase/categories';
import { getThemedComponentInfo } from '../../showcase/themedComponentInfo';
import { useComponentSearch } from '../../hooks/useComponentSearch';

export interface ComponentSidebarProps {
  open: boolean;
  onClose: () => void;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
}

const getIconName = (name: string) => {
  return name.replace(/([A-Z])/g, '_$1').toLowerCase().replace(/^_/, '');
};

export const ComponentSidebar: React.FC<ComponentSidebarProps> = ({
  open,
  onClose,
  searchQuery,
  onSearchQueryChange,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [overrides, setOverrides] = useState<Map<string, boolean>>(new Map());
  const filteredComponents = useComponentSearch(searchQuery);

  const activeComponentId = useMemo(() => {
    const compMatch = location.pathname.match(/\/components\/([^/]+)/);
    return compMatch ? normalizeComponentId(compMatch[1]) : null;
  }, [location.pathname]);

  const autoExpanded = useMemo(() => {
    const nextExpanded = new Set<string>();

    if (searchQuery && filteredComponents.length > 0) {
      Object.values(COMPONENT_CATEGORIES).forEach((category) => {
        const hasMatch = category.components.some((component) => filteredComponents.includes(component));
        if (hasMatch) {
          nextExpanded.add(category.id);
        }
      });
    }

    if (activeComponentId) {
      const activeCategory = Object.values(COMPONENT_CATEGORIES).find((category) =>
        category.components.includes(activeComponentId)
      );

      if (activeCategory) {
        nextExpanded.add(activeCategory.id);
      }
    }

    return nextExpanded;
  }, [activeComponentId, filteredComponents, searchQuery]);

  const [previousAutoExpanded, setPreviousAutoExpanded] = useState(autoExpanded);
  if (previousAutoExpanded !== autoExpanded) {
    setPreviousAutoExpanded(autoExpanded);
    setOverrides(new Map());
  }

  const expanded = useMemo(() => {
    const nextExpanded = new Set(autoExpanded);
    overrides.forEach((isExpanded, categoryId) => {
      if (isExpanded) {
        nextExpanded.add(categoryId);
      } else {
        nextExpanded.delete(categoryId);
      }
    });
    return nextExpanded;
  }, [autoExpanded, overrides]);

  const toggleCategory = (id: string) => {
    setOverrides((previous) => {
      const next = new Map(previous);
      const currentlyExpanded = expanded.has(id);
      const autoDefault = autoExpanded.has(id);

      if (currentlyExpanded === autoDefault) {
        // No effective override yet — flip relative to the auto default.
        next.set(id, !autoDefault);
      } else {
        // Already overridden — clear the override to return to the auto default.
        next.delete(id);
      }

      return next;
    });
  };

  const handleNavigate = (path: string) => {
    navigate(path);
    if (isMobile && open) {
      onClose();
    }
  };

  const handleKeyDown = (e: KeyboardEvent, path: string) => {
    if (e.key === 'Enter') {
      handleNavigate(path);
    }
  };

  const sidebarWidth = 280;

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      variant={isMobile ? "temporary" : "persistent"}
      sx={{
        flexShrink: 0,
        width: open ? sidebarWidth : 0,
        '& .MuiDrawer-paper': {
          width: sidebarWidth,
          boxSizing: 'border-box',
          overflowX: 'hidden',
        },
      }}
    >
      <Box sx={{ width: sidebarWidth, pt: '20px', pb: '12px' }}>
        <List disablePadding>
          {/* Home/Overview link */}
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => handleNavigate('/')}
              selected={location.pathname === '/'}
              sx={{
                px: 2.5,
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: 2,
                  justifyContent: 'center',
                }}
              >
                <Icon baseClassName="material-icons-outlined">home</Icon>
              </ListItemIcon>
              <ListItemText primary="Overview" slotProps={{
                primary: { sx: { fontWeight: 'bold' } }
              }} />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => handleNavigate('/introduction')}
              selected={location.pathname === '/introduction'}
              sx={{
                px: 2.5,
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: 2,
                  justifyContent: 'center',
                }}
              >
                <Icon baseClassName="material-icons-outlined">info</Icon>
              </ListItemIcon>
              <ListItemText primary="Introduction" slotProps={{
                primary: { sx: { fontWeight: 'bold' } }
              }} />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => handleNavigate('/changelog')}
              selected={location.pathname === '/changelog'}
              sx={{
                px: 2.5,
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: 2,
                  justifyContent: 'center',
                }}
              >
                <Icon baseClassName="material-icons-outlined">history</Icon>
              </ListItemIcon>
              <ListItemText primary="Changelog" slotProps={{
                primary: { sx: { fontWeight: 'bold' } }
              }} />
            </ListItemButton>
          </ListItem>
          {[
            { path: '/getting-started', label: 'Getting started', icon: 'rocket_launch' },
            { path: '/theming', label: 'Theming', icon: 'palette' },
            { path: '/cli', label: 'CLI reference', icon: 'terminal' },
            { path: '/llms', label: 'llms.txt', icon: 'smart_toy' },
          ].map(({ path, label, icon }) => (
            <ListItem key={path} disablePadding>
              <ListItemButton onClick={() => handleNavigate(path)} selected={location.pathname === path} sx={{ px: 2.5 }}>
                <ListItemIcon sx={{ minWidth: 0, mr: 2, justifyContent: 'center' }}>
                  <Icon aria-hidden baseClassName="material-icons-outlined">{icon}</Icon>
                </ListItemIcon>
                <ListItemText primary={label} slotProps={{ primary: { sx: { fontWeight: 'bold' } } }} />
              </ListItemButton>
            </ListItem>
          ))}
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => handleNavigate('/capitalization')}
              selected={location.pathname === '/capitalization'}
              sx={{
                px: 2.5,
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: 2,
                  justifyContent: 'center',
                }}
              >
                <Icon baseClassName="material-icons-outlined">text_fields</Icon>
              </ListItemIcon>
              <ListItemText primary="Capitalization" slotProps={{
                primary: { sx: { fontWeight: 'bold' } }
              }} />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => handleNavigate('/content-standards')}
              selected={location.pathname === '/content-standards'}
              sx={{ px: 2.5 }}
            >
              <ListItemIcon sx={{ minWidth: 0, mr: 2, justifyContent: 'center' }}>
                <Icon aria-hidden baseClassName="material-icons-outlined">rule</Icon>
              </ListItemIcon>
              <ListItemText primary="Content standards" slotProps={{ primary: { sx: { fontWeight: 'bold' } } }} />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => handleNavigate('/accessibility')}
              selected={location.pathname === '/accessibility'}
              sx={{
                px: 2.5,
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: 2,
                  justifyContent: 'center',
                }}
              >
                <Icon baseClassName="material-icons-outlined">accessibility_new</Icon>
              </ListItemIcon>
              <ListItemText primary="Accessibility" slotProps={{
                primary: { sx: { fontWeight: 'bold' } }
              }} />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => handleNavigate('/migration')}
              selected={location.pathname === '/migration' || location.pathname.startsWith('/migration/')}
              sx={{
                px: 2.5,
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: 2,
                  justifyContent: 'center',
                }}
              >
                <Icon baseClassName="material-icons-outlined">sync_alt</Icon>
              </ListItemIcon>
              <ListItemText primary="Migration" slotProps={{
                primary: { sx: { fontWeight: 'bold' } }
              }} />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => handleNavigate('/guidelines')}
              selected={location.pathname === '/guidelines'}
              sx={{
                px: 2.5,
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: 2,
                  justifyContent: 'center',
                }}
              >
                <Icon baseClassName="material-icons-outlined">integration_instructions</Icon>
              </ListItemIcon>
              <ListItemText primary="Import Guidelines" slotProps={{
                primary: { sx: { fontWeight: 'bold' } }
              }} />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => handleNavigate('/local-assets')}
              selected={location.pathname === '/local-assets'}
              sx={{ px: 2.5 }}
            >
              <ListItemIcon sx={{ minWidth: 0, mr: 2, justifyContent: 'center' }}>
                <Icon aria-hidden baseClassName="material-icons-outlined">font_download</Icon>
              </ListItemIcon>
              <ListItemText primary="Local assets" slotProps={{ primary: { sx: { fontWeight: 'bold' } } }} />
            </ListItemButton>
          </ListItem>
          <ListItem disablePadding>
            <ListItemButton
              onClick={() => handleNavigate('/tokens')}
              selected={location.pathname === '/tokens'}
              sx={{
                px: 2.5,
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: 2,
                  justifyContent: 'center',
                }}
              >
                <Icon baseClassName="material-icons-outlined">palette</Icon>
              </ListItemIcon>
              <ListItemText primary="Design Tokens" slotProps={{
                primary: { sx: { fontWeight: 'bold' } }
              }} />
            </ListItemButton>
          </ListItem>
          <Divider sx={{ my: 1 }} />
        </List>

        {open && (
          <>
            <Typography variant="h6" sx={{ px: 2, pb: 1, fontWeight: 'bold', color: 'primary.main' }}>
              Theme publishers
            </Typography>
            <List disablePadding>
              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => handleNavigate('/publishers/ag-grid')}
                  selected={location.pathname === '/publishers/ag-grid'}
                  sx={{
                    px: 2.5,
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 0,
                      mr: 2,
                      justifyContent: 'center',
                    }}
                  >
                    <Icon baseClassName="material-icons-outlined">grid_on</Icon>
                  </ListItemIcon>
                  <ListItemText primary="AG Grid" slotProps={{
                    primary: { sx: { fontWeight: 'bold' } }
                  }} />
                </ListItemButton>
              </ListItem>
            </List>
            <Typography variant="h6" sx={{ px: 2, pb: 1, fontWeight: 'bold', color: 'primary.main' }}>
              Components
            </Typography>
            <Box sx={{ px: 2, pb: 2 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search components"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: theme.palette.inflow.surfaceHighest,
                    '& fieldset': {
                      border: 'none',
                    },
                    '&:hover fieldset': {
                      border: 'none',
                    },
                    '&.Mui-focused fieldset': {
                      border: 'none',
                    },
                  },
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                         <Icon baseClassName="material-icons-outlined">search</Icon>
                      </InputAdornment>
                    ),
                  }
                }}
              />
            </Box>
            <Box sx={{ px: 2, pb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Icon baseClassName="material-icons-outlined" sx={{ fontSize: 16, color: 'primary.main' }}>
                palette
              </Icon>
              <Typography variant="caption" color="text.secondary">
                Themed* wrapper available
              </Typography>
            </Box>
          </>
        )}
        <List>
          {Object.values(COMPONENT_CATEGORIES).filter(c => !c.hidden || searchQuery).map((category) => {
            // Filter category components based on search
            const visibleComponents = searchQuery
              ? category.components.filter(comp => filteredComponents.includes(comp))
              : category.components;
            
            // Skip category if no matching components
            if (searchQuery && visibleComponents.length === 0) return null;

            return (
              <React.Fragment key={category.id}>
                <ListItem disablePadding>
                  <ListItemButton
                    onClick={() => toggleCategory(category.id)}
                    sx={{
                      px: 2.5,
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: 0,
                        mr: 2,
                        justifyContent: 'center',
                      }}
                    >
                      <Icon baseClassName="material-icons-outlined">{getIconName(category.icon)}</Icon>
                    </ListItemIcon>
                    <ListItemText
                      primary={category.label}
                      slotProps={{
                        primary: { sx: { fontWeight: 'bold', fontSize: '1.05rem' } }
                      }}
                    />
                    <Icon baseClassName="material-icons-outlined">{expanded.has(category.id) ? 'expand_less' : 'expand_more'}</Icon>
                  </ListItemButton>
                </ListItem>
                <Collapse in={expanded.has(category.id)} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    {visibleComponents.map((component) => {
                      const path = `/components/${component}`;
                      const isActive = activeComponentId === component;
                      const themedInfo = getThemedComponentInfo(component);

                      return (
                        <ListItemButton
                          key={component}
                          sx={{
                            pl: 4,
                            bgcolor: isActive ? 'primary.main' : 'transparent',
                            color: isActive ? 'primary.contrastText' : 'inherit',
                            '&:hover': {
                              bgcolor: isActive ? 'primary.dark' : 'action.hover',
                            },
                          }}
                          onClick={() => handleNavigate(path)}
                          onKeyDown={(e) => handleKeyDown(e, path)}
                          tabIndex={0}
                        >
                          <ListItemText
                            primary={getComponentLabel(component)}
                            slotProps={{
                              primary: {
                                sx: { fontWeight: isActive ? 'bold' : 'normal' },
                              }
                            }}
                          />
                          {themedInfo && (
                            <Tooltip
                              title={`${themedInfo.themedName} available - ${themedInfo.reason}`}
                              placement="right"
                            >
                              <Icon
                                baseClassName="material-icons-outlined"
                                sx={{
                                  ml: 1,
                                  fontSize: 18,
                                  flexShrink: 0,
                                  color: isActive ? 'inherit' : 'primary.main',
                                }}
                              >
                                palette
                              </Icon>
                            </Tooltip>
                          )}
                        </ListItemButton>
                      );
                    })}
                  </List>
                </Collapse>
              </React.Fragment>
            );
          })}
          {searchQuery && filteredComponents.length === 0 && open && (
            <ListItem>
              <ListItemText
                primary="No results found"
                secondary={`No components match "${searchQuery}"`}
                slotProps={{
                  primary: {
                    color: 'text.secondary',
                    sx: {
                      fontStyle: 'italic',
                      textAlign: 'center',
                    },
                  },

                  secondary: {
                    sx: { textAlign: 'center' },
                  }
                }} />
            </ListItem>
          )}
        </List>
      </Box>
    </Drawer>
  );
};
