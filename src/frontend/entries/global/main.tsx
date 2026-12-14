import React from 'react';
import ReactDOM from 'react-dom/client';
import '@atlaskit/css-reset';
import { GlobalWorkspaceView } from '../../components/GlobalWorkspaceView';
import { applyInitialShellHeight } from '../../utils/shellHeight';
import { initAtlassianTheme } from '../../utils/themeInit';
import '../../styles/app.css';

initAtlassianTheme();
applyInitialShellHeight();

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <GlobalWorkspaceView />
  </React.StrictMode>,
);
