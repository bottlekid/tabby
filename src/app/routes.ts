import { createBrowserRouter } from 'react-router';
import { ExtensionView } from './components/ExtensionView';
import { DemoView } from './components/DemoView';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: ExtensionView,
  },
  {
    path: '/demo',
    Component: DemoView,
  },
]);
