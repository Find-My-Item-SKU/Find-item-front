import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { load, save } from '../services/localRepository.js';
import { profiles } from '../data/seed.js';
const Context = createContext(null);
export function AppProvider({ children }) {
  const [db, setDb] = useState(load);
  const [message, setMessage] = useState('');
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  function notify(text) {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(''), 4000);
  }
  function update(recipe) {
    const next = structuredClone(db);
    try {
      recipe(next);
      save(next);
      setDb(next);
      return true;
    } catch (error) {
      notify(
        error.name === 'QuotaExceededError'
          ? '저장 공간이 부족합니다. 사진 크기를 줄여 주세요.'
          : error.message,
      );
      return false;
    }
  }
  return (
    <Context.Provider
      value={{ db, user: profiles.find((p) => p.id === db.profile), update, notify }}
    >
      {children}
      <div id="toast" role="status" aria-live="polite" className={message ? 'show' : ''}>
        {message}
      </div>
    </Context.Provider>
  );
}
export const useApp = () => useContext(Context);
