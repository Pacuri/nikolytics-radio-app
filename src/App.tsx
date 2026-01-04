import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';

type View = 'dashboard' | 'settings';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');

  return (
    <div className="min-h-screen bg-midnight-950">
      {/* Fixed noise overlay for texture */}
      <div className="fixed inset-0 noise-overlay z-0" />
      
      {/* Main content */}
      <div className="relative z-10">
        {currentView === 'dashboard' && (
          <Dashboard onNavigate={setCurrentView} />
        )}
        {currentView === 'settings' && (
          <Settings onNavigate={setCurrentView} />
        )}
      </div>
    </div>
  );
};

export default App;

