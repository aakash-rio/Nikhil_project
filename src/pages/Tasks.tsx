import * as React from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  CheckCircle2, 
  Clock, 
  Calendar as CalendarIcon,
  PlusCircle,
  MoreHorizontal,
  AlertCircle,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  DndContext, 
  DragOverlay, 
  closestCorners, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors, 
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  useDroppable
} from '@dnd-kit/core';
import { 
  arrayMove, 
  SortableContext, 
  sortableKeyboardCoordinates, 
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useAppStore } from '@/stores/useAppStore';
import { Task, TaskStatus, Process } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { 
  Tooltip, 
  TooltipContent, 
  TooltipProvider, 
  TooltipTrigger 
} from '@/components/ui/tooltip';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const STAGE_PROCESS_MAP: Record<string, string[]> = {
  "Concept Stage": [
    "Site Visit", "Site Survey", "Client Questionnaire", "Client Meeting", 
    "Finalizing Brief", "Site Analysis", "Vaastu Zoning", "Spatial Zoning", 
    "Mood Board", "Conceptual 3D", "Client Presentation - 1", "Sign Off"
  ],
  "Preliminary Drawing Stage": [
    "Design Iterations", "Furniture Layout", "Floor Plans", "3D View", 
    "Physical Model Study", "Vaastu Compliance", "Day Light Analysis", 
    "Circulation Diagram", "Client Presentation - 2", "Revision", 
    "Client Presentation - 3", "Sign Off"
  ],
  "Approval Stage": [
    "Send for Building Permission Approval", "Soil Test", "Structural Drawings", 
    "MEP Drawings", "Bill Of Quantities", "Drawing List Preparation"
  ],
  "Construction Stage": [
    "Architectural Working Drawings Set 1", "Structural Set of Drawings", 
    "Architectural Working Drawings Set 2", "MEP Set of Drawings", 
    "Final Bill of Quantities", "Client Presentation - 4", "Interior 3D Views", 
    "Tile Selection", "Material Finishes Selection", "Architectural Working Drawings Set 3", 
    "Client Presentation - 5", "Revision", "Client Presentation - 6"
  ],
  "Interior Execution Stage": [
    "Cabinetry Drawings", "False Ceiling Drawings", "Product / Artefacts Selection", 
    "Furniture Selection", "Lighting Layout", "Interior BOQ", 
    "Client Presentation - 7", "Site Inspection"
  ],
  "Project Handover": [
    "Project Documentation", "Project Booklet Handover"
  ]
};

function SortableTask({ task, projects, members, kanbanStages, updateTask, deleteTask, setEditingTaskId }: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.3 : 1,
  };

  const assignee = members.find((m: any) => m.id === task.assigneeId);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "group relative bg-white/5 p-5 rounded-2xl border border-white/10 shadow-sm hover:shadow-2xl hover:shadow-black transition-all cursor-grab active:cursor-grabbing",
        isDragging && "shadow-2xl ring-2 ring-pink-500/20"
      )}
    >
      {/* Process Stripe */}
      <div className={cn(
        "absolute top-5 left-0 w-1 h-6 rounded-r-full bg-pink-500 shadow-[0_0_10px_rgba(236,72,153,0.5)]"
      )} />

      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5 flex-1 min-w-0">
            <h4 className="text-sm font-bold text-black leading-snug group-hover:text-pink-600 transition-colors uppercase tracking-tight italic">{task.title}</h4>
            <div className="flex flex-wrap gap-1.5 mt-2">
              <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-white/10 text-gray-500 bg-white/5">
                {task.stage}
              </Badge>
              <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-pink-500/20 text-pink-400 bg-pink-500/10">
                {task.process}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/5" onPointerDown={(e) => e.stopPropagation()}>

          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg" onClick={() => {
              deleteTask(task.id);
              toast.success('Task removed');
            }}>
              <Trash2 className="w-4 h-4" />
            </Button>
          
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-600 hover:text-black hover:bg-black/5 rounded-lg">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="bg-white border-black/10 text-black">
                <DropdownMenuItem onClick={() => setEditingTaskId(task.id)}>View Details</DropdownMenuItem>
                <Separator className="my-1 border-white/10" />
                <DropdownMenuItem className="text-red-500" onClick={() => {
                   deleteTask(task.id);
                   toast.success('Task removed');
                }}>Remove Task</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        
        {/* Quick Action Bar (Visible on hover) */}
        <div className="flex items-center gap-1.5 pt-1 overflow-x-auto no-scrollbar" onPointerDown={(e) => e.stopPropagation()}>
           {kanbanStages.filter((s: any) => s.id !== task.status).map((s: any) => (
             <button
               key={s.id}
               onClick={() => {
                 updateTask(task.id, { status: s.id });
                 toast.success(`Moved to ${s.name}`);
               }}
               className="text-[9px] font-black uppercase tracking-tighter text-gray-500 hover:text-pink-400 transition-colors py-1 truncate whitespace-nowrap"
             >
               Move {s.name} →
             </button>
           ))}
        </div>
      </div>
    </div>
  );
}

