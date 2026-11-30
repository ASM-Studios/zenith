import { render } from '@testing-library/react';
import type { JSXElementConstructor, ReactNode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { routes } from '../routes.tsx';

export function renderRoute(path: string, wrapper?: JSXElementConstructor<{ children: ReactNode }>) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />, { wrapper });
  return router;
}
