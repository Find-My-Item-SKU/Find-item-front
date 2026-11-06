import { useState, useEffect } from 'react';
export const navigate = (path) => {
  window.location.hash = path;
};
export function useRoute() {
  const [route, setRoute] = useState(() => location.hash.slice(1) || '/');
  useEffect(() => {
    const change = () => {
      setRoute(location.hash.slice(1) || '/');
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  return {
    route,
    path: route.split('?')[0],
    params: new URLSearchParams(route.split('?')[1] || ''),
  };
}