function KanbanColumn({ id, name, tasks, projects, members, kanbanStages, updateTask, deleteTask, setEditingTaskId, handleAddTask, handleEditStage, deleteKanbanStage, isStaff }: any) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div ref={setNodeRef} className="group flex flex-col bg-transparent h-full min-w-[320px] max-w-[320px]">
      <div className="flex items-center justify-between px-2 mb-4">
        <div className="flex items-center gap-3">
          <h3 className="font-black text-black text-[11px] uppercase tracking-[0.2em] italic">{name}</h3>
          <div className="w-5 h-5 rounded-full bg-white/5 shadow-sm border border-white/10 flex items-center justify-center text-[10px] font-bold text-gray-500">
            {tasks.length}
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {!isStaff && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button className="p-1.5 hover:bg-black/10 rounded-md text-gray-500 hover:text-black">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                }
              />
              <DropdownMenuContent className="w-40 bg-white border-black/10 text-black">
                <DropdownMenuItem onClick={() => handleEditStage(id, name)}>Rename Stage</DropdownMenuItem>
                <DropdownMenuItem 
                  className="text-red-600" 
                  onClick={() => {
                    if (tasks.length > 0) {
                      toast.error('Stage contains active units');
                      return;
                    }
                    deleteKanbanStage(id);
                  }}
                >
                  Delete Stage
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        <SortableContext 
          id={id}
          items={tasks.map((t: any) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task: any) => (
            <SortableTask 
              key={task.id} 
              task={task} 
              projects={projects}
              members={members}
              kanbanStages={kanbanStages}
              updateTask={updateTask}
              deleteTask={deleteTask}
              setEditingTaskId={setEditingTaskId}
            />
          ))}
          
          <button 
            onClick={() => handleAddTask(id)}
            className="w-full py-4 border-2 border-dashed border-white/10 rounded-2xl flex items-center justify-center text-gray-600 hover:bg-white/5 hover:border-pink-400/20 hover:text-pink-400 transition-all group"
          >
            <Plus className="w-5 h-5 mb-0.5 group-hover:scale-110 transition-transform" />
          </button>
        </SortableContext>
      </div>
    </div>
  );
}

