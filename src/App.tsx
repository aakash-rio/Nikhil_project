/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as React from 'react';
import { Sidebar, Topbar } from './components/layout/Navbar';
import { Dashboard } from './pages/Dashboard';
import { CRM } from './pages/CRM';
import { Projects } from './pages/Projects';
import { Tasks } from './pages/Tasks';
import { AIWorkspace } from './pages/AIWorkspace';
import { Staff } from './pages/Staff';
import { Toaster } from './components/ui/sonner';
import { AnimatePresence, motion } from 'motion/react';
import { auth } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Login } from './components/auth/Login';
import { useAppStore } from './stores/useAppStore';

export default function App() {
  const [activeTab, setActiveTab] = React.useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const { members, currentUserId, setCurrentUserId, currentUserRole } = useAppStore();
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const email = currentUser.email?.toLowerCase() || '';
        const adminEmails = ['admin@nichekala.com', 'aakashbaskar9@gmail.com'];
        const member = members.find(m => m.email.toLowerCase() === email);
        
        if (adminEmails.includes(email)) {
          setCurrentUserId(member?.id || currentUser.uid);
          useAppStore.setState({ currentUserRole: 'Admin' });
        } else if (member) {
          setCurrentUserId(member.id);
          useAppStore.setState({ currentUserRole: (member.role === 'Admin' ? 'Admin' : 'Staff') });
        } else {
          setCurrentUserId(currentUser.uid);
          useAppStore.setState({ currentUserRole: 'Staff' }); // Default to Staff for new unregistered users
        }
      } else {
        // No Firebase Auth user. See if we have a persisted local member session
        const storedId = useAppStore.getState().currentUserId;
        if (storedId) {
          const member = members.find(m => m.id === storedId);
          if (member) {
            setUser({ email: member.email, uid: member.id, displayName: member.name } as any);
            useAppStore.setState({ currentUserRole: (member.role === 'Admin' ? 'Admin' : 'Staff') });
          } else {
            setUser(null);
            setCurrentUserId(null);
            useAppStore.setState({ currentUserRole: null });
          }
        } else {
          setUser(null);
        }
      }
      setLoading(false);
    });
    
    return () => unsubscribe();
  }, [members, setCurrentUserId]);

  React.useEffect(() => {
    if (currentUserId) {
      const member = members.find(m => m.id === currentUserId);
      if (member) {
        setUser({ email: member.email, uid: member.id, displayName: member.name } as any);
      }
    } else {
      setUser(null);
    }
  }, [currentUserId, members]);

  React.useEffect(() => {
    if (currentUserRole === 'Staff') {
      const allowedTabs = ['dashboard', 'projects', 'management', 'settings'];
      if (!allowedTabs.includes(activeTab)) {
        setActiveTab('dashboard');
      }
    }
  }, [currentUserRole, activeTab]);

  React.useEffect(() => {
    const handleTabChange = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail) {
        setActiveTab(customEvent.detail);
      }
    };
    window.addEventListener('change-tab', handleTabChange);
    return () => {
      window.removeEventListener('change-tab', handleTabChange);
    };
  }, []);

  const pageTitle = React.useMemo(() => {
    switch (activeTab) {
      case 'dashboard': return 'Dashboard Overview';
      case 'management': return 'Project Management';
      case 'tasks': return 'Kanban Board';
      case 'projects': return 'Project Hub';
      case 'ai': return 'AI Hub';
      case 'settings': return 'Settings';
      default: return 'Nichekala';
    }
  }, [activeTab]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-12 h-12 border-4 border-pink-500/20 border-t-pink-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <Login />
        <Toaster position="top-right" richColors />
      </>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'management':
        return <CRM />;
      case 'tasks':
        return <Tasks />;
      case 'ai':
        return <AIWorkspace />;
      case 'projects':
        return <Projects />;
      case 'settings':
        return (
          <div className="p-6 sm:p-10 lg:p-12 space-y-8 sm:space-y-12 max-w-full bg-black min-h-[calc(100vh-64px)] overflow-y-auto">
             <Staff />
          </div>
        );
      default:
        return <Dashboard />;
    }
  };

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    setIsSidebarOpen(false);
  };

  return (
    <div className="flex h-screen bg-black text-white font-sans selection:bg-white/10 selection:text-white overflow-hidden">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={handleTabChange} 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />
      
      <main className="flex-1 flex flex-col min-w-0 bg-black overflow-hidden relative">
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]" 
          style={{ backgroundImage: `radial-gradient(#fff 1px, transparent 1px)`, backgroundSize: '24px 24px' }} 
        />
        
        <Topbar pageTitle={pageTitle} onMenuClick={() => setIsSidebarOpen(true)} />
        
        <div className="flex-1 overflow-y-auto relative bg-pink-50 text-black">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="h-full"
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      
      <Toaster position="top-right" richColors />
    </div>
  );
}
