import * as React from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Briefcase,
  Calendar,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  User,
  Activity,
  MessageSquare,
  Trash2,
  Pencil,
  Minus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppStore, STAGE_PROCESS_MAP } from '@/stores/useAppStore';
import { Project, ProjectStatus, Lead, Process, Task, TaskStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription,
  DialogClose
} from '@/components/ui/dialog';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { generateProjectPDF } from '@/utils/pdfExports';

const PROJECT_TEMPLATES = {
  'none': { name: 'None (Blank Project)', tasks: [] },
  'web-dev': {
    name: 'Web Development',
    tasks: [
      { title: 'Project Kickoff & Discovery', process: 'Kickoff' },
      { title: 'Sitemap & Information Architecture', process: 'Architecture' },
      { title: 'UI/UX Design Mockups', process: 'Design' },
      { title: 'Frontend Development', process: 'Dev' },
      { title: 'Backend API Integration', process: 'Dev' },
      { title: 'Quality Assurance & Testing', process: 'QA' },
      { title: 'Deployment & Go-Live', process: 'Release' }
    ]
  },
  'branding': {
    name: 'Branding & Design',
    tasks: [
      { title: 'Brand Audit & Research', process: 'Research' },
      { title: 'Brand Personality & Strategy', process: 'Strategy' },
      { title: 'Logo Design Concepts', process: 'Design' },
      { title: 'Typography & Color Palette', process: 'Design' },
      { title: 'Brand Guidelines Document', process: 'Documentation' },
      { title: 'Stationery & Social Media Assets', process: 'Assets' }
    ]
  },
  'marketing': {
    name: 'Marketing Campaign',
    tasks: [
      { title: 'Goal Setting & KPI Definition', process: 'Strategy' },
      { title: 'Target Audience Research', process: 'Research' },
      { title: 'Content Production', process: 'Content' },
      { title: 'Campaign Channel Setup', process: 'Setup' },
      { title: 'Campaign Launch', process: 'Launch' },
      { title: 'Performance Reporting', process: 'Reporting' }
    ]
  }
};

