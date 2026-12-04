import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import AuthScreen from './components/AuthScreen.jsx';
import { getSessionUser, logOut } from './utils/auth.js';
import { setActiveUser } from './constants.js';
import './index.css';

// Decides between the login screen and the app. The active user must be set
// before <App> mounts, because the app reads that user's saved data on first render.
function Root() {
  const [user, setUser] = useState(() => {
    const u = getSessionUser();
    setActiveUser(u?.id);
    return u;
  });
  const [welcome, setWelcome] = useState(null);

  const handleAuthed = (u, info) => {
    setActiveUser(u.id);
    setWelcome(info?.isNew ? { adopted: !!info.adopted } : null);
    setUser(u);
  };
  const handleLogout = () => {
    logOut();
    setActiveUser(null);
    setWelcome(null);
    setUser(null);
  };

  if (!user) return <AuthScreen onAuthed={handleAuthed} />;
  return (
    <App
      key={user.id}
      user={user}
      welcome={welcome}
      onDismissWelcome={() => setWelcome(null)}
      onUserChange={setUser}
      onLogout={handleLogout}
    />
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);
