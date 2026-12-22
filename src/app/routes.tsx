import { createHashRouter, Navigate } from 'react-router-dom';
import { RootLayout } from './RootLayout';
import { LandingPage } from '../pages/LandingPage';
import { ComponentsIndexPage } from '../pages/ComponentsIndexPage';
import { TokensPage } from '../pages/TokensPage';
import { ComponentPage } from '../pages/ComponentPage';
import { PreRenderedPage } from '../pages/PreRenderedPage';
import { PublishersAgGridPage } from '../pages/PublishersAgGridPage';
import { IntroductionPage } from '../pages/IntroductionPage';
import { GettingStartedPage } from '../pages/GettingStartedPage';
import { ThemingPage } from '../pages/ThemingPage';
import { CliDocsPage } from '../pages/CliDocsPage';
import { LlmsPage } from '../pages/LlmsPage';
import { CapitalizationPage } from '../pages/CapitalizationPage';
import { ContentStandardsPage } from '../pages/ContentStandardsPage';
import { AccessibilityPage } from '../pages/AccessibilityPage';
import { MigrationPage } from '../pages/MigrationPage';
import { MigrationV3ToV4Page } from '../pages/MigrationV3ToV4Page';
import { ChangelogPage } from '../pages/ChangelogPage';
import { GuidelinesPage } from '../pages/GuidelinesPage';
import { LocalAssetsPage } from '../pages/LocalAssetsPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import LoginScreen from '../pages/screens/LoginScreen';
import DashboardScreen from '../pages/screens/DashboardScreen';
import TableScreen from '../pages/screens/TableScreen';
import DialogScreen from '../pages/screens/DialogScreen';
import EmptyStateScreen from '../pages/screens/EmptyStateScreen';

// The narrative/reference documentation routes also drive the llms.txt parity test.
export const docsRoutes = [
  { path: 'changelog', element: <ChangelogPage /> },
  { path: 'introduction', element: <IntroductionPage /> },
  { path: 'getting-started', element: <GettingStartedPage /> },
  { path: 'theming', element: <ThemingPage /> },
  { path: 'cli', element: <CliDocsPage /> },
  { path: 'llms', element: <LlmsPage /> },
  { path: 'capitalization', element: <CapitalizationPage /> },
  { path: 'content-standards', element: <ContentStandardsPage /> },
  { path: 'accessibility', element: <AccessibilityPage /> },
  { path: 'migration', element: <MigrationPage /> },
  { path: 'migration/v3-to-v4', element: <MigrationV3ToV4Page /> },
  { path: 'guidelines', element: <GuidelinesPage /> },
  { path: 'local-assets', element: <LocalAssetsPage /> },
  { path: 'tokens', element: <TokensPage /> },
  { path: 'components', element: <ComponentsIndexPage /> },
  { path: 'publishers/ag-grid', element: <PublishersAgGridPage /> },
  { path: 'pre-rendered', element: <PreRenderedPage /> },
];

export const router = createHashRouter(
  [
    {
      path: '/',
      element: <RootLayout />,
        children: [
          { index: true, element: <LandingPage /> },
          ...docsRoutes,
          { path: 'components/rightpanelpattern', element: <Navigate to="/components/rightpanel" replace /> },
          { path: 'components/detailpanel', element: <Navigate to="/components/rightpanel" replace /> },
          { path: 'components/:componentName', element: <ComponentPage /> },
        { path: 'examples/dashboard', element: <DashboardScreen /> },
        { path: 'examples/login', element: <LoginScreen /> },
        { path: 'examples/table', element: <TableScreen /> },
        { path: 'examples/dialog', element: <DialogScreen /> },
        { path: 'examples/empty', element: <EmptyStateScreen /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
    // Backward compatibility redirects
    { path: '/screens/dashboard', element: <Navigate to="/examples/dashboard" replace /> },
    { path: '/screens/login', element: <Navigate to="/examples/login" replace /> },
    { path: '/screens/table', element: <Navigate to="/examples/table" replace /> },
    { path: '/screens/dialog', element: <Navigate to="/examples/dialog" replace /> },
    { path: '/screens/empty', element: <Navigate to="/examples/empty" replace /> },
    { path: '/screens/emptystate', element: <Navigate to="/examples/empty" replace /> },
  ],
  // HashRouter puts the route in the URL fragment, so the SPA works from a
  // static host (GitHub Pages) without server-side rewrite rules. The base
  // path in Vite still controls where assets load from.
);