const STATUS_CONFIG: Record<ProjectStatus, { label: string, color: string, icon: any }> = {
  active: { label: 'Active', color: 'bg-pink-500/10 text-pink-400 border-pink-500/20', icon: Clock },
  'on-hold': { label: 'On Hold', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20', icon: AlertCircle },
  completed: { label: 'Completed', color: 'bg-green-500/10 text-green-400 border-green-500/20', icon: CheckCircle2 },
  none: { label: 'None', color: 'bg-gray-500/10 text-gray-400 border-gray-500/20', icon: Minus }
};

export function Projects() {
  const { projects, leads, tasks, members, addProject, updateProject, deleteProject, addTask, updateTask, deleteTask, addLead, addMember, kanbanStages, updateKanbanStage, addKanbanStage, deleteKanbanStage, processes, addProcess, updateProcess, deleteProcess, currentUserRole, currentUserId, activities } = useAppStore();
  const isStaff = currentUserRole === 'Staff';
  const showBudget = !isStaff;
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isNewProjectOpen, setIsNewProjectOpen] = React.useState(false);
  const [selectedClientId, setSelectedClientId] = React.useState<string>('none');
  const [isManualClient, setIsManualClient] = React.useState(false);
  const [selectedManagerId, setSelectedManagerId] = React.useState<string>('none');
  const [isManualManager, setIsManualManager] = React.useState(false);
  const [selectedTemplate, setSelectedTemplate] = React.useState<string>('none');
  const [generateTasks, setGenerateTasks] = React.useState(true);
  const [selectedProjectId, setSelectedProjectId] = React.useState<string | null>(null);
  const selectedProject = projects.find(p => p.id === selectedProjectId) || null;
  const [isEditingProject, setIsEditingProject] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<Task | null>(null);
  const [editingMilestone, setEditingMilestone] = React.useState<{
    projectId: string;
    milestoneId: string;
    stage: string;
    process: string;
    status: string;
    managerId: string;
    dueDate: string;
  } | null>(null);
  const promptedProjects = React.useRef<Set<string>>(new Set());

  React.useEffect(() => {
    projects.forEach(project => {
      if (project.status === 'active') {
        const projectTasks = tasks.filter(t => t.projectId === project.id);
        if (projectTasks.length > 0 && projectTasks.every(t => t.status === 'done')) {
          if (!promptedProjects.current.has(project.id)) {
            promptedProjects.current.add(project.id);
            toast("All tasks completed!", {
              description: `Would you like to mark "${project.name}" as completed?`,
              action: {
                label: "Mark Completed",
                onClick: () => {
                  updateProject(project.id, { status: 'completed', progress: 100 });
                  toast.success(`"${project.name}" marked as completed`);
                }
              },
            });
          }
        }
      }
    });
  }, [tasks, projects, updateProject]);

  const uniqueMembers = React.useMemo(() => {
    const seen = new Set();
    return (members || []).filter(m => {
      if (!m.id || seen.has(m.id) || m.isDeleted) return false;
      seen.add(m.id);
      return true;
    });
  }, [members]);

  const filteredProjects = projects
    .filter(project => 
      (project.name || '').toLowerCase().includes((searchTerm || '').toLowerCase()) ||
      (project.description || '').toLowerCase().includes((searchTerm || '').toLowerCase())
    )
    .sort((a, b) => {
      if (a.status === 'active' && b.status !== 'active') return -1;
      if (a.status !== 'active' && b.status === 'active') return 1;
      return 0;
    });

  const [activeView, setActiveView] = React.useState<'milestones' | 'overview'>('milestones');
  const [isEditingStages, setIsEditingStages] = React.useState(false);
  const [isEditingProcesses, setIsEditingProcesses] = React.useState(false);
  const [isAddTaskOpen, setIsAddTaskOpen] = React.useState(false);

  const handleCreateProject = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const projectId = Math.random().toString(36).substr(2, 9);
    
    const manualClientName = formData.get('clientName') as string;
    const manualManagerName = formData.get('managerName') as string;

    let clientId: string | undefined;
    let managerId: string | undefined;

    // Handle client
    if (manualClientName) {
      // Try to find existing first
      const existingLead = leads.find(l => l.name.toLowerCase() === manualClientName.toLowerCase());
      if (existingLead) {
        clientId = existingLead.id;
      } else {
        clientId = 'lead-' + Math.random().toString(36).substr(2, 5);
        addLead({
          id: clientId,
          name: manualClientName,
          company: 'Manual Client',
          email: '',
          status: 'concept',
          value: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
    }

    // Handle manager
    if (manualManagerName) {
      const existingMember = members.find(m => m.name.toLowerCase() === manualManagerName.toLowerCase());
      if (existingMember) {
        managerId = existingMember.id;
      } else {
        managerId = 'mem-' + Math.random().toString(36).substr(2, 5);
        addMember({
          id: managerId,
          name: manualManagerName,
          role: 'Project Lead',
          avatar: manualManagerName.split(' ').map(n => n[0]).join('').toUpperCase().substr(0, 2),
          email: '',
          phone: '',
          isActive: true,
          isDeleted: false
        });
      }
    }
    
    const newProject: Project = {
      id: projectId,
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      type: 'Architectural Project',
      status: 'active',
      clientId,
      managerId,
      progress: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    addProject(newProject);

    // Add default tasks if needed
    if (generateTasks && selectedTemplate !== 'none') {
      const template = PROJECT_TEMPLATES[selectedTemplate as keyof typeof PROJECT_TEMPLATES];
      template.tasks.forEach(taskTemplate => {
          addTask({
            id: Math.random().toString(36).substr(2, 9),
            title: taskTemplate.title,
            process: taskTemplate.process,
            stage: 'Initial',
            status: 'todo',
            projectId: projectId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
      });
      toast.success(`Project created with ${template.tasks.length} default tasks`);
    } else {
      toast.success('Project created successfully');
    }

    setIsNewProjectOpen(false);
    setSelectedClientId('none');
    setSelectedManagerId('none');
    setIsManualClient(false);
    setIsManualManager(false);
    setSelectedTemplate('none');
    setGenerateTasks(true);
  };

  const activeProjectsCount = projects.filter(p => p.status === 'active').length;
  const completedProjectsCount = projects.filter(p => p.status === 'completed').length;

  const [projectToDelete, setProjectToDelete] = React.useState<Project | null>(null);

  const handleDeleteProject = () => {
    if (projectToDelete) {
      deleteProject(projectToDelete.id);
      setProjectToDelete(null);
      setSelectedProjectId(null);
      toast.success(`Project "${projectToDelete.name}" deleted successfully`);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 max-w-[1240px] mx-auto min-h-[calc(100vh-64px)] overflow-y-auto">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-2 border-b border-white/10">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-black flex items-center gap-3 uppercase italic">
            Projects Portfolio
            <Badge variant="secondary" className="bg-white/5 text-gray-500 rounded-full font-bold">
              {projects.length}
            </Badge>
          </h1>
          <p className="text-gray-500 text-sm font-medium italic">Oversee all architectural ventures and workspace initiatives</p>
        </div>
        
        <div className="flex items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input 
              placeholder="Search projects..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-10 border-white/10 bg-white/5 text-black rounded-lg text-sm shadow-sm placeholder:text-gray-700 italic font-bold"
            />
          </div>
          {!isStaff && (
            <Dialog open={isNewProjectOpen} onOpenChange={setIsNewProjectOpen}>
              <DialogTrigger render={<Button className="bg-white hover:bg-gray-200 text-black rounded-lg gap-2 font-bold px-6 shadow-md shadow-black ml-3 uppercase text-[10px] tracking-widest italic" />}>
                <Plus className="w-4 h-4" />
                Add New Project
              </DialogTrigger>
              <DialogContent className="sm:max-w-md bg-black border border-white/10 shadow-2xl rounded-3xl p-0 overflow-hidden">
                <form onSubmit={handleCreateProject}>
                  <DialogHeader className="mb-8 p-8 pb-0">
                    <DialogTitle className="text-2xl font-black text-white uppercase italic tracking-tighter">Initialize Enterprise</DialogTitle>
                    <DialogDescription className="text-white/40 font-bold italic text-xs">Register new architectural venture in neural core</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-6 py-2 px-8">
                    <div className="grid gap-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/50">Project Identity</label>
                      <Input name="name" placeholder="e.g., Skyline Residence" required className="rounded-xl border-white/10 bg-white/5 px-5 h-12 shadow-sm focus:ring-pink-500/10 placeholder:text-gray-700 font-bold italic text-white" />
                    </div>
                    <div className="grid gap-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/50">Client / Lead Name</label>
                      <Input name="clientName" placeholder="Type name..." required className="rounded-xl border-white/10 bg-white/5 px-5 h-12 shadow-sm focus:ring-pink-500/10 placeholder:text-gray-700 font-bold italic text-white" />
                    </div>
                  </div>
                  <DialogFooter className="mt-10 border-t border-white/10 pt-8 gap-3 px-8 pb-8">
                    <DialogClose render={<Button variant="ghost" className="rounded-xl font-black text-black/40 uppercase text-[10px] tracking-widest italic" />}>ABORT</DialogClose>
                    <Button type="submit" className="bg-white hover:bg-gray-200 text-black rounded-xl h-12 font-black uppercase text-[10px] tracking-widest shadow-xl shadow-black/10 px-8 italic">INITIALIZE</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {/* Projects List View */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {filteredProjects.map((project) => {
            const client = leads.find(l => l.id === project.clientId);
            const manager = members.find(m => m.id === project.managerId);
            
            return (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="group relative bg-white/5 hover:bg-white/10 transition-all rounded-xl p-6 sm:p-10 shadow-sm cursor-pointer border border-white/5 hover:border-white/10"
                onClick={() => setSelectedProjectId(project.id)}
              >
                <div className="flex flex-col lg:flex-row lg:items-center gap-6 lg:gap-12">
                  {/* Icon & Name */}
                  <div className="flex items-center gap-4 min-w-[240px]">
                    <div className="w-12 h-12 rounded-xl bg-pink-500/10 flex items-center justify-center border border-pink-500/20">
                      <Briefcase className="w-6 h-6 text-pink-500" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-black group-hover:text-pink-600 transition-colors uppercase tracking-tight italic">{project.name}</h3>
                      {project.currentStage && (
                        <div className="mt-1 flex flex-col gap-0.5">
                          <p className="text-[10px] font-black text-pink-600 uppercase tracking-widest leading-none">
                            Stage: {project.currentStage}
                          </p>
                          {project.currentProcess && (
                            <p className="text-[10px] font-bold text-gray-500 tracking-wide lowercase italic leading-none mt-0.5">
                              Process: {project.currentProcess}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Client & Manager */}
                  <div className="grid grid-cols-2 lg:flex lg:items-center gap-8 lg:gap-12 flex-1">
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-widest font-black text-gray-400">Client</p>
                      <p className="text-sm font-bold text-gray-700 truncate max-w-[120px]">{client?.name || 'Direct Client'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-widest font-black text-gray-400">Project Lead</p>
                      <div className="flex items-center gap-2">
                        <Avatar className="w-6 h-6 border border-gray-200">
                          <AvatarFallback className="bg-gray-100 text-gray-600 text-[10px] font-bold">
                            {manager?.avatar || '??'}
                          </AvatarFallback>
                        </Avatar>
                        <p className="text-sm font-bold text-gray-700">{manager?.name || 'Unassigned'}</p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-widest font-black text-gray-400">Status</p>
                      <Badge className={cn(
                        "rounded-sm text-[9px] font-black uppercase tracking-widest px-2 py-0.5",
                        project.status === 'active' ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20' :
                        project.status === 'on-hold' ? 'bg-amber-50 text-amber-600 border border-amber-200' :
                        'bg-green-50 text-green-600 border border-green-200'
                      )}>
                        {project.status === 'active' ? 'Working' : project.status === 'on-hold' ? 'In-Process' : project.status === 'completed' ? 'Complete' : 'None'}
                      </Badge>
                    </div>
                  </div>

                  {/* Progress & Info */}
                  <div className="flex flex-col lg:flex-row lg:items-center gap-8 lg:gap-12 flex-1 lg:max-w-md">
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-center text-[10px] uppercase font-black tracking-widest mb-1.5">
                        <span className="text-gray-400">Progress</span>
                        <span className="text-pink-600">{project.progress || 0}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-pink-500/80 rounded-full shadow-[0_0_8px_rgba(236,72,153,0.5)]"
                          initial={{ width: 0 }}
                          animate={{ width: `${project.progress || 0}%` }}
                        />
                      </div>
                    </div>
                    <div className="space-y-1 text-right lg:min-w-[120px]">
                      <p className="text-xl font-black text-black group-hover:text-pink-600 transition-colors uppercase tracking-tight italic">{project.dueDate ? new Date(project.dueDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase() : 'N/A'}</p>
                      <p className="text-[10px] uppercase tracking-widest font-black text-gray-600">Due Date</p>
                    </div>
                    <div className="flex items-center gap-2 lg:ml-4" onClick={(e) => e.stopPropagation()}>
                       <DropdownMenu>
                         <DropdownMenuTrigger
                           render={
                             <Button variant="ghost" size="icon" className="h-10 w-10 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-xl">
                               <MoreHorizontal className="w-5 h-5" />
                             </Button>
                           }
                         />
                         <DropdownMenuContent align="end" className="w-48">
                           <DropdownMenuItem onClick={() => updateProject(project.id, { status: 'active' })}>Set Active</DropdownMenuItem>
                           <DropdownMenuItem onClick={() => updateProject(project.id, { status: 'completed' })}>Set Completed</DropdownMenuItem>
                           <DropdownMenuItem onClick={() => updateProject(project.id, { status: 'on-hold' })}>Set On Hold</DropdownMenuItem>
                           {!isStaff && (
                             <>
                               <Separator className="my-1" />
                               <DropdownMenuItem 
                                 className="text-red-600 focus:text-red-600" 
                                 onClick={() => {
                                   setProjectToDelete(project);
                                 }}
                               >
                                 Delete Project
                               </DropdownMenuItem>
                             </>
                           )}
                         </DropdownMenuContent>
                       </DropdownMenu>
                       <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-900 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>      <Dialog open={!!selectedProjectId} onOpenChange={(open) => {
        if (!open) {
          setSelectedProjectId(null);
          setIsEditingProject(false);
        }
      }}>
        <DialogContent className="sm:max-w-[95vw] max-h-[96vh] overflow-y-auto p-0 border-[#333] bg-[#fdfdfd] rounded-2xl shadow-2xl">
          {selectedProject && (
            <div className="flex flex-col w-full">
              {/* Hero Banner Area */}
              <div className="h-96 relative overflow-hidden bg-[#2a2a2a] rounded-t-2xl">
                {/* Background image placeholder / overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-[#111]/20 to-transparent z-10" />
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-60 grayscale-[0.2]" />
                
                {/* Stats Overlay - Centered in Hero Banner */}
                <div className="absolute top-[80%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 flex flex-wrap gap-8 items-center bg-black/60 backdrop-blur-2xl px-12 py-8 rounded-3xl border border-white/20 shadow-2xl justify-center group transition-all duration-500 w-fit max-w-[90%]">
                    <div className="text-center space-y-1">
                      <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em]">Overall Progress</p>
                      {isEditingProject ? (
                        <div className="flex items-center justify-center gap-1">
                          <Input 
                            type="number" 
                            min="0" 
                            max="100"
                            value={selectedProject.progress ?? ''}
                            placeholder="0"
                            className="h-8 text-sm font-black w-20 bg-white/10 border-white/20 text-white"
                            onChange={(e) => {
                              const val = parseInt(e.target.value);
                              updateProject(selectedProject.id, { progress: isNaN(val) ? 0 : Math.min(100, Math.max(0, val)) });
                            }}
                          />
                          <span className="text-sm font-black text-white">%</span>
                        </div>
                      ) : (
                        <p className="text-3xl font-black text-white">{selectedProject.progress || 0}%</p>
                      )}
                      <div className="h-1.5 w-32 bg-white/10 rounded-full mx-auto mt-2 overflow-hidden">
                        <div className="h-full bg-pink-500 rounded-full shadow-[0_0_10px_rgba(236,72,153,0.5)]" style={{ width: `${selectedProject.progress || 0}%` }} />
                      </div>
                    </div>

                    <div className="text-center space-y-1">
                      <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em]">Current Budget</p>
                      {showBudget ? (isEditingProject ? (
                        <div className="flex items-center justify-center gap-1">
                          <span className="text-sm font-black text-white">₹</span>
                          <Input 
                            type="number" 
                            value={selectedProject.budget ?? ''}
                            placeholder="0"
                            className="h-8 text-sm font-black w-24 bg-white/10 border-white/20 text-white"
                            onChange={(e) => updateProject(selectedProject.id, { budget: parseInt(e.target.value) || 0 })}
                          />
                        </div>
                      ) : (
                        <p className="text-3xl font-black text-white">₹{(selectedProject.budget || 0).toLocaleString('en-IN')}</p>
                      )) : <p className="text-3xl font-black text-white/20">—</p>}
                    </div>
                    
                    <div className="text-center space-y-1">
                      <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em]">Est. Completion</p>
                      {isEditingProject ? (
                        <Input 
                          type="date" 
                          min={new Date().toISOString().split('T')[0]}
                          value={selectedProject.dueDate ?? ''}
                          className="h-8 text-xs font-black bg-white/10 border-white/20 text-white"
                          onChange={(e) => updateProject(selectedProject.id, { dueDate: e.target.value })}
                        />
                      ) : (
                        <p className="text-3xl font-black text-white">{selectedProject.dueDate ? new Date(selectedProject.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}</p>
                      )}
                    </div>
                </div>

                {/* Main Content Column */}

                <div className="absolute bottom-0 left-0 right-0 p-8 z-20 flex justify-between items-end">
                   <div className="space-y-2">
                      <div className="flex items-center gap-3">
                       {isEditingProject ? (
                         <div className="flex flex-col gap-2 w-full">
                           <div className="flex gap-2">
                             {['active', 'on-hold', 'completed'].map((status) => (
                               <Badge 
                                 key={status}
                                 className={cn(
                                   "rounded-sm font-black uppercase text-[10px] tracking-widest px-2 py-0.5 cursor-pointer",
                                   status === 'active' ? 'bg-pink-600/20 text-pink-400 border border-pink-500/30' :
                                   status === 'on-hold' ? 'bg-amber-600/20 text-amber-400 border border-amber-500/30' :
                                   'bg-green-600/20 text-green-400 border border-green-500/30',
                                   selectedProject.status === status && "ring-2 ring-white/50"
                                 )}
                                 onClick={() => updateProject(selectedProject.id, { status: status as any })}
                               >
                                 {status === 'active' ? 'Active' : status === 'on-hold' ? 'On Hold' : 'Completed'}
                               </Badge>
                             ))}
                           </div>
                         </div>
                       ) : (
                         <>
                           <Badge className="bg-pink-600/20 text-pink-400 border border-pink-500/30 rounded-sm font-black uppercase text-[10px] tracking-widest px-2 py-0.5">
                             {selectedProject.status === 'active' ? 'Active' : selectedProject.status === 'on-hold' ? 'On Hold' : selectedProject.status === 'completed' ? 'Completed' : 'None'}
                           </Badge>
                         </>
                       )}
                      </div>
                      {isEditingProject ? (
                        <Input 
                           value={selectedProject.name ?? ''}
                           className="text-4xl font-extrabold text-white tracking-tighter uppercase leading-none bg-transparent border-white/20 h-14 focus:bg-white/10"
                           onChange={(e) => updateProject(selectedProject.id, { name: e.target.value })}
                        />
                      ) : (
                        <h2 className="text-4xl font-extrabold text-white tracking-tighter uppercase leading-none">{selectedProject.name}</h2>
                      )}
                      <p className="text-gray-400 text-sm font-medium flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Initiated on {new Date(selectedProject.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                   </div>
                   <div className="flex items-center gap-3">
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur-md font-bold text-xs uppercase" 
                        onClick={() => setIsEditingProject(!isEditingProject)}
                      >
                         {isEditingProject ? 'Done Editing' : 'Edit Project'}
                      </Button>
                      {!isStaff && (
                        <Button 
                          variant="destructive" 
                          className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase shadow-lg shadow-red-900/20"
                          onClick={() => {
                            setProjectToDelete(selectedProject);
                          }}
                        >
                           Delete
                        </Button>
                      )}
                      <Button 
                        className="bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs uppercase"
                        onClick={() => generateProjectPDF(selectedProject, tasks, members, activities, leads)}
                      >
                         Export PDF
                      </Button>
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 min-h-[600px] w-full">
                {/* Main Content Column */}
                <div className="lg:col-span-9 p-8 sm:p-12 lg:px-12 space-y-12 border-r border-gray-100 flex flex-col items-center">
                  <div className="w-full max-w-[900px] space-y-12">
                    {/* Milestone Tracking Section */}
                    <div className="border-t border-gray-100 pt-6 mt-4 space-y-10">
                       {/* Dynamic Stage, Process, Status, Staff and Due Date Row */}
                       <div className="space-y-10 pt-2">
                         {/* TOP SECTION: MILESTONE STAGE & PROCESS */}
                                                      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-3 gap-4 mb-4">
                               <div className="flex items-center gap-3">
                                 <h3 className="text-[12px] font-black text-[#111] uppercase tracking-[0.25em]">Draft Milestone Stage & Process</h3>
                                 {isEditingProject && selectedProject.currentStage && selectedProject.currentProcess && (
                                    <Button
                                       type="button"
                                       size="sm"
                                       variant="outline"
                                       className="h-8 text-[10px] font-black uppercase text-pink-700 hover:text-white border-pink-200 hover:bg-pink-600 bg-pink-50 rounded-lg cursor-pointer px-4"
                                       onClick={() => {
                                         const mList = selectedProject.addedMilestones || [];
                                         const stage = selectedProject.currentStage || '';
                                         const process = selectedProject.currentProcess || '';
                                         if (mList.some(item => item.stage === stage && item.process === process)) {
                                           toast.error("This milestone stage and process combo is already drafted!");
                                           return;
                                         }
                                         updateProject(selectedProject.id, {
                                           addedMilestones: [...mList, { 
                                             id: 'm-' + Math.random().toString(36).substr(2, 5), 
                                             stage, 
                                             process,
                                             status: selectedProject.status,
                                             managerId: selectedProject.managerId,
                                             dueDate: selectedProject.milestoneDueDate
                                           }]
                                         });
                                         toast.success("Milestone custom pair added to draft!");
                                       }}
                                    >
                                       <Plus className="w-3" /> Add Current Pair
                                    </Button>
                                 )}
                               </div>
                               {isEditingProject && (selectedProject.currentStage || selectedProject.currentProcess) && (
                                 <Button 
                                   variant="ghost" 
                                   size="sm" 
                                   type="button"
                                   onClick={() => {
                                     updateProject(selectedProject.id, { 
                                       currentStage: '', 
                                       currentProcess: '',
                                       status: 'active',
                                       managerId: '',
                                       milestoneDueDate: ''
                                     });
                                     toast.success("Milestone Stage & Process reset successfully");
                                   }}
                                   className="text-red-500 hover:text-red-700 font-extrabold text-[10px] tracking-widest uppercase hover:bg-red-50 py-1 h-7 border border-red-100 rounded-lg px-2"
                                 >
                                   Delete Stage & Process
                                 </Button>
                               )}
                            </div>
                            <div className="border border-pink-100 bg-pink-50/50 rounded-xl p-4 shadow-sm">
                               {isEditingProject ? (
                                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
                                      {/* 1. Active Stage Selector */}
                                     <div className="md:col-span-2 space-y-1.5">
                                        <label className="text-[9px] font-black text-pink-600 uppercase tracking-widest block">Active Stage</label>
                                        <Select 
                                          value={selectedProject.currentStage || 'none'} 
                                          onValueChange={(val) => {
                                            if (val === 'none') { 
                                              updateProject(selectedProject.id, { currentStage: '', currentProcess: '' }); 
                                              toast.success("Milestone Stage cleared"); 
                                              return; 
                                            }
                                            const processesForStage = STAGE_PROCESS_MAP[val] || [];
                                            const nextProcess = processesForStage[0] || '';
                                            updateProject(selectedProject.id, { 
                                              currentStage: val,
                                              currentProcess: nextProcess
                                            });
                                            toast.success(`Stage changed to: ${val}`);
                                          }}
                                        >
                                          <SelectTrigger className="h-9 text-xs font-bold border-gray-200 bg-white text-gray-900 rounded-lg">
                                            <SelectValue placeholder="Select Stage" />
                                          </SelectTrigger>
                                          <SelectContent className="bg-white text-black border-gray-200 font-bold z-50">
                                            <SelectItem value="none" className="text-xs font-bold text-red-500 uppercase cursor-pointer hover:bg-red-50">None (Delete Stage)</SelectItem>
                                            {Object.keys(STAGE_PROCESS_MAP).map(stage => (
                                              <SelectItem key={stage} value={stage} className="text-xs font-bold text-black uppercase cursor-pointer hover:bg-pink-50">{stage}</SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                     </div>

                                      {/* 2. Current Process Selector */}
                                     <div className="md:col-span-3 space-y-1.5">
                                        <label className="text-[10px] font-black text-pink-600 uppercase tracking-widest block">Current Process</label>
                                        <Select 
                                          value={selectedProject.currentProcess || 'none'} 
                                          onValueChange={(val) => {
                                            if (val === 'none') { 
                                              updateProject(selectedProject.id, { currentProcess: '' }); 
                                              toast.success("Process cleared"); 
                                              return; 
                                            } 
                                            updateProject(selectedProject.id, { 
                                              currentProcess: val,
                                            });
                                            toast.success(`Process changed to: ${val}`);
                                          }}
                                          disabled={!selectedProject.currentStage}
                                        >
                                          <SelectTrigger className="h-10 text-xs font-bold border-gray-200 bg-white text-gray-900 rounded-lg shadow-sm">
                                            <SelectValue placeholder={selectedProject.currentStage ? "Select Process" : "Choose stage"} />
                                          </SelectTrigger>
                                          <SelectContent className="bg-white text-black border-gray-200 font-bold z-50">
                                            <SelectItem value="none" className="text-xs font-medium text-red-500 cursor-pointer hover:bg-red-50">None (Delete Process)</SelectItem>
                                            {selectedProject.currentStage && STAGE_PROCESS_MAP[selectedProject.currentStage]?.map(proc => (
                                              <SelectItem key={proc} value={proc} className="text-xs font-medium text-black cursor-pointer hover:bg-pink-50">{proc}</SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                      </div>

                                       {/* 3. Status Selector */}
                                      <div className="md:col-span-2 space-y-1.5">
                                        <label className="text-[10px] font-black text-pink-600 uppercase tracking-widest block">Status</label>
                                        <Select 
                                          value={selectedProject.draftStatus || 'active'} 
                                          onValueChange={(val) => {
                                            updateProject(selectedProject.id, { draftStatus: val as any });
                                            toast.success(`Draft status updated to: ${val === 'active' ? 'Active' : val === 'on-hold' ? 'On Hold' : val === 'none' ? 'None' : 'Completed'}`);
                                          }}
                                        >
                                         <SelectTrigger className="h-10 text-xs font-bold border-gray-200 bg-white text-gray-900 rounded-lg shadow-sm">
                                            <SelectValue placeholder="Status" />
                                          </SelectTrigger>
                                          <SelectContent className="bg-white text-black border-gray-200 font-bold z-50">
                                            <SelectItem value="none" className="text-xs font-bold text-red-500 uppercase cursor-pointer hover:bg-pink-50">None</SelectItem>
                                            <SelectItem value="active" className="text-xs font-bold text-black uppercase cursor-pointer hover:bg-pink-50">Active</SelectItem>
                                            <SelectItem value="on-hold" className="text-xs font-bold text-black uppercase cursor-pointer hover:bg-pink-50">On Hold</SelectItem>
                                            <SelectItem value="completed" className="text-xs font-bold text-black uppercase cursor-pointer hover:bg-pink-50">Completed</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>
                                      
                                      {/* 4. Assigned Staff Selector */}
                                     <div className="md:col-span-3 space-y-1.5">
                                        <label className="text-[10px] font-black text-pink-600 uppercase tracking-widest block font-bold">Assigned Staff</label>
                                        <Select 
                                          value={selectedProject.draftManagerId || 'none'} 
                                          onValueChange={(val) => {
                                            updateProject(selectedProject.id, { draftManagerId: val === 'none' ? '' : val });
                                            toast.success(val === 'none' ? "Draft staff unassigned" : "Draft staff assigned successfully.");
                                          }}
                                        >
                                          <SelectTrigger className="h-10 text-xs font-bold border-gray-200 bg-white text-gray-900 rounded-lg shadow-sm">
                                            <SelectValue placeholder="Assign Staff">
                                              {members.find(m => m.id === selectedProject.draftManagerId)?.name || 'None (Unassigned)'}
                                            </SelectValue>
                                          </SelectTrigger>
                                          <SelectContent className="bg-white text-black border-gray-200 font-bold z-50">
                                            <SelectItem value="none" className="text-xs font-bold text-red-500 uppercase cursor-pointer hover:bg-pink-50">None (Unassigned)</SelectItem>
                                            {uniqueMembers.map(member => (
                                              <SelectItem key={member.id} value={member.id} className="text-xs font-bold text-black cursor-pointer hover:bg-pink-50">
                                                {member.name}
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                      </div>
                                      
                                      {/* 5. Due Date Picker */}
                                     <div className="md:col-span-2 space-y-1.5">
                                        <label className="text-[10px] font-black text-pink-600 uppercase tracking-widest block italic font-bold">Due Date</label>
                                        <div className="flex gap-2">
                                          <Input 
                                            type="date" 
                                            value={selectedProject.draftDueDate || ''}
                                            className="h-10 text-xs font-semibold border-gray-200 bg-white text-gray-900 rounded-lg focus:ring-2 ring-pink-500/20 w-full"
                                            onChange={(e) => updateProject(selectedProject.id, { draftDueDate: e.target.value })}
                                          />
                                          <Button 
                                            type="button"
                                            size="icon"
                                            className="h-10 w-10 shrink-0 bg-pink-600 hover:bg-pink-700 text-white rounded-lg shadow-md"
                                            onClick={() => {
                                              const mList = selectedProject.addedMilestones || [];
                                              const stage = selectedProject.currentStage || '';
                                              const process = selectedProject.currentProcess || '';
                                              if (!stage || !process) {
                                                toast.error("Please select stage and process first");
                                                return;
                                              }
                                              if (mList.some(item => item.stage === stage && item.process === process)) {
                                                toast.error("This milestone stage and process combo is already drafted!");
                                                return;
                                              }
                                              updateProject(selectedProject.id, {
                                                addedMilestones: [...mList, { 
                                                  id: 'm-' + Math.random().toString(36).substr(2, 5), 
                                                  stage, 
                                                  process,
                                                  status: selectedProject.draftStatus || 'active',
                                                  managerId: selectedProject.draftManagerId || '',
                                                  dueDate: selectedProject.draftDueDate || ''
                                                }]
                                              });
                                              toast.success("Milestone custom pair added to draft!");
                                            }}
                                          >
                                            <Plus className="w-4 h-4" />
                                          </Button>
                                        </div>
                                      </div>
                                   </div>
                                ) : (
                                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-start">
                                     {/* Read-Only mode / visual representation cards */}
                                     <div className="space-y-0.5">
                                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">Active Stage</span>
                                        <p className="text-xs font-black text-gray-900 uppercase truncate">{selectedProject.currentStage || 'None'}</p>
                                     </div>
                                     <div className="space-y-0.5">
                                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">Current Process</span>
                                        <p className="text-xs font-bold text-pink-600 truncate">{selectedProject.currentProcess || 'Awaiting selection'}</p>
                                     </div>
                                     <div className="space-y-0.5">
                                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">Status</span>
                                        <div>
                                           <Badge className={cn(
                                             "rounded-sm text-[9px] font-black uppercase tracking-widest px-2 py-0.5",
                                             (selectedProject.draftStatus || 'active') === 'active' ? 'bg-pink-500/10 text-pink-600 border border-pink-500/20' :
                                             (selectedProject.draftStatus || 'active') === 'on-hold' ? 'bg-amber-50 text-amber-600 border border-amber-200' :
                                             'bg-green-50 text-green-600 border border-green-200'
                                           )}>
                                             {(selectedProject.draftStatus || 'active') === 'active' ? 'Active' : (selectedProject.draftStatus || 'active') === 'on-hold' ? 'On Hold' : (selectedProject.draftStatus || 'active') === 'completed' ? 'Completed' : 'None'}
                                           </Badge>
                                        </div>
                                     </div>
                                     <div className="space-y-0.5">
                                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">Assigned Staff</span>
                                        <p className="text-xs font-bold text-gray-700 truncate">{members.find(m => m.id === selectedProject.draftManagerId)?.name || 'Unassigned'}</p>
                                     </div>
                                     <div className="space-y-0.5">
                                        <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">Due Date</span>
                                        <p className="text-xs font-bold text-gray-700 truncate">{selectedProject.draftDueDate ? new Date(selectedProject.draftDueDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'}) : 'N/A'}</p>
                                     </div>
                                  </div>
                               )}
                            </div>
                         </div>

                         {/* BOTTOM SECTION: MILESTONE ITEMS LIST */}
                         <div className="space-y-3">
                            <div className="flex items-center justify-between border-b pb-2">
                               <h3 className="text-[11px] font-black text-[#111] uppercase tracking-[0.2em] flex items-center gap-1.5">
                                  <span>{isEditingProject ? "Milestone Stage & Process" : "Active Milestone Journey List"}</span>
                                  <Badge className="bg-pink-100/70 text-pink-700 border-none font-bold text-[8px] px-1.5 py-0.5 rounded-sm uppercase">
                                     {(selectedProject.addedMilestones || []).length} {isEditingProject ? "items" : "milestones"}
                                  </Badge>
                               </h3>
                            </div>

                            <div className="border border-pink-100 bg-pink-50/50 rounded-xl p-4 shadow-sm">
                               {(selectedProject.addedMilestones || []).length === 0 ? (
                                   <div className="text-center py-5 bg-white/40 border border-dashed border-pink-200/50 rounded-xl">
                                      <p className="text-xs text-gray-400 font-bold">{isEditingProject ? 'No drafted milestone items. Select an Active Stage, Current Process, Status, Assigned Staff and Due Date above, then click "+ Add Current Pair" to add it to the tracking list.' : 'No active milestone journey items defined yet. Edit project to build your workflow history.'}</p>
                                   </div>
                               ) : (
                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full py-4">
                                      {(selectedProject.addedMilestones || []).map((milestone) => (
                                         <div key={milestone.id} className="bg-white px-8 py-6 pb-8 rounded-xl border border-gray-150 transition-colors hover:border-pink-300 shadow-sm text-left flex flex-col justify-between min-h-[140px] gap-4 relative group">
                                            <div className="flex items-start justify-between gap-2">
                                               <div className="flex items-center gap-1">
                                                  {isEditingProject && <Badge className="bg-pink-100/70 text-pink-700 border-none font-bold text-[8px] px-1 rounded-sm uppercase mr-1">Draft</Badge>}
                                                  <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider mr-1">STAGE</span>
                                                  <span className="text-xs font-black text-gray-900 uppercase tracking-widest flex items-center gap-1">
                                                     {milestone.stage} 
                                                     <span className="text-pink-600 font-extrabold text-[10px]">→</span>
                                                  </span>
                                               </div>

                                               {isEditingProject && (
                                                  <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                                     <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-7 w-7 text-pink-500 hover:text-pink-700 hover:bg-pink-50 rounded-md cursor-pointer transition-colors"
                                                        onClick={() => {
                                                          setEditingMilestone({
                                                            projectId: selectedProject.id,
                                                            milestoneId: milestone.id,
                                                            stage: milestone.stage,
                                                            process: milestone.process,
                                                            status: milestone.status || selectedProject.status || 'active',
                                                            managerId: milestone.managerId || selectedProject.managerId || '',
                                                            dueDate: milestone.dueDate || selectedProject.dueDate || ''
                                                          });
                                                        }}
                                                     >
                                                        <Pencil className="w-3.5 h-3.5" />
                                                     </Button>
                                                     <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-7 w-7 text-red-400 hover:text-red-700 hover:bg-red-50 rounded-md cursor-pointer transition-colors"
                                                        onClick={() => {
                                                          const updated = (selectedProject.addedMilestones || []).filter(item => item.id !== milestone.id);
                                                          updateProject(selectedProject.id, { addedMilestones: updated });
                                                          toast.success("Milestone removed");
                                                        }}
                                                     >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                     </Button>
                                                  </div>
                                               )}
                                            </div>

                                            <h4 className="text-sm font-extrabold text-pink-600 leading-snug tracking-tight">
                                               {milestone.process}
                                            </h4>

                                            <div className="pt-2 border-t border-gray-100/60 font-bold space-y-1">
                                               <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-gray-500">
                                                  <div className="flex items-center gap-1">
                                                     <span className="text-gray-400 font-black uppercase text-[8px] tracking-wider">STATUS:</span>
                                                     <span className={cn(
                                                       "font-extrabold uppercase text-[9px]",
                                                       (milestone.status || selectedProject.status) === 'active' ? 'text-pink-600' :
                                                       (milestone.status || selectedProject.status) === 'on-hold' ? 'text-amber-500' :
                                                       'text-green-600'
                                                     )}>
                                                        {(milestone.status || selectedProject.status) === 'active' ? 'ACTIVE' : (milestone.status || selectedProject.status) === 'on-hold' ? 'ON HOLD' : (milestone.status || selectedProject.status) === 'completed' ? 'COMPLETED' : 'NONE'}
                                                     </span>
                                                  </div>
                                                  <div className="flex items-center gap-1">
                                                     <span className="text-gray-400 font-black uppercase text-[8px] tracking-wider">STAFF:</span>
                                                     <span className="font-extrabold text-gray-700">{members.find(m => m.id === (milestone.managerId || selectedProject.managerId))?.name || 'Unassigned'}</span>
                                                  </div>
                                               </div>
                                               <div className="flex items-center gap-1 text-[10px] text-gray-500">
                                                  <span className="text-gray-400 font-black uppercase text-[8px] tracking-wider">DUE:</span>
                                                  <span className="font-extrabold text-gray-700">
                                                     {(milestone.dueDate || selectedProject.dueDate) ? new Date(milestone.dueDate || selectedProject.dueDate!).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'}) : 'N/A'}
                                                  </span>
                                               </div>
                                            </div>
                                         </div>
                                      ))}
                                   </div>
                               )}
                            </div>
                         </div>
                     </div>

                   </div>
                </div>



                <div className="lg:col-span-3 bg-[#f8f9fa] p-8 lg:p-12 space-y-12">
                  {/* Client Info */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b pb-1.5">
                      <h3 className="text-[10px] font-black text-[#111] uppercase tracking-[0.2em]">Primary Client</h3>
                    </div>
                    {isEditingProject ? (
                      <div className="flex flex-col gap-1.5">
                        <Input 
                          placeholder="Type Client Name..." 
                          defaultValue={leads.find(l => l.id === selectedProject.clientId)?.name || ''}
                          className="h-8 text-xs font-bold text-black border-gray-300 focus:ring-pink-500/20 rounded-lg"
                          onBlur={(e) => {
                            const name = e.target.value.trim();
                            const currentClient = leads.find(l => l.id === selectedProject.clientId);
                            if (name && name !== currentClient?.name) {
                              const existingLead = leads.find(l => l.name.toLowerCase() === name.toLowerCase());
                              if (existingLead) {
                                updateProject(selectedProject.id, { clientId: existingLead.id });
                                toast.success(`Assigned existing client: ${existingLead.name}`);
                              } else {
                                const id = 'lead-' + Math.random().toString(36).substr(2, 5);
                                addLead({
                                  id,
                                  name,
                                  company: 'Added via Project',
                                  email: '',
                                  status: 'concept',
                                  value: 0,
                                  createdAt: new Date().toISOString(),
                                  updatedAt: new Date().toISOString()
                                });
                                updateProject(selectedProject.id, { clientId: id });
                                toast.success(`New client ${name} created`);
                              }
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              (e.target as HTMLInputElement).blur();
                            }
                          }}
                        />
                      </div>
                    ) : ( 
                      (() => {
                        const client = leads.find(l => l.id === selectedProject.clientId);
                        return client ? (
                          <div className="flex items-start gap-3">
                            <Avatar className="w-10 h-10 rounded-lg border border-gray-200 shadow-sm">
                              <AvatarFallback className="bg-pink-600 text-white font-bold text-xs">{client.name.split(' ').map(n=>n[0]).join('').toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-bold text-black">{client.name}</p>
                              <p className="text-[10px] font-bold text-gray-400 italic uppercase tracking-wider">{client.company || 'Direct Client'}</p>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[10px] font-bold text-gray-400 italic uppercase">No client assigned.</p>
                        );
                      })()
                    )}
                  </div>

                  {/* Project Lead */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b pb-1.5">
                       <h3 className="text-[10px] font-black text-[#111] uppercase tracking-[0.2em]">Project Lead</h3>
                    </div>
                     {isEditingProject ? (
                       <div className="flex flex-col gap-1.5">
                         <Input 
                          placeholder="Type Project Lead Name..." 
                          value={selectedProject.projectLead || ''}
                          className="h-8 text-xs font-bold text-black border-gray-300 focus:ring-pink-500/20 rounded-lg"
                          onChange={(e) => updateProject(selectedProject.id, { projectLead: e.target.value })}
                        />
                       </div>
                    ) : (
                      <p className="text-sm font-bold text-black">{selectedProject.projectLead || 'No project lead assigned.'}</p>
                    )}
                  </div>

                  {/* Assigned Team */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b pb-2">
                      <h3 className="text-[11px] font-black text-[#111] uppercase tracking-[0.2em]">Assigned Personnel</h3>
                      {isEditingProject && (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button variant="ghost" size="icon" className="h-4 w-4 text-pink-600 hover:text-pink-700">
                                <Plus className="w-4 h-4" />
                              </Button>
                            }
                          />
                          <DropdownMenuContent align="end" className="w-48">
                            <div className="p-2 pb-1">
                               <Input 
                                 placeholder="Add manual name..." 
                                 className="h-7 text-[10px] font-bold"
                                 onKeyDown={(e) => {
                                   if (e.key === 'Enter') {
                                     const name = (e.target as HTMLInputElement).value;
                                     if (name) {
                                       const id = Math.random().toString(36).substr(2, 9);
                                       addMember({
                                         id,
                                         name,
                                         role: 'Team Member',
                                         avatar: name.charAt(0).toUpperCase(),
                                         email: '',
                                         phone: '',
                                          isActive: true,
                                         isDeleted: false
                                       });
                                       const currentIds = selectedProject.teamMemberIds || [];
                                       updateProject(selectedProject.id, { teamMemberIds: [...currentIds, id] });
                                       (e.target as HTMLInputElement).value = '';
                                     }
                                   }
                                 }}
                               />
                            </div>
                            <Separator className="my-1" />
                            {uniqueMembers.map(member => (
                              <DropdownMenuItem 
                                key={member.id}
                                onClick={() => {
                                  const currentIds = selectedProject.teamMemberIds || [];
                                  if (currentIds.includes(member.id)) {
                                    updateProject(selectedProject.id, { 
                                      teamMemberIds: currentIds.filter(id => id !== member.id) 
                                    });
                                  } else {
                                    updateProject(selectedProject.id, { 
                                      teamMemberIds: [...currentIds, member.id] 
                                    });
                                  }
                                }}
                              >
                                {member.name} {selectedProject.teamMemberIds?.includes(member.id) ? '✓' : ''}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                    <div className="space-y-3">
                        {(selectedProject.teamMemberIds || []).length > 0 ? (
                          members.filter(m => selectedProject.teamMemberIds?.includes(m.id)).map(member => (
                            <div key={member.id} className="flex items-center justify-between group/member">
                              <div className="flex items-center gap-3">
                                 <Avatar className="w-8 h-8 border border-white shadow-sm">
                                  <AvatarFallback className="bg-pink-500/20 text-pink-400 text-[10px] font-black italic">{member.avatar}</AvatarFallback>
                                 </Avatar>
                                 <div>
                                    <p className="text-[11px] font-bold text-[#111]">{member.name}</p>
                                    <p className="text-[9px] uppercase font-black text-gray-400 tracking-tighter">{member.role}</p>
                                 </div>
                              </div>
                              {isEditingProject && (
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-6 w-6 text-gray-300 hover:text-red-500 opacity-0 group-hover/member:opacity-100 transition-opacity"
                                  onClick={() => {
                                    updateProject(selectedProject.id, { 
                                      teamMemberIds: selectedProject.teamMemberIds?.filter(id => id !== member.id) 
                                    });
                                  }}
                                >
                                  <Plus className="w-3 h-3 rotate-45" />
                                </Button>
                              )}
                            </div>
                          ))
                        ) : (
                          <p className="text-[10px] font-medium text-gray-400 italic">No personnel assigned to this project.</p>
                        )}
                    </div>
                  </div>

                  </div>
                </div>

                {/* Project Brief Section - Full Width at Bottom */}
                <div className="bg-white border-t border-gray-100 p-8 sm:p-12 lg:p-24 w-full">
                  <div className="max-w-6xl mx-auto space-y-12">
                    <div className="flex items-center justify-between border-b border-pink-100/50 pb-6">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-pink-500 rounded-2xl shadow-xl">
                          <Briefcase className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-black text-[#111] uppercase tracking-[0.3em] italic">Project Brief & Objectives</h3>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-[0.2em] mt-1.5">Deep context and foundational goals</p>
                        </div>
                      </div>
                      {!isEditingProject && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-pink-600 font-black text-[10px] uppercase hover:bg-pink-50 h-10 px-6 rounded-xl border border-pink-100/50 tracking-widest italic"
                          onClick={() => setIsEditingProject(true)}
                        >
                          Revise Brief
                        </Button>
                      )}
                    </div>
                    
                    {isEditingProject ? (
                      <div className="space-y-6">
                        <div className="relative">
                          <textarea 
                            value={selectedProject.description || ''}
                            className="w-full p-12 text-lg text-black leading-[1.8] bg-gray-50/30 rounded-[2rem] border-2 border-pink-100 min-h-[350px] outline-none focus:border-pink-500/50 focus:ring-8 ring-pink-500/5 transition-all font-medium placeholder:text-gray-300 italic shadow-inner"
                            onChange={(e) => updateProject(selectedProject.id, { description: e.target.value })}
                            placeholder="Detail your project objectives, scope, and specific requirements here..."
                          />
                        </div>
                        <div className="flex gap-4 justify-end">
                          <Button 
                            variant="outline" 
                            type="button" 
                            className="bg-white border-gray-200 text-gray-500 hover:bg-gray-50 font-black text-[12px] uppercase px-12 h-14 tracking-[0.2em] italic rounded-2xl shadow-sm transition-all"
                            onClick={() => setIsEditingProject(false)}
                          >
                            Cancel
                          </Button>
                          <Button 
                            type="button" 
                            className="bg-black hover:bg-gray-900 text-white font-black text-[12px] uppercase px-16 h-14 shadow-2xl tracking-[0.2em] italic rounded-2xl transition-all hover:scale-[1.02] active:scale-95"
                            onClick={() => {
                              setIsEditingProject(false);
                              toast.success("Project Brief has been successfully documented.");
                            }}
                          >
                            Commit & Save Brief
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="relative group max-w-5xl">
                        <div className="absolute -inset-4 bg-gradient-to-r from-pink-500/10 to-amber-500/10 rounded-[3rem] blur-2xl opacity-0 group-hover:opacity-100 transition duration-1000"></div>
                        <div className="relative text-lg text-gray-800 leading-[2] italic border border-pink-100/20 bg-white p-14 rounded-[2.5rem] font-medium shadow-sm hover:shadow-2xl transition-all duration-700">
                          <div className="absolute top-10 right-10 opacity-5 grayscale">
                            <MessageSquare className="w-32 h-32 text-pink-500" />
                          </div>
                          <span className="text-pink-500 text-7xl leading-none font-serif absolute -top-4 left-8 opacity-30 select-none">“</span>
                          <div className="px-8 relative z-10">
                            {selectedProject.description || "Detailed project definition and objectives have not been provided for this venture yet. This space is reserved for a comprehensive mission statement."}
                          </div>
                          <span className="text-pink-500 text-7xl leading-none font-serif absolute -bottom-16 right-16 rotate-180 opacity-30 select-none">“</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!projectToDelete} onOpenChange={(open) => !open && setProjectToDelete(null)}>
        <DialogContent className="bg-white border-gray-200 sm:max-w-md rounded-2xl p-0 overflow-hidden shadow-2xl">
          <div className="p-8 space-y-6">
            <div className="w-16 h-16 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-8 h-8 text-red-500" />
            </div>
            <div className="text-center space-y-2">
              <DialogTitle className="text-xl font-black text-black uppercase italic tracking-tighter">Confirm Elimination</DialogTitle>
              <DialogDescription className="text-gray-500 font-bold italic text-xs">
                Are you absolutely sure you want to delete <span className="text-red-600 font-black">"{projectToDelete?.name}"</span>? 
                This action is irreversible and all associated data will be purged.
              </DialogDescription>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button 
                variant="ghost" 
                className="flex-1 rounded-xl font-black text-gray-400 uppercase text-[10px] tracking-widest italic h-12"
                onClick={() => setProjectToDelete(null)}
              >
                Cancel
              </Button>
              <Button 
                variant="destructive"
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl uppercase text-[10px] tracking-widest h-12 italic shadow-lg shadow-red-900/20"
                onClick={handleDeleteProject}
              >
                Eliminate Venture
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Task Dialog */}
      <Dialog open={!!editingTask} onOpenChange={(open) => !open && setEditingTask(null)}>
        <DialogContent key={editingTask?.id || 'none'} className="sm:max-w-md">
          {editingTask && (
            <form onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const title = fd.get('title') as string;
              const status = fd.get('status') as TaskStatus;
              
              // Dependency Check
              if ((status === 'in-progress' || status === 'done') && editingTask.dependencies && editingTask.dependencies.length > 0) {
                const unmetDependencies = tasks.filter(t => 
                  editingTask.dependencies?.includes(t.id) && t.status !== 'done'
                );
                
                if (unmetDependencies.length > 0) {
                  toast.error(`Cannot set to ${status}. Unmet dependencies: ${unmetDependencies.map(d => d.title).join(', ')}`);
                  return;
                }
              }

              updateTask(editingTask.id, {
                title,
                description: fd.get('description') as string,
                status,
                process: fd.get('process') as string,
                stage: fd.get('stage') as string || editingTask.stage,
                dependencies: editingTask.dependencies || []
              });
              
              toast.success('Task updated');
              setEditingTask(null);
            }}>
              <DialogHeader>
                <DialogTitle>Edit Task</DialogTitle>
                <DialogDescription>Modify task details and manage dependencies.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Task Title</label>
                  <Input 
                    name="title" 
                    value={editingTask.title ?? ''} 
                    required 
                    onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium">Description</label>
                  <Input 
                    name="description" 
                    value={editingTask.description ?? ''} 
                    onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <label className="text-sm font-medium">Status</label>
                    <Select 
                      name="status" 
                      value={editingTask.status ?? 'todo'}
                      onValueChange={(val) => setEditingTask({ ...editingTask, status: val as TaskStatus })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="todo">To Do</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="review">Review</SelectItem>
                        <SelectItem value="done">Done</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium">Process</label>
                    <Input 
                      name="process" 
                      value={editingTask.process ?? ''} 
                      onChange={(e) => setEditingTask({ ...editingTask, process: e.target.value })}
                    />
                  </div>
                </div>
                
                {/* Dependencies Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Dependencies (Pre-requisites)</label>
                  <div className="max-h-[150px] overflow-y-auto border border-gray-100 rounded-md p-2 space-y-1 bg-gray-50">
                    {tasks.filter(t => t.projectId === editingTask.projectId && t.id !== editingTask.id).length > 0 ? (
                      tasks.filter(t => t.projectId === editingTask.projectId && t.id !== editingTask.id).map(t => (
                        <div key={t.id} className="flex items-center gap-2 hover:bg-white p-1 rounded transition-colors">
                          <input 
                            type="checkbox" 
                            id={`dep-${t.id}`}
                            checked={editingTask.dependencies?.includes(t.id)}
                            onChange={(e) => {
                              const currentDeps = editingTask.dependencies || [];
                              if (e.target.checked) {
                                setEditingTask({ ...editingTask, dependencies: [...currentDeps, t.id] });
                              } else {
                                setEditingTask({ ...editingTask, dependencies: currentDeps.filter(id => id !== t.id) });
                              }
                            }}
                            className="w-4 h-4 rounded border-gray-300"
                          />
                          <label htmlFor={`dep-${t.id}`} className="text-xs text-gray-700 cursor-pointer flex-1 truncate">
                            {t.title}
                          </label>
                          {t.status === 'done' ? (
                            <Badge variant="outline" className="text-[8px] h-4 bg-green-50 text-green-600 border-green-200">DONE</Badge>
                          ) : (
                            <Badge variant="outline" className="text-[8px] h-4 bg-gray-100 text-gray-400 border-gray-200">{t.status.toUpperCase()}</Badge>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] text-gray-400 text-center py-2 italic">No other tasks in this project</p>
                    )}
                  </div>
                </div>
              </div>
              <DialogFooter className="gap-2 sm:gap-0">
                <Button variant="outline" type="button" onClick={() => {
                  deleteTask(editingTask.id);
                  setEditingTask(null);
                  toast.error('Task deleted');
                }} className="text-red-600 border-red-100 hover:bg-red-50 hover:text-red-700">Delete</Button>
                <Button type="submit" className="bg-black text-white ml-auto">Update Task</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Milestone Dialog Box */}
      <Dialog open={editingMilestone !== null} onOpenChange={(open) => { if (!open) setEditingMilestone(null); }}>
        <DialogContent className="bg-white text-black border-gray-200 font-bold z-50 max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm font-black uppercase text-pink-600 tracking-widest">Edit Milestone Item</DialogTitle>
            <DialogDescription className="text-xs text-gray-500 font-medium">
              Update the stage, process, status, assigned staff, and due date for this drafted milestone.
            </DialogDescription>
          </DialogHeader>
          
          {editingMilestone && (
            <div className="space-y-4 py-4">
              {/* Stage Selector */}
              <div className="space-y-1 text-left">
                 <label className="text-[10px] font-black text-pink-600 uppercase tracking-widest block">Active Stage</label>
                 <Select 
                   value={editingMilestone.stage} 
                   onValueChange={(val) => {
                     const processesForStage = STAGE_PROCESS_MAP[val] || [];
                     const nextProcess = processesForStage[0] || '';
                     setEditingMilestone({
                       ...editingMilestone,
                       stage: val,
                       process: nextProcess
                     });
                   }}
                 >
                   <SelectTrigger className="h-9 text-xs font-bold border-gray-200 bg-white text-gray-900 rounded-lg">
                     <SelectValue />
                   </SelectTrigger>
                   <SelectContent className="bg-white text-black border-gray-200 font-bold z-50">
                     {Object.keys(STAGE_PROCESS_MAP).map(stage => (
                       <SelectItem key={stage} value={stage} className="text-xs font-bold text-black uppercase cursor-pointer hover:bg-pink-50">{stage}</SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
              </div>

              {/* Process Selector */}
              <div className="space-y-1 text-left">
                 <label className="text-[10px] font-black text-pink-600 uppercase tracking-widest block">Current Process</label>
                 <Select 
                   value={editingMilestone.process} 
                   onValueChange={(val) => {
                     setEditingMilestone({
                       ...editingMilestone,
                       process: val
                     });
                   }}
                 >
                   <SelectTrigger className="h-9 text-xs font-bold border-gray-200 bg-white text-gray-900 rounded-lg">
                     <SelectValue />
                   </SelectTrigger>
                   <SelectContent className="bg-white text-black border-gray-200 font-bold z-50">
                     {(STAGE_PROCESS_MAP[editingMilestone.stage] || []).map(proc => (
                       <SelectItem key={proc} value={proc} className="text-xs font-medium text-black cursor-pointer hover:bg-pink-50">{proc}</SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
              </div>

              {/* Status Selector */}
              <div className="space-y-1 text-left">
                 <label className="text-[10px] font-black text-pink-600 uppercase tracking-widest block">Status</label>
                 <Select 
                   value={editingMilestone.status || 'none'} 
                   onValueChange={(val) => {
                     setEditingMilestone({
                       ...editingMilestone,
                       status: val
                     });
                   }}
                 >
                   <SelectTrigger className="h-9 text-xs font-bold border-gray-200 bg-white text-gray-900 rounded-lg">
                     <SelectValue />
                   </SelectTrigger>
                   <SelectContent className="bg-white text-black border-gray-200 font-bold z-50">
                     <SelectItem value="none" className="text-xs font-bold text-red-500 uppercase cursor-pointer hover:bg-pink-50">None</SelectItem>
                     <SelectItem value="active" className="text-xs font-bold text-black uppercase cursor-pointer hover:bg-pink-50">Active</SelectItem>
                     <SelectItem value="on-hold" className="text-xs font-bold text-black uppercase cursor-pointer hover:bg-pink-50">On Hold</SelectItem>
                     <SelectItem value="completed" className="text-xs font-bold text-black uppercase cursor-pointer hover:bg-pink-50">Completed</SelectItem>
                   </SelectContent>
                 </Select>
              </div>

              {/* Assigned Staff */}
              <div className="space-y-1 text-left">
                 <label className="text-[10px] font-black text-pink-600 uppercase tracking-widest block">Assigned Staff</label>
                 <Select 
                   value={editingMilestone.managerId || 'none'} 
                   onValueChange={(val) => {
                     setEditingMilestone({
                       ...editingMilestone,
                       managerId: val === 'none' ? '' : val
                     });
                   }}
                 >
                   <SelectTrigger className="h-9 text-xs font-bold border-gray-200 bg-white text-gray-900 rounded-lg">
                     <SelectValue placeholder="Assign Staff">
                       {members.find(m => m.id === editingMilestone.managerId)?.name || 'Unassigned'}
                     </SelectValue>
                   </SelectTrigger>
                   <SelectContent className="bg-white text-black border-gray-200 font-bold z-50">
                     <SelectItem value="none" className="text-xs font-bold text-red-500 cursor-pointer">Unassigned</SelectItem>
                     {uniqueMembers.map(member => (
                       <SelectItem key={member.id} value={member.id} className="text-xs font-bold text-black cursor-pointer hover:bg-pink-50">
                         {member.name}
                       </SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
              </div>

              {/* Due Date */}
              <div className="space-y-1 text-left">
                 <label className="text-[10px] font-black text-pink-600 uppercase tracking-widest block">Due Date</label>
                 <Input 
                   type="date" 
                   value={editingMilestone.dueDate || ''}
                   className="h-9 text-xs font-semibold border-gray-200 bg-white text-gray-900 rounded-lg focus:ring-2 ring-pink-500/20"
                   onChange={(e) => setEditingMilestone({ ...editingMilestone, dueDate: e.target.value })}
                 />
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0 bg-gray-50 border-t border-gray-100 p-4">
            <Button
              variant="outline"
              type="button"
              onClick={() => setEditingMilestone(null)}
              className="text-xs font-bold rounded-lg border-gray-300 bg-white text-gray-700 hover:bg-gray-100 uppercase tracking-wider h-10 px-6"
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold rounded-lg uppercase tracking-wider h-10 px-6"
              onClick={() => {
                if (!editingMilestone) return;
                const project = projects.find(p => p.id === editingMilestone.projectId);
                if (project) {
                  const milestones = project.addedMilestones || [];
                  const updatedMilestones = milestones.map(m => m.id === editingMilestone.milestoneId ? {
                    ...m,
                    stage: editingMilestone.stage,
                    process: editingMilestone.process,
                    status: editingMilestone.status,
                    managerId: editingMilestone.managerId,
                    dueDate: editingMilestone.dueDate
                  } : m);
                  updateProject(editingMilestone.projectId, { addedMilestones: updatedMilestones });
                  toast.success("Milestone updated successfully");
                }
                setEditingMilestone(null);
              }}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
