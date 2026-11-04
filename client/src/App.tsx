import { useEffect, useState } from 'react';
import { getHealth } from './api/health';

type ApiStatus = 'checking' | 'ok' | 'unreachable';

export default function App() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>('checking');

  useEffect(() => {
    let cancelled = false;
    getHealth()
      .then(() => {
        if (!cancelled) setApiStatus('ok');
      })
      .catch(() => {
        if (!cancelled) setApiStatus('unreachable');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main>
      <h1>Best Biang Bang</h1>
      <p>API status: {apiStatus}</p>
    </main>
  );
}
