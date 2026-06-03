import * as React from 'react';
import { 
  Search, 
  Filter, 
  Briefcase, 
  Calendar,
  Pencil,
  Trash2
} from 'lucide-react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { useAppStore, STAGE_PROCESS_MAP } from '@/stores/useAppStore';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { generateProjectPDF } from '@/utils/pdfExports';
import { motion } from 'motion/react';

function LeadScore({ score }: { score: number }) {
  const color = score > 80 ? '#10b981' : score > 50 ? '#f59e0b' : '#ef4444';
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative w-10 h-10 flex items-center justify-center">
      <svg className="w-10 h-10 transform -rotate-90">
        <circle
          cx="20"
          cy="20"
          r={radius}
          stroke="currentColor"
          strokeWidth="3"
          fill="transparent"
          className="text-gray-100"
        />
        <circle
          cx="20"
          cy="20"
          r={radius}
          stroke={color}
          strokeWidth="3"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-[10px] font-bold text-gray-600">{score}%</span>
    </div>
  );
}

export function CRM() {
  const { projects, members, leads, tasks, currentUserRole, currentUserId, activities, updateProject } = useAppStore();
  const isStaff = currentUserRole === 'Staff';
  const showBudget = !isStaff;

  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedProjectId, setSelectedProjectId] = React.useState<string | null>(null);
  const [editingMilestone, setEditingMilestone] = React.useState<{
    projectId: string;
    milestoneId: string;
    stage: string;
    process: string;
    status: string;
    managerId: string;
    dueDate: string;
  } | null>(null);

  const uniqueMembers = React.useMemo(() => {
    const seen = new Set();
    return (members || []).filter(m => {
      if (!m.id || seen.has(m.id) || m.isDeleted) return false;
      seen.add(m.id);
      return true;
    });
  }, [members]);

  const selectedProject = projects.find(p => p.id === selectedProjectId);

  const filteredProjects = projects
    .filter(project => 
      (project.name || '').toLowerCase().includes((searchTerm || '').toLowerCase())
    )
    .sort((a, b) => {
      if (a.status === 'active' && b.status !== 'active') return -1;
      if (a.status !== 'active' && b.status === 'active') return 1;
      return 0;
    });

  return (
    <div className="p-6 sm:p-10 lg:p-12 space-y-8 sm:space-y-12 max-w-full min-h-[calc(100vh-64px)] overflow-y-auto flex flex-col xl:flex-row gap-10 bg-pink-50 text-black">
      <div className="flex-1 space-y-6 sm:space-y-8 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-2 border-b border-black/10">
          <div className="space-y-1">
             <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-black/50 mb-1">
              <span>Nichekala Workspace</span>
              <Separator orientation="vertical" className="h-2 bg-black/10" />
              <span>Internal Management</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tighter text-black uppercase italic">Project Management</h1>
          </div>
        </div>

        <Card className="border border-white/10 shadow-2xl shadow-black overflow-hidden bg-white/5">
          <div className="flex flex-col md:flex-row md:items-center gap-4 p-4 border-b border-white/5">
            <div className="relative flex-1 group w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/50 group-focus-within:text-black transition-colors" />
              <input 
                placeholder="Search managed projects..." 
                className="w-full pl-12 h-11 border border-black/10 bg-black/5 focus:bg-black/10 focus:border-black/20 rounded-xl text-sm font-bold text-black transition-all outline-none placeholder:text-black/30"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="border border-white/10 rounded-3xl overflow-hidden bg-black shadow-2xl">
            <Table>
              <TableHeader className="bg-black text-white">
                <TableRow className="border-black/10 hover:bg-transparent">
                  <TableHead className="py-5 text-[10px] font-black uppercase tracking-widest text-white pl-8 italic">Project Unit</TableHead>
                  <TableHead className="py-5 text-[10px] font-black uppercase tracking-widest text-white">Manager</TableHead>
                  <TableHead className="py-5 text-[10px] font-black uppercase tracking-widest text-white">Status</TableHead>
                  <TableHead className="py-5 text-[10px] font-black uppercase tracking-widest text-white pr-8">Health</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="bg-white">
                {filteredProjects.length > 0 ? filteredProjects.map((project) => {
                  const manager = members.find(m => m.id === project.managerId);
                  
                  return (
                    <TableRow 
                      key={project.id} 
                      className={cn(
                        "group cursor-pointer border-black/5 transition-all duration-300",
                        selectedProjectId === project.id ? "bg-pink-500/10 border-pink-500/20" : "hover:bg-pink-50/50"
                      )}
                      onClick={() => {
                        setSelectedProjectId(project.id);
                      }}
                    >
                      <TableCell className="py-5 pl-8">
                        <div className="flex items-center gap-4">
                          <div className="w-11 h-11 rounded-xl bg-pink-100 flex items-center justify-center text-pink-600 font-black text-xs shadow-sm ring-1 ring-black/10 transition-transform group-hover:scale-105">
                            {project.name.substring(0, 2).toUpperCase()}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-black text-black group-hover:text-pink-600 transition-colors uppercase tracking-tight italic">{project.name}</span>
                            {project.currentStage && (
                              <div className="flex flex-col gap-0.5 mt-0.5">
                                <span className="text-[10px] text-pink-600 font-black uppercase tracking-wider leading-none">
                                  Stage: {project.currentStage}
                                </span>
                                {project.currentProcess && (
                                  <span className="text-[10px] text-gray-500 font-bold tracking-wide lowercase italic leading-none mt-0.5">
                                    Process: {project.currentProcess}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                           <Avatar className="w-6 h-6 ring-1 ring-black/10">
                              <AvatarFallback className="text-[10px] font-bold bg-black text-white">{manager?.avatar || '??'}</AvatarFallback>
                           </Avatar>
                           <span className="text-xs font-black text-black">{manager?.name || '--'}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn(
                          "rounded-full px-4 py-1 text-[9px] font-black uppercase tracking-widest shadow-sm border",
                          project.status === 'active' ? "bg-pink-100 text-pink-600 border-pink-200" : 
                          project.status === 'on-hold' ? "bg-amber-100 text-amber-700 border-amber-200" :
                          "bg-green-100 text-green-700 border-green-200"
                        )}>
                          {project.status === 'active' ? 'Working' : project.status === 'on-hold' ? 'In-Process' : project.status === 'completed' ? 'Complete' : 'None'}
                        </Badge>
                      </TableCell>
                      <TableCell className="pr-8">
                        <LeadScore score={project.progress || 0} />
                      </TableCell>
                    </TableRow>
                  );
                }) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-96 text-center">
                      <div className="flex flex-col items-center gap-4 text-white/20 py-10 opacity-50">
                        <Briefcase className="w-16 h-16 stroke-[1]" />
                        <div className="space-y-1">
                          <p className="font-bold uppercase tracking-widest text-[10px]">No Managed Projects</p>
                          <p className="text-sm font-black max-w-[200px] mx-auto text-white/50">Initiate your first project to start tracking.</p>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      {/* Detailed Description View (as requested) */}
      <Dialog open={!!selectedProjectId} onOpenChange={(open) => {
        if (!open) {
          setSelectedProjectId(null);
        }
      }}>
        <DialogContent className="sm:max-w-6xl max-h-[95vh] overflow-y-auto p-0 border-[#333] bg-[#fdfdfd] rounded-2xl shadow-2xl">
          {selectedProject && (
            <div className="flex flex-col">
              {/* Hero Banner Area */}
              <div className="h-64 relative overflow-hidden bg-[#2a2a2a] rounded-t-2xl">
                {/* Background image placeholder / overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-[#111]/40 to-transparent z-10" />
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-60 grayscale-[0.2]" />
                
                <div className="absolute bottom-0 left-0 right-0 p-8 z-20 flex justify-between items-end">
                   <div className="space-y-2">
                      <div className="flex items-center gap-3">
                         <Badge className="bg-pink-600/20 text-pink-400 border border-pink-500/30 rounded-sm font-black uppercase text-[10px] tracking-widest px-2 py-0.5">
                           {selectedProject.status === 'active' ? 'Working' : selectedProject.status === 'on-hold' ? 'In-Process' : selectedProject.status === 'completed' ? 'Complete' : 'None'}
                         </Badge>
                      </div>
                      <h2 className="text-4xl font-extrabold text-white tracking-tighter uppercase leading-none">{selectedProject.name}</h2>
                      <p className="text-gray-400 text-sm font-medium flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Initiated on {new Date(selectedProject.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                      </p>
                   </div>
                   <div className="flex items-center gap-3">
                      <button 
                        className="bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs uppercase h-9 px-4 rounded-md"
                        onClick={() => generateProjectPDF(selectedProject, tasks, members, activities, leads)}
                      >
                         Export PDF
                      </button>
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 min-h-[500px]">
                {/* Main Content Column */}
                <div className="lg:col-span-2 p-10 sm:p-12 space-y-10 border-r border-gray-100">
                  {/* High Level Stats */}
                  <div className={cn("grid gap-6", showBudget ? "grid-cols-3" : "grid-cols-2")}>
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Overall Progress</p>
                      <p className="text-2xl font-black text-[#111]">{selectedProject.progress || 0}%</p>
                      <div className="h-1 w-full bg-gray-100 rounded-full mt-2">
                        <div className="h-full bg-pink-500 rounded-full" style={{ width: `${selectedProject.progress || 0}%` }} />
                      </div>
                    </div>
                    {showBudget && (
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Current Budget</p>
                        <p className="text-2xl font-black text-[#111]">₹{(selectedProject.budget || 0).toLocaleString('en-IN')}</p>
                      </div>
                    )}
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Est. Completion</p>
                      <p className="text-2xl font-black text-[#111]">{selectedProject.dueDate ? new Date(selectedProject.dueDate).toLocaleDateString() : 'N/A'}</p>
                      <p className="text-[10px] font-bold text-pink-600 mt-2 uppercase tracking-tighter">Timeline Tracking</p>
                    </div>
                  </div>

                  {/* Milestone Tracking Section */}
                  <div className="border-t border-gray-100 pt-8 mt-8 space-y-8">
                     {/* Dynamic Stage, Process, Status, Staff and Due Date Row */}
                     <div className="space-y-3 pt-2">
                        <h3 className="text-[11px] font-black text-[#111] uppercase tracking-[0.2em] border-b pb-2">Milestone Stage & Process</h3>
                        <div className="border border-pink-100 bg-pink-50/50 rounded-xl p-4 shadow-sm">
                           <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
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
                                      selectedProject.status === 'active' ? 'bg-pink-500/10 text-pink-600 border border-pink-500/20' :
                                      selectedProject.status === 'on-hold' ? 'bg-amber-50 text-amber-600 border border-amber-200' :
                                      'bg-green-50 text-green-600 border border-green-200'
                                    )}>
                                      {selectedProject.status === 'active' ? 'Working' : selectedProject.status === 'on-hold' ? 'In-Process' : selectedProject.status === 'completed' ? 'Complete' : 'None'}
                                    </Badge>
                                 </div>
                              </div>
                              <div className="space-y-0.5">
                                 <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">Assigned Staff</span>
                                 <p className="text-xs font-bold text-gray-700 truncate">{members.find(m => m.id === selectedProject.managerId)?.name || 'Unassigned'}</p>
                              </div>
                              <div className="space-y-0.5">
                                 <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest block">Due Date</span>
                                 <p className="text-xs font-bold text-gray-700 truncate">{selectedProject.dueDate ? new Date(selectedProject.dueDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'}) : 'N/A'}</p>
                              </div>
                           </div>
                        </div>
                     </div>

                     {/* Milestone Journey List in CRM */}
                     <div className="space-y-3 pt-2">
                        <div className="flex items-center justify-between border-b pb-2">
                           <h3 className="text-[11px] font-black text-[#111] uppercase tracking-[0.2em] flex items-center gap-1.5">
                              <span>Active Milestone Journey List</span>
                              <Badge className="bg-pink-100/70 text-pink-700 border-none font-bold text-[8px] px-1.5 py-0.5 rounded-sm uppercase">
                                 {(selectedProject.addedMilestones || []).length} milestones
                              </Badge>
                           </h3>
                        </div>

                        <div className="border border-pink-100 bg-pink-50/50 rounded-xl p-4 shadow-sm">
                           {(selectedProject.addedMilestones || []).length === 0 ? (
                              <p className="text-xs text-gray-400 italic bg-white/40 p-4 border border-dashed border-pink-200/50 rounded-xl text-center font-bold">
                                No drafted milestone items. Select active stages/processes in the Projects tab to build your project journeymap.
                              </p>
                           ) : (
                              <div className="grid grid-cols-1 gap-3 w-full">
                               {(selectedProject.addedMilestones || []).map((milestone) => (
                                  <div key={milestone.id} className="bg-white px-4 py-3 pb-4 rounded-xl border border-gray-150 transition-colors hover:border-pink-300 shadow-sm text-left flex flex-col justify-between min-h-[110px] gap-2.5 relative">
                                     <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-1">
                                           <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider">STAGE</span>
                                           <span className="text-xs font-black text-gray-900 uppercase tracking-widest flex items-center gap-1">
                                              {milestone.stage} 
                                              <span className="text-pink-600 font-extrabold text-[10px]">→</span>
                                           </span>
                                        </div>

                                        <Button
                                           type="button"
                                           variant="ghost"
                                           size="icon"
                                           className="h-7 w-7 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer shrink-0 transition-colors"
                                           onClick={() => {
                                             const updated = (selectedProject.addedMilestones || []).filter(item => item.id !== milestone.id);
                                             updateProject(selectedProject.id, { addedMilestones: updated });
                                             toast.success("Milestone removed");
                                           }}
                                        >
                                           <Trash2 className="w-3.5 h-3.5" />
                                        </Button>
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
                                                 {(milestone.status || selectedProject.status) === 'active' ? 'WORKING' : (milestone.status || selectedProject.status) === 'on-hold' ? 'IN-PROCESS' : (milestone.status || selectedProject.status) === 'completed' ? 'COMPLETE' : 'NONE'}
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

                      {/* Project Brief */}
                     <div className="space-y-4 pt-4">
                        <h3 className="text-[11px] font-black text-[#111] uppercase tracking-[0.2em] border-b pb-2">Project Brief</h3>
                        <p className="text-sm text-[#4a5568] leading-relaxed italic">
                          "{selectedProject.description || "Detailed project definition and objectives have not been provided for this venture."}"
                        </p>
                     </div>
                  </div>
                </div>

                {/* Sidebar Column */}
                <div className="bg-[#f8f9fa] p-8 space-y-8 text-black">
                   {/* Key Personnel */}
                   <div className="space-y-4">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-[#111] border-b border-gray-100 pb-2">Project Lead</h4>
                      {(() => {
                        const manager = members.find(m => m.id === selectedProject.managerId);
                        return manager ? (
                          <div className="flex items-center gap-3">
                             <Avatar className="w-8 h-8 border border-white shadow-sm">
                               <AvatarFallback className="bg-pink-500/20 text-pink-400 text-[10px] font-bold text-xs uppercase italic">
                                 {manager.avatar}
                               </AvatarFallback>
                             </Avatar>
                             <div>
                                <p className="text-[11px] font-bold text-[#111]">{manager.name}</p>
                                <p className="text-[9px] uppercase font-black text-gray-400 tracking-tighter">{manager.role}</p>
                             </div>
                          </div>
                        ) : (
                          <p className="text-xs font-bold text-gray-400 italic">No project lead assigned.</p>
                        );
                      })()}
                   </div>

                   {/* Client Info */}
                   <div className="space-y-4">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-[#111] border-b border-gray-100 pb-2">Primary Client</h4>
                      {(() => {
                        const client = leads.find(l => l.id === selectedProject.clientId);
                        return client ? (
                          <div className="flex items-start gap-3">
                            <Avatar className="w-12 h-12 rounded-lg border-2 border-white shadow-sm">
                              <AvatarFallback className="bg-[#1a1f36] text-white font-bold text-xs">{client.name.split(' ').map(n=>n[0]).join('')}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-bold text-[#111]">{client.name}</p>
                              <p className="text-xs font-medium text-gray-400">{client.company || 'Independent Lead'}</p>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs font-bold text-gray-400 italic">No client assigned.</p>
                        );
                      })()}
                   </div>

                   {/* Quick Activity events */}
                    <div className="space-y-4">
                      <h3 className="text-[11px] font-black text-[#111] uppercase tracking-[0.2em] border-b pb-2">Recent Events</h3>
                      <div className="space-y-4 max-h-48 overflow-y-auto pr-1">
                        {activities.filter(act => act.entityId === selectedProject.id).length === 0 ? (
                          <p className="text-[10px] text-gray-400 italic font-medium">No recent events logged for this project yet.</p>
                        ) : (
                          activities.filter(act => act.entityId === selectedProject.id).map((act) => (
                            <div key={act.id} className="flex gap-3">
                              <div className="w-1.5 h-1.5 rounded-full bg-pink-500 mt-1 shadow-[0_0_8px_rgba(236,72,153,0.5)]" />
                              <div>
                                <p className="text-[11px] font-bold text-[#111]">{act.message}</p>
                                <p className="text-[10px] text-gray-400 tracking-tight">
                                  {new Date(act.createdAt).toLocaleDateString()} at {new Date(act.createdAt).toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
        
      {/* Edit Milestone Dialog Box for CRM */}
      <Dialog open={editingMilestone !== null} onOpenChange={(open) => { if (!open) setEditingMilestone(null); }}>
        <DialogContent className="bg-white text-black border-gray-200 font-bold z-[100] max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm font-black uppercase text-pink-600 tracking-widest">Edit Milestone Item (CRM)</DialogTitle>
            <DialogDescription className="text-xs text-gray-500 font-medium">
              Update the stage, process, status, assigned staff, and due date for this drafted milestone.
            </DialogDescription>
          </DialogHeader>
          
          {editingMilestone && (
            <div className="space-y-4 py-4">
              {/* Stage Selector */}
              <div className="space-y-1 text-left">
                 <label className="text-[10px] font-black text-pink-600 uppercase tracking-widest block font-bold">Active Stage</label>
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
                   <SelectContent className="bg-white text-black border-gray-200 font-bold z-[150]">
                     {Object.keys(STAGE_PROCESS_MAP).map(stage => (
                       <SelectItem key={stage} value={stage} className="text-xs font-bold text-black uppercase cursor-pointer hover:bg-pink-50">{stage}</SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
              </div>

              {/* Process Selector */}
              <div className="space-y-1 text-left">
                 <label className="text-[10px] font-black text-pink-600 uppercase tracking-widest block font-bold">Current Process</label>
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
                   <SelectContent className="bg-white text-black border-gray-200 font-bold z-[150]">
                     {(STAGE_PROCESS_MAP[editingMilestone.stage] || []).map(proc => (
                       <SelectItem key={proc} value={proc} className="text-xs font-medium text-black cursor-pointer hover:bg-pink-50">{proc}</SelectItem>
                     ))}
                   </SelectContent>
                 </Select>
              </div>

              {/* Status Selector */}
              <div className="space-y-1 text-left">
                 <label className="text-[10px] font-black text-pink-600 uppercase tracking-widest block font-bold">Status</label>
                 <Select 
                   value={editingMilestone.status} 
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
                   <SelectContent className="bg-white text-black border-gray-200 font-bold z-[150]">
                     <SelectItem value="active" className="text-xs font-bold text-black uppercase cursor-pointer hover:bg-pink-50">Working</SelectItem>
                     <SelectItem value="on-hold" className="text-xs font-bold text-black uppercase cursor-pointer hover:bg-pink-50">In-Process</SelectItem>
                     <SelectItem value="completed" className="text-xs font-bold text-black uppercase cursor-pointer hover:bg-pink-50">Complete</SelectItem>
                   </SelectContent>
                 </Select>
              </div>

              {/* Assigned Staff */}
              <div className="space-y-1 text-left">
                 <label className="text-[10px] font-black text-pink-600 uppercase tracking-widest block font-bold">Assigned Staff</label>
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
                   <SelectContent className="bg-white text-black border-gray-200 font-bold z-[150]">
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
                 <label className="text-[10px] font-black text-pink-600 uppercase tracking-widest block font-bold">Due Date</label>
                 <Input 
                   type="date" 
                   value={editingMilestone.dueDate}
                   className="h-9 text-xs font-semibold border-gray-200 bg-white text-gray-900 rounded-lg focus:ring-2 ring-pink-500/20"
                   onChange={(e) => setEditingMilestone({ ...editingMilestone, dueDate: e.target.value })}
                 />
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              type="button"
              onClick={() => setEditingMilestone(null)}
              className="text-xs font-bold rounded-lg border-gray-200 hover:bg-gray-50 uppercase tracking-wider"
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold rounded-lg uppercase tracking-wider"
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
