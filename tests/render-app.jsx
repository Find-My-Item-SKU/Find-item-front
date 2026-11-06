import { renderToStaticMarkup } from 'react-dom/server';
import App from '../frontend/src/app/App.jsx';
import { AppProvider } from '../frontend/src/app/AppContext.jsx';
export function renderApp() {
  return renderToStaticMarkup(
    <AppProvider>
      <App />
    </AppProvider>,
  );
}