export function Tasks() {
  const { 
    tasks, 
    addTask, 
    updateTask, 
    deleteTask, 
    kanbanStages, 
    addKanbanStage, 
    updateTask: updateTaskFromStore, 
    updateKanbanStage, 
    deleteKanbanStage,
    members,
    projects,
    setTasks,
    currentUserRole
  } = useAppStore();
  
  const isStaff = currentUserRole === 'Staff';
  const [searchTerm, setSearchTerm] = React.useState('');
  const [editingTaskId, setEditingTaskId] = React.useState<string | null>(null);
  const [editTaskTitle, setEditTaskTitle] = React.useState('');
  const [isNewTaskOpen, setIsNewTaskOpen] = React.useState(false);
  const [newTaskColumnId, setNewTaskColumnId] = React.useState<string | null>(null);
  const [activeTask, setActiveTask] = React.useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const tasksByStage = (stageId: string) => 
    tasks.filter(t => t.status === stageId && (t.title || '').toLowerCase().includes((searchTerm || '').toLowerCase()));

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(t => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const activeTask = tasks.find(t => t.id === activeId);
    if (!activeTask) return;

    // Find the container we are dragging over
    const overColumn = kanbanStages.find(s => s.id === overId);
    const overTask = tasks.find(t => t.id === overId);
    const overContainerId = overColumn ? overColumn.id : (overTask ? overTask.status : null);

    if (overContainerId && activeTask.status !== overContainerId) {
      setTasks(tasks.map(t => 
        t.id === activeId ? { ...t, status: overContainerId } : t
      ));
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeIndex = tasks.findIndex(t => t.id === activeId);
    const overIndex = tasks.findIndex(t => t.id === overId);

    if (activeIndex !== overIndex && overIndex !== -1) {
      setTasks(arrayMove(tasks, activeIndex, overIndex));
      
      // Update the activity feed for the finalized move
      const task = tasks[activeIndex];
      const targetStage = kanbanStages.find(s => s.id === tasks[overIndex].status);
      if (task && targetStage) {
        // This will be handled by the store's updateTask if we were using it for every step,
        // but since we use setTasks for fluidity, we can notify manually if needed.
        // For now, let's just make it work visually perfectly.
      }
    }
  };

  const handleAddTask = (columnId: string) => {
    setNewTaskColumnId(columnId);
    setIsNewTaskOpen(true);
  };

  const handleAddStage = () => {
    const name = prompt('Enter stage name:');
    if (name) {
      addKanbanStage({
        id: Math.random().toString(36).substr(2, 9),
        name,
        order: kanbanStages.length
      });
      toast.success('Stage added');
    }
  };

  const handleEditStage = (id: string, currentName: string) => {
    const name = prompt('Edit stage name:', currentName);
    if (name) {
      updateKanbanStage(id, { name });
      toast.success('Stage renamed');
    }
  };  const totalTasks = tasks.length;

  const [selectedStageInModal, setSelectedStageInModal] = React.useState<string>(Object.keys(STAGE_PROCESS_MAP)[0]);
  const [selectedProcessInModal, setSelectedProcessInModal] = React.useState<string>(STAGE_PROCESS_MAP[Object.keys(STAGE_PROCESS_MAP)[0]][0]);

  return (
    <>
      <div className="p-6 sm:p-10 lg:p-12 space-y-8 sm:space-y-12 flex flex-col h-[calc(100vh-64px)] overflow-hidden bg-pink-50 text-black">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 shrink-0 border-b border-black/10 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-black tracking-tighter uppercase italic">Kanban Board</h1>
        </div>

        <div className="flex flex-wrap items-center gap-6 lg:gap-12">
           <div className="flex items-center gap-3">
              <p className="text-3xl font-black text-pink-600 italic">{totalTasks < 10 ? `0${totalTasks}` : totalTasks}</p>
              <div className="text-[10px] font-black uppercase tracking-widest text-black/50 leading-tight">Total<br/>Units</div>
           </div>
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40" />
            <input 
              placeholder="Filter units..." 
              className="w-full pl-10 pr-4 py-2 text-sm border border-black/10 bg-black/5 rounded-lg shadow-sm focus:ring-2 ring-pink-500/10 placeholder:text-black/30 text-black outline-none font-black italic"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button onClick={() => handleAddTask(kanbanStages[0]?.id || '')} className="bg-black hover:bg-gray-800 text-white rounded-lg font-black uppercase tracking-widest text-[10px] px-6">
            <Plus className="w-4 h-4 mr-2" /> Add Task
          </Button>
          {!isStaff && (
            <Button variant="ghost" size="icon" onClick={handleAddStage} className="h-10 w-10 text-black/50 hover:text-black hover:bg-black/10 rounded-lg">
              <PlusCircle className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>

      <DndContext 
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-6 flex-1 overflow-x-auto min-h-0 pb-4 no-scrollbar">
          {kanbanStages.sort((a, b) => a.order - b.order).map((col) => (
            <KanbanColumn 
              key={col.id} 
              id={col.id}
              name={col.name}
              tasks={tasksByStage(col.id)}
              projects={projects}
              members={members}
              kanbanStages={kanbanStages}
              updateTask={updateTask}
              deleteTask={deleteTask}
              setEditingTaskId={setEditingTaskId}
              handleAddTask={handleAddTask}
              handleEditStage={handleEditStage}
              deleteKanbanStage={deleteKanbanStage}
              isStaff={isStaff}
            />
          ))}
        </div>

        <DragOverlay>
           {activeTask ? (
             <div className="bg-white p-6 rounded-2xl border-2 border-pink-500 shadow-2xl opacity-90 scale-105 rotate-2">
                <div className="flex items-center gap-2 mb-2">
                   <div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
                   <span className="text-[10px] font-black uppercase tracking-widest text-pink-500">Unit in Transit</span>
                </div>
                <h4 className="text-sm font-bold text-black">{activeTask.title}</h4>
                <p className="text-xs text-black/50 mt-1 line-clamp-1">{activeTask.description}</p>
             </div>
           ) : null}
        </DragOverlay>
      </DndContext>

      {kanbanStages.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center text-black/40 gap-4">
          <PlusCircle className="w-12 h-12 opacity-20" />
          <p className="text-sm font-medium">Create your first Kanban stage to get started</p>
          <Button onClick={handleAddStage} className="bg-black text-white rounded-full px-6">Add Stage</Button>
        </div>
      )}

      {/* Task Creation Modal */}
      <Dialog open={isNewTaskOpen} onOpenChange={(open) => {
        setIsNewTaskOpen(open);
        if (!open) {
          // Reset internal state when closed
          setNewTaskColumnId(null);
        }
      }}>
        <DialogContent className="sm:max-w-md bg-white border border-black/10 shadow-2xl rounded-3xl p-0 overflow-hidden text-black">
          <form onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            addTask({
              id: Math.random().toString(36).substr(2, 9),
              title: fd.get('title') as string,
              status: kanbanStages.find(s => s.name === selectedStageInModal)?.id || newTaskColumnId || kanbanStages[0]?.id || 'concept',
              stage: selectedStageInModal,
              process: selectedProcessInModal,
              assigneeId: fd.get('assigneeId') as string || undefined,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            });
            setIsNewTaskOpen(false);
            toast.success('Task created successfully');
          }} className="p-8">
            <DialogHeader className="mb-8">
              <DialogTitle className="text-2xl font-black text-black uppercase italic tracking-tighter">Initialize Activity</DialogTitle>
              <DialogDescription className="text-black/40 font-bold italic text-xs">Provision a new operational unit in the flow.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-2">
              <div className="grid gap-2">
                <label className="text-[10px] font-black text-black/50 uppercase tracking-widest ml-1">Activity Label</label>
                <Input name="title" placeholder="e.g., Structural Analysis" required className="rounded-xl border-black/10 bg-black/5 px-5 h-12 shadow-sm focus:ring-pink-500/10 placeholder:text-black/30 font-black italic text-black" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <label className="text-[10px] font-black text-black/50 uppercase tracking-widest ml-1">Stage Root</label>
                  <Select value={selectedStageInModal} onValueChange={(val) => {
                    setSelectedStageInModal(val);
                    setSelectedProcessInModal(STAGE_PROCESS_MAP[val][0]);
                  }}>
                    <SelectTrigger className="h-12 bg-black/5 border-black/10 rounded-xl font-black text-xs text-black uppercase italic">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-black/10 rounded-xl shadow-2xl text-black">
                      {Object.keys(STAGE_PROCESS_MAP).map(stage => (
                        <SelectItem key={stage} value={stage} className="font-black text-xs uppercase italic">{stage}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <label className="text-[10px] font-black text-black/50 uppercase tracking-widest ml-1">Process Node</label>
                  <Select value={selectedProcessInModal} onValueChange={setSelectedProcessInModal}>
                    <SelectTrigger className="h-12 bg-black/5 border-black/10 rounded-xl font-black text-xs text-black uppercase italic">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-black/10 rounded-xl shadow-2xl text-black">
                      {STAGE_PROCESS_MAP[selectedStageInModal].map(proc => (
                        <SelectItem key={proc} value={proc} className="font-black text-xs italic">{proc}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <DialogFooter className="mt-10 border-t border-black/10 pt-8 gap-3">
              <DialogClose render={<Button variant="ghost" className="rounded-xl font-black text-black/40 uppercase tracking-widest text-[10px] italic" />}>ABORT</DialogClose>
              <Button type="submit" className="bg-black hover:bg-gray-800 text-white rounded-xl h-12 font-black uppercase tracking-widest text-[10px] px-8 shadow-xl shadow-black/20 italic">DEPLOY UNIT</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  </>
);
}


