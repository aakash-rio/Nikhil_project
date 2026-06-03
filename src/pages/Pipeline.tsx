import * as React from 'react';
import { Search, Plus, Filter, MoreHorizontal, Sparkles, ArrowUpRight, ChevronRight, Users, Layout, GripVertical, Edit, ArrowLeft, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppStore } from '@/stores/useAppStore';
import { Lead, LeadStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent } from '@/components/ui/card';
import { 
  DropdownMenu, 
  DropdownMenuTrigger, 
  DropdownMenuContent, 
  DropdownMenuItem,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';

const PIPELINE_STAGES: { id: LeadStatus; label: string }[] = [
  { id: 'concept', label: 'Concept Stage' },
  { id: 'preliminary', label: 'Preliminary Drawing Stage' },
  { id: 'approval', label: 'Approval Stage' },
  { id: 'construction', label: 'Construction Stage' },
  { id: 'interior', label: 'Interior Execution Stage' },
  { id: 'handover', label: 'Project Handover' },
];

export function Pipeline() {
  const { leads, updateLead, deleteLead, kanbanStages, deleteKanbanStage, addKanbanStage } = useAppStore();
  const [searchTerm, setSearchTerm] = React.useState('');
  const [draggedLeadId, setDraggedLeadId] = React.useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = React.useState<string | null>(null);
  const [editingLeadId, setEditingLeadId] = React.useState<string | null>(null);
  const [editLeadName, setEditLeadName] = React.useState('');

  const filteredLeads = leads.filter(lead => 
    lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lead.company?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getLeadsByStatus = (status: string) => {
    return filteredLeads.filter(l => l.status === status);
  };

  const calculateStageValue = (status: string) => {
    return getLeadsByStatus(status).reduce((acc, lead) => acc + (lead.value || 0), 0);
  };

  const handleDragStart = (e: React.DragEvent, leadId: string) => {
    e.dataTransfer.setData('leadId', leadId);
    setDraggedLeadId(leadId);
    // Needed for Firefox
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedLeadId(null);
    setDragOverStage(null);
  };

  const handleDragOver = (e: React.DragEvent, stageId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stageId) {
      setDragOverStage(stageId);
    }
  };

  const handleDragLeave = (e: React.DragEvent, stageId: string) => {
    e.preventDefault();
    if (dragOverStage === stageId) {
      setDragOverStage(null);
    }
  };

  const handleDrop = (e: React.DragEvent, stageId: string) => {
    e.preventDefault();
    setDragOverStage(null);
    const leadId = e.dataTransfer.getData('leadId');
    if (leadId) {
      const currentLead = leads.find(l => l.id === leadId);
      if (currentLead && currentLead.status !== stageId) {
        updateLead(leadId, { status: stageId as any });
        toast.success(`Moved to ${kanbanStages.find(s => s.id === stageId)?.name}`);
      }
    }
    setDraggedLeadId(null);
  };

  return (
    <div className="p-6 sm:p-10 lg:p-12 space-y-8 sm:space-y-12 max-w-full min-h-[calc(100vh-64px)] overflow-y-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-white/10 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => window.history.back()} 
              className="h-6 w-6 -ml-2 text-gray-500 hover:text-white hover:bg-white/10 rounded-full"
              title="Go Back"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-500 italic">
              <span>Nichekala CRM</span>
              <Separator orientation="vertical" className="h-2 bg-white/10" />
              <span>Lead Pipeline</span>
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tighter text-white flex items-center gap-3 uppercase italic">
            Lead Pipeline
          </h1>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <div className="relative group w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input 
              placeholder="Search pipeline..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-11 border-white/10 bg-white/5 text-black focus:bg-white/10 rounded-xl text-sm shadow-sm w-full placeholder:text-gray-700 outline-none italic font-bold"
            />
          </div>
          <Button onClick={() => {
            const name = prompt('Enter stage name:');
            if (name && name.trim()) {
              addKanbanStage({
                id: `${name.toLowerCase().replace(/\s+/g, '-')}-${Math.random().toString(36).substr(2, 5)}`,
                name: name,
                order: kanbanStages.length > 0 ? Math.max(...kanbanStages.map(s => s.order)) + 1 : 0
              });
              toast.success('Stage added');
            }
          }} className="w-full sm:w-auto bg-white hover:bg-gray-200 text-black rounded-xl gap-2 font-black uppercase tracking-widest text-[10px] px-6 shadow-lg shadow-black shrink-0 italic">
            <Plus className="w-4 h-4" />
            Add Stage
          </Button>
        </div>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-10 min-h-[calc(100vh-300px)]">
        {kanbanStages.map((stage) => {
          const stageLeads = getLeadsByStatus(stage.id);
          const stageValue = calculateStageValue(stage.id);
          const isDragOver = dragOverStage === stage.id;

          return (
            <div key={stage.id} className="w-[320px] shrink-0 flex flex-col gap-4">
              <div className="flex items-center justify-between px-2">
                <div className="flex flex-col">
                  <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-white flex items-center gap-2 italic">
                    {stage.name}
                    <span className="text-[10px] font-black text-gray-500 bg-white/5 border border-white/10 px-1.5 py-0.5 rounded-md">
                      {stageLeads.length}
                    </span>
                  </h3>
                  <span className="text-[10px] font-black text-pink-400 mt-1 uppercase italic">
                    ₹{stageValue.toLocaleString('en-IN')} Capital
                  </span>
                </div>
                <div className="flex items-center">
                  <Button onClick={() => toast.info("New deal creation coming soon")} variant="ghost" size="icon" className="h-8 w-8 text-gray-600 hover:text-white hover:bg-white/10 rounded-lg">
                    <Plus className="w-4 h-4" />
                  </Button>
                  <Button onClick={() => {
                      if (window.confirm('Are you sure you want to delete this stage?')) {
                        deleteKanbanStage(stage.id);
                        toast.success('Stage deleted');
                      }
                    }} variant="ghost" size="icon" className="h-8 w-8 text-gray-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div 
                className={cn(
                  "flex-1 rounded-2xl p-3 space-y-4 transition-all duration-200 min-h-[200px] border",
                  stage.id === 'completed' ? "bg-green-500/5 border-green-500/20" : "bg-white/2 border-white/5",
                  isDragOver && "ring-2 ring-pink-500 ring-opacity-30 bg-pink-500/5 shadow-2xl shadow-pink-500/10"
                )}
                onDragOver={(e) => handleDragOver(e, stage.id)}
                onDragLeave={(e) => handleDragLeave(e, stage.id)}
                onDrop={(e) => handleDrop(e, stage.id)}
              >
                <AnimatePresence mode="popLayout">
                  {stageLeads.map((lead) => (
                    <motion.div
                      key={lead.id}
                      layoutId={lead.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      draggable
                      onDragStart={(e) => handleDragStart(e as unknown as React.DragEvent, lead.id)}
                      onDragEnd={handleDragEnd}
                      className={cn(
                        "bg-white/5 p-4 rounded-xl shadow-sm border border-white/10 hover:shadow-2xl hover:shadow-black hover:border-indigo-400/30 transition-all cursor-grab active:cursor-grabbing group",
                        draggedLeadId === lead.id && "opacity-50"
                      )}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex flex-col flex-1 min-w-0 pr-2">
                          <span className="text-[9px] font-black text-gray-600 uppercase mb-1 tracking-widest">{lead.company || "Individual Unit"}</span>
                          {editingLeadId === lead.id ? (
                            <input
                              autoFocus
                              value={editLeadName}
                              onChange={(e) => setEditLeadName(e.target.value)}
                              onBlur={() => {
                                if (editLeadName.trim()) updateLead(lead.id, { name: editLeadName.trim() });
                                setEditingLeadId(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  if (editLeadName.trim()) updateLead(lead.id, { name: editLeadName.trim() });
                                  setEditingLeadId(null);
                                } else if (e.key === 'Escape') {
                                  setEditingLeadId(null);
                                }
                              }}
                              className="text-sm font-bold text-white leading-tight bg-transparent border-b border-pink-500 outline-none w-full italic"
                              title="Press Enter to save, Escape to cancel"
                            />
                          ) : (
                            <h4 
                              className="text-sm font-black text-white group-hover:text-pink-400 transition-colors line-clamp-1 cursor-text uppercase tracking-tight italic"
                              onClick={() => {
                                setEditingLeadId(lead.id);
                                setEditLeadName(lead.name);
                              }}
                              title="Click to edit deal name"
                            >
                              {lead.name}
                            </h4>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button variant="ghost" size="icon" className="h-6 w-6 text-gray-600 hover:text-white">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            }
                          />
                            <DropdownMenuContent align="end" className="w-40 z-50 bg-black border-white/10 text-white">
                              <DropdownMenuItem
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const name = prompt('Edit Deal Name:', lead.name);
                                  if (name) {
                                    updateLead(lead.id, { name });
                                    toast.success('Deal updated');
                                  }
                                }}
                              >
                                <Edit className="w-4 h-4 mr-2" />
                                Edit Deal
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                disabled={PIPELINE_STAGES.findIndex(s => s.id === lead.status) === 0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const idx = PIPELINE_STAGES.findIndex(s => s.id === lead.status);
                                  if (idx > 0) {
                                    updateLead(lead.id, { status: PIPELINE_STAGES[idx - 1].id });
                                    toast.success('Moved one step back');
                                  }
                                }}
                              >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Move Back
                              </DropdownMenuItem>
                              <DropdownMenuSeparator className="bg-white/10" />
                              <DropdownMenuItem
                                variant="destructive"
                                className="text-red-500 focus:text-red-400 focus:bg-red-500/10"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (window.confirm('Are you sure you want to delete this deal?')) {
                                    deleteLead(lead.id);
                                    toast.success('Deal deleted');
                                  }
                                }}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete Deal
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <GripVertical className="w-4 h-4 text-gray-700 group-hover:text-gray-500 shrink-0" />
                        </div>
                      </div>

                      <div className="flex items-end justify-between">
                        <div className="space-y-1">
                          <p className="text-lg font-black text-pink-400 tracking-tighter italic">
                            ₹{(lead.value || 0).toLocaleString('en-IN')}
                          </p>
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full bg-pink-500 shadow-[0_0_8px_rgba(236,72,153,0.5)]" />
                            <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest italic">Closing Q4 '{new Date().getFullYear().toString().substr(2)}</span>
                          </div>
                        </div>

                        <div className="flex -space-x-2">
                           <Avatar className="w-7 h-7 border-2 border-black ring-1 ring-white/5">
                            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${lead.id}`} className="grayscale brightness-125" />
                            <AvatarFallback className="bg-white/5 text-[10px] font-black text-gray-500">{lead.name[0]}</AvatarFallback>
                          </Avatar>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                         <div className="flex items-center gap-1 text-[9px] font-black text-green-400 uppercase tracking-widest italic">
                           <ArrowUpRight className="w-3 h-3" />
                           {Math.floor(Math.random() * 20) + 70}% Match
                         </div>
                         <Button variant="ghost" size="sm" className="h-6 px-2 text-[9px] font-black text-gray-500 hover:text-white uppercase tracking-widest italic">
                           DEEP DATA
                         </Button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {stageLeads.length === 0 && (
                  <div className="h-32 border-2 border-dashed border-white/5 rounded-xl flex items-center justify-center pointer-events-none">
                    <p className="text-[9px] font-black text-gray-800 uppercase tracking-widest italic">Provision Unit Here</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
