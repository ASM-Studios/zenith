import type { RouteObject } from 'react-router';
import { LanguageRedirect } from './components/LanguageRedirect.tsx';
import { LanguageRoute } from './components/LanguageRoute.tsx';
import { Layout } from './components/Layout.tsx';
import { NotFoundPage } from './components/NotFoundPage.tsx';
import { SignInPage } from './features/auth/SignInPage.tsx';
import { SignUpPage } from './features/auth/SignUpPage.tsx';
import { VerifyEmailPage } from './features/auth/VerifyEmailPage.tsx';
import { HomePage } from './features/home/HomePage.tsx';
import { LegalPage } from './features/legal/LegalPage.tsx';
import { PrivacyPage } from './features/legal/PrivacyPage.tsx';
import { SourcesPage } from './features/legal/SourcesPage.tsx';
import { LocationsPage } from './features/locations/LocationsPage.tsx';
import { DeleteAccountPage } from './features/settings/DeleteAccountPage.tsx';
import { RequireSession } from './features/settings/RequireSession.tsx';
import { SettingsPage } from './features/settings/SettingsPage.tsx';
import { WeatherPage } from './features/weather/WeatherPage.tsx';

export const routes: RouteObject[] = [
  {
    path: '/:lang',
    element: <LanguageRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <HomePage /> },
          { path: 'sign-in', element: <SignInPage /> },
          { path: 'sign-up', element: <SignUpPage /> },
          { path: 'verify-email', element: <VerifyEmailPage /> },
          { path: 'locations', element: <LocationsPage /> },
          { path: 'weather', element: <WeatherPage /> },
          {
            path: 'map',
            lazy: async () => {
              const [{ MapPage }] = await Promise.all([
                import('./features/map/MapPage.tsx'),
                import('leaflet/dist/leaflet.css'),
              ]);
              return { Component: MapPage };
            },
          },
          {
            path: 'sky',
            lazy: () => import('./features/sky/SkyPage.tsx').then(({ SkyPage }) => ({ Component: SkyPage })),
          },
          {
            path: 'space-weather',
            lazy: () =>
              import('./features/space/SpaceWeatherPage.tsx').then(({ SpaceWeatherPage }) => ({
                Component: SpaceWeatherPage,
              })),
          },
          { path: 'legal', element: <LegalPage /> },
          { path: 'privacy', element: <PrivacyPage /> },
          { path: 'sources', element: <SourcesPage /> },
          {
            element: <RequireSession />,
            children: [
              { path: 'settings', element: <SettingsPage /> },
              { path: 'settings/delete-account', element: <DeleteAccountPage /> },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <LanguageRedirect /> },
];
