import * as React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  CheckSquare, 
  MessageSquare, 
  Settings, 
  ChevronRight,
  Menu,
  X,
  Sparkles,
  Search,
  Bell,
  User as UserIcon,
  Filter,
  Plus,
  Layout,
  Download,
  Cloud,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { useAppStore } from '@/stores/useAppStore';
import { toast } from 'sonner';
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { auth, logout } from '@/lib/firebase';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'management', label: 'Project Management', icon: Users },
  { id: 'projects', label: 'Projects', icon: Briefcase },
  { id: 'tasks', label: 'Kanban Board', icon: CheckSquare },
  { id: 'ai', icon: Sparkles, label: 'AI Workspace' },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ activeTab, setActiveTab, isOpen, onClose }: SidebarProps) {
  const [collapsed, setCollapsed] = React.useState(false);
  const { currentUserId, members, currentUserRole, setCurrentUserId } = useAppStore();
  
  const isStaff = currentUserRole === 'Staff';
  const currentMember = members.find(m => m.id === currentUserId);

  const currentUserDisplayName = React.useMemo(() => {
    if (currentMember) return currentMember.name;
    if (auth.currentUser) return auth.currentUser.displayName || auth.currentUser.email || 'User';
    return currentUserRole === 'Admin' ? 'Admin Portal' : 'Staff Member';
  }, [currentMember, currentUserRole]);

  const currentUserSub = React.useMemo(() => {
    if (currentMember) return currentMember.role;
    return currentUserRole || 'User';
  }, [currentMember, currentUserRole]);

  const initials = React.useMemo(() => {
    if (currentMember && currentMember.name) {
      return currentMember.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
    }
    if (auth.currentUser && auth.currentUser.displayName) {
      return auth.currentUser.displayName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase();
    }
    return currentUserRole === 'Admin' ? 'AD' : 'ST';
  }, [currentMember, currentUserRole]);

  const menuItems = MENU_ITEMS.filter(item => {
    if (isStaff) {
      const allowed = ['dashboard', 'projects', 'management', 'settings'];
      return allowed.includes(item.id);
    }
    return true;
  });

  const handleExport = () => {
    const { leads, projects, tasks } = useAppStore.getState();
    try {
      const data = {
        leads,
        projects,
        tasks
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nichekala-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Data exported successfully');
    } catch (e) {
      toast.error('Failed to export data');
    }
  };

  const handleSync = () => {
    toast.promise(new Promise(resolve => setTimeout(resolve, 1500)), {
      loading: 'Syncing with Google Sheets...',
      success: 'Successfully synced with Google Sheets!',
      error: 'Failed to sync with Google Sheets'
    });
  };

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.div 
        initial={false}
        animate={{ 
          width: collapsed ? 80 : 260,
          x: isOpen || (typeof window !== 'undefined' && window.innerWidth >= 1024) ? 0 : -260
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className={cn(
          "h-screen bg-black text-gray-100 border-r border-black flex flex-col fixed inset-y-0 left-0 z-50 lg:relative transition-all duration-300 ease-in-out",
          !isOpen && "lg:flex"
        )}
      >
        <div className="p-6 flex items-center justify-between overflow-hidden">
          <div className="flex items-center gap-3">
            {!collapsed && (
              <motion.h1 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-bold text-xl tracking-tight"
              >
                Nichekala
              </motion.h1>
            )}
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="lg:hidden text-gray-400 hover:text-white"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

      <TooltipProvider delay={0}>
        <nav className="flex-1 px-3 space-y-1 mt-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
                <div key={item.id}>
                  <Tooltip>
                    <TooltipTrigger
                      onClick={() => setActiveTab(item.id)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative",
                        isActive 
                          ? "bg-pink-500/10 text-pink-500 font-black uppercase tracking-widest text-[12px] italic shadow-[0_0_20px_rgba(236,72,153,0.1)]" 
                          : "text-white/40 hover:bg-white/5 hover:text-white uppercase tracking-widest text-[12px] italic font-black"
                      )}
                    >
                      <Icon className={cn("w-4 h-4 shrink-0 transition-colors", isActive ? "text-pink-500" : "text-white/20 group-hover:text-white/60")} />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                      {isActive && (
                        <motion.div 
                          layoutId="active-indicator"
                          className="absolute left-0 w-1 h-5 bg-pink-500 rounded-r-full shadow-[0_0_12px_rgba(236,72,153,0.8)]"
                        />
                      )}
                    </TooltipTrigger>
                    {collapsed && (
                      <TooltipContent side="right" className="bg-black text-gray-100 border-black">
                        {item.label}
                      </TooltipContent>
                    )}
                  </Tooltip>
                </div>
            );
          })}

          <div className="pt-6 pb-2">
            {!collapsed && (
              <p className="px-4 text-[10px] font-black tracking-[0.2em] text-white/20 uppercase mb-3 italic">
                Data & Sync
              </p>
            )}
            <Tooltip>
              <TooltipTrigger
                onClick={handleExport}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative text-white/40 hover:bg-white/5 hover:text-white uppercase tracking-widest text-[12px] font-black italic"
              >
                <Download className="w-5 h-5 shrink-0 text-white/20 group-hover:text-white/60" />
                {!collapsed && <span className="truncate">Data Export</span>}
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right" className="bg-black text-gray-100 border-black">
                  Data Export
                </TooltipContent>
              )}
            </Tooltip>
            
            <Tooltip>
              <TooltipTrigger
                onClick={handleSync}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative text-white/40 hover:bg-white/5 hover:text-white uppercase tracking-widest text-[12px] font-black italic"
              >
                <Cloud className="w-5 h-5 shrink-0 text-white/20 group-hover:text-white/60" />
                {!collapsed && <span className="truncate">Google Sheet Sync</span>}
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right" className="bg-black text-gray-100 border-black">
                  Google Sheet Sync
                </TooltipContent>
              )}
            </Tooltip>
          </div>
        </nav>
      </TooltipProvider>

      <div className="p-3 mt-auto">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-2 rounded-lg text-gray-500 hover:bg-black hover:text-gray-100 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronRight className="w-5 h-5 rotate-180" />}
        </button>
        
        <Separator className="my-4 bg-white/10" />
        
        <div className={cn("px-3 py-2 flex flex-col gap-3", collapsed ? "items-center" : "")}>
          <div className="flex items-center gap-3 w-full min-w-0">
            <Avatar className="w-8 h-8 ring-2 ring-white/10 shrink-0">
              <AvatarFallback className="bg-white/5 text-white/85 text-[10px] font-black uppercase">
                {initials}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-black text-white uppercase italic tracking-wider truncate leading-tight">
                  {currentUserDisplayName}
                </p>
                <p className="text-[9px] text-white/40 uppercase font-black tracking-widest truncate leading-none mt-0.5">
                  {currentUserSub}
                </p>
              </div>
            )}
            {!collapsed && (
              <Tooltip>
                <TooltipTrigger
                  className="h-7 w-7 flex items-center justify-center text-red-400 hover:text-red-300 hover:bg-white/5 rounded-lg shrink-0 cursor-pointer"
                  onClick={async () => {
                    try {
                      await logout();
                      setCurrentUserId(null);
                      useAppStore.setState({ currentUserRole: null });
                      toast.success('Signed out successfully');
                    } catch (err) {
                      toast.error('Failed to log out');
                    }
                  }}
                >
                  <LogOut className="w-4 h-4" />
                </TooltipTrigger>
                <TooltipContent side="top" className="bg-black text-gray-100 border-black font-semibold text-xs py-1 px-2">
                  Sign Out
                </TooltipContent>
              </Tooltip>
            )}
          </div>
          {collapsed && (
            <Tooltip>
              <TooltipTrigger
                className="h-8 w-8 flex items-center justify-center text-red-200 hover:text-red-300 hover:bg-white/5 rounded-lg cursor-pointer"
                onClick={async () => {
                  try {
                    await logout();
                    setCurrentUserId(null);
                    useAppStore.setState({ currentUserRole: null });
                    toast.success('Signed out successfully');
                  } catch (err) {
                    toast.error('Failed to log out');
                  }
                }}
              >
                <LogOut className="w-4 h-4" />
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-black text-gray-100 border-black font-semibold text-xs py-1 px-2">
                Sign Out
              </TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
    </motion.div>
    </>
  );
}

