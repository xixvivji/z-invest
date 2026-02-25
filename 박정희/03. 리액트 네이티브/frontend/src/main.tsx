import React from 'react';

import App from './app/App';
import { AppProviders } from './app/providers/AppProviders';

export default function Main() {
  return (
    <AppProviders>
      <App />
    </AppProviders>
  );
}
