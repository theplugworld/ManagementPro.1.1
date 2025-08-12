import React, { useState, useEffect } from 'react';
import { useAuth } from './contexts/AuthContext.tsx';
import Login from './pages/Login.tsx';
import DashboardRouter from './pages/DashboardRouter.tsx';
import MultiUserLobby from './pages/MultiUserLobby.tsx';
import { EditModeProvider } from './contexts/EditModeContext.tsx';
import { ThemeProvider } from './contexts/ThemeContext.tsx';
import { OnboardingProvider, useOnboarding } from './contexts/OnboardingContext.tsx';
import OnboardingWizard from './components/OnboardingWizard.tsx';
import SplashScreen from './components/SplashScreen.tsx';
import { PrinterProvider } from './contexts/PrinterContext.tsx';

/**
 * This component contains the core application logic and can access contexts
 * provided by the main App component.
 */
const AppContent: React.FC = () => {
  const { user } = useAuth();
  const { hasCompleted } = useOnboarding();

  // State for multi-user mode is managed separately from onboarding status.
  const [isMultiUserMode, setIsMultiUserMode] = useState(() => {
    try {
      const settings = JSON.parse(localStorage.getItem('app_settings') || '{}');
      return settings.multiUserMode === true;
    } catch (e) {
      // Default to single-user mode on error
      return false;
    }
  });

  // Listen for changes from other tabs to keep device mode in sync.
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const newSettings = JSON.parse(localStorage.getItem('app_settings') || '{}');
        if (newSettings.multiUserMode !== isMultiUserMode) {
            setIsMultiUserMode(newSettings.multiUserMode === true);
        }
      } catch(e) {
          console.error("Error handling storage change for multi-user mode", e);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [isMultiUserMode]);

  if (!hasCompleted) {
    return (
        <div className="h-screen w-screen flex items-center justify-center bg-dark-bg">
            <OnboardingWizard />
        </div>
    );
  }

  if (!user) {
    return isMultiUserMode ? <MultiUserLobby /> : <Login />;
  }

  return <DashboardRouter />;
};


const App: React.FC = () => {
    const [showSplash, setShowSplash] = useState(true);

    const handleVideoEnd = () => {
        setShowSplash(false);
    };

    // A simple check to see if we've shown splash before in this session
    useEffect(() => {
        if (sessionStorage.getItem('splash_shown')) {
            setShowSplash(false);
        } else {
            sessionStorage.setItem('splash_shown', 'true');
        }
    }, []);


    if (showSplash) {
        return <SplashScreen onVideoEnd={handleVideoEnd} />;
    }

    return (
        <ThemeProvider>
          <PrinterProvider>
            <EditModeProvider>
                <OnboardingProvider>
                    <AppContent />
                </OnboardingProvider>
            </EditModeProvider>
          </PrinterProvider>
        </ThemeProvider>
    );
}

export default App;