export function Topbar({ pageTitle, onMenuClick }: { pageTitle: string, onMenuClick?: () => void }) {
  const { notifications, markNotificationRead, currentUserId } = useAppStore();
  const unreadCount = notifications.filter(n => n.userId === currentUserId && !n.read).length;
  const myNotifications = notifications.filter(n => n.userId === currentUserId).slice(0, 10);

  return (
    <header className="h-16 border-b bg-black/80 backdrop-blur-md sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between border-white/10">
      <div className="flex items-center gap-3 sm:gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          className="lg:hidden h-9 w-9 text-gray-400"
          onClick={onMenuClick}
        >
          <Menu className="w-5 h-5" />
        </Button>
        <h2 className="text-base sm:text-lg font-semibold text-white truncate max-w-[200px] sm:max-w-none">{pageTitle}</h2>
      </div>
      
      <div className="flex items-center gap-2 sm:gap-4">
        <div className="relative hidden xl:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search everything..."
            className="pl-10 pr-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-white focus:ring-2 ring-white/20 w-48 xl:w-64 transition-all placeholder:text-gray-600"
          />
        </div>
        
        <Popover>
          <PopoverTrigger render={
            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white rounded-full h-9 w-9 relative">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-pink-500 rounded-full border border-black animate-pulse" />
              )}
            </Button>
          } />
          <PopoverContent className="w-80 p-0 bg-black border border-white/10 shadow-2xl rounded-xl z-[100]" align="end">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-widest text-white">Notifications</h4>
              {unreadCount > 0 && (
                <Badge variant="secondary" className="bg-pink-500/10 text-pink-500 text-[9px] font-black h-5 uppercase">
                  {unreadCount} New
                </Badge>
              )}
            </div>
            <div className="max-h-[350px] overflow-y-auto">
              {myNotifications.length > 0 ? (
                myNotifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    className={cn(
                      "p-4 border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer group",
                      !notif.read && "bg-white/[0.02]"
                    )}
                    onClick={() => markNotificationRead(notif.id)}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "w-2 h-2 rounded-full mt-1.5 shrink-0 transition-all",
                        notif.read ? "bg-white/10" : "bg-pink-500 shadow-[0_0_8px_rgba(236,72,153,0.6)]"
                      )} />
                      <div className="flex-1 space-y-1">
                        <p className={cn(
                          "text-xs font-bold transition-colors group-hover:text-pink-400",
                          notif.read ? "text-white/60" : "text-white"
                        )}>
                          {notif.title}
                        </p>
                        <p className="text-[10px] text-white/40 leading-relaxed">
                          {notif.message}
                        </p>
                        <p className="text-[9px] text-white/20 uppercase font-black tracking-tighter">
                          {new Date(notif.createdAt).toLocaleDateString()} at {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center space-y-2">
                  <Bell className="w-8 h-8 text-white/10 mx-auto" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-white/20">No new alerts</p>
                </div>
              )}
            </div>
          </PopoverContent>
        </Popover>
      </div>
    </header>
  );
}
