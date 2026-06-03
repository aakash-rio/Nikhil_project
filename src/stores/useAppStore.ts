import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Lead, Task, Project, WorkspaceState, KanbanStage, ProjectProcess, TeamMember, Activity, Notification } from '../types';

const INITIAL_STAGES: KanbanStage[] = [
  { id: 'concept', name: 'Concept Stage', order: 0 },
  { id: 'preliminary', name: 'Preliminary Drawing Stage', order: 1 },
  { id: 'approval', name: 'Approval Stage', order: 2 },
  { id: 'construction', name: 'Construction Stage', order: 3 },
  { id: 'interior', name: 'Interior Execution Stage', order: 4 },
  { id: 'handover', name: 'Handover Stage', order: 5 },
];

export const STAGE_PROCESS_MAP: Record<string, string[]> = {
  'Concept Stage': [
    'Site visit', 'Site Survey', 'Client Questionnaire', 'Client Meeting', 
    'Finalizing Brief', 'Site Analysis', 'Vaastu Zoning', 'Spatial Zoning', 
    'Mood Board', 'Conceptual 3D', 'Client Presentation - 1', 'Sign Off'
  ],
  'Preliminary Drawing Stage': [
    'Design Iterations', 'Furniture Layout', 'Floor Plans', '3D View', 
    'Physical Model Study', 'Vaastu Compliance', 'Day Light Analysis', 
    'Circulation Diagram', 'Client Presentation - 2', 'Revision', 
    'Client Presentation - 3', 'Sign Off'
  ],
  'Approval Stage': [
    'Send for Building Permission Approval', 'Soil Test', 'Structural Drawings', 
    'MEP Drawings', 'Bill Of Quantitities', 'Drawing List Preparation'
  ],
  'Construction Stage': [
    'Architectural Working Drawings Set 1', 'Structural Set of Drawings', 
    'Architectural Working Drawings Set 2', 'MEP Set of Drawings', 
    'Final Bill of Quantities', 'Client Presentation - 4', 'Interior 3D Views', 
    'Tile Selection', 'Material Finishes Selection', 'Architectural Working Drawings Set 3', 
    'Client Presentation - 5', 'Revision', 'Client Presentation - 6'
  ],
  'Interior Execution Stage': [
    'Cabinetry Drawings', 'False Ceiling Drawings', 'Product/artefacts selection', 
    'Furniture Selection', 'Lighting Layout', 'Interior BOQ', 
    'Client Presentation - 7', 'Site Inspection'
  ],
  'Handover Stage': [
    'Final Quality Check', 'Handover Documentation', 'Client Sign-off', 'Project Closure'
  ]
};

const INITIAL_PROCESSES: ProjectProcess[] = [
  { id: 'visit', name: 'Site Visit', order: 0 },
  { id: 'survey', name: 'Site Survey', order: 1 },
  { id: 'questionnaire', name: 'Client Questionnaire', order: 2 },
  { id: 'meeting', name: 'Client Meeting', order: 3 },
  { id: 'brief', name: 'Finalizing Brief', order: 4 },
  { id: 'analysis', name: 'Site Analysis', order: 5 },
  { id: 'vaastu', name: 'Vaastu Zoning', order: 6 },
  { id: 'spatial', name: 'Spatial Zoning', order: 7 },
  { id: 'moodboard', name: 'Mood Board', order: 8 },
  { id: '3d', name: 'Conceptual 3D', order: 9 },
  { id: 'presentation', name: 'Client Presentation', order: 10 },
  { id: 'signoff', name: 'Sign Off', order: 11 },
];

const INITIAL_MEMBERS: TeamMember[] = [
  { 
    id: 'admin-1', 
    name: 'Admin User', 
    role: 'Admin', 
    email: 'admin@nichekala.com', 
    phone: '+910000000000', 
    password: 'admin123',
    isActive: true, 
    isDeleted: false,
    permissions: {
      dashboard: true,
      projects: true,
      projectManagement: true,
      kanbanBoard: true,
      aiWorkspace: true,
      settings: true,
      budget: true
    }
  },
  { 
    id: 'user-1', 
    name: 'test test', 
    role: 'Staff', 
    email: 'saleystbdm@gmail.com', 
    phone: '+918438509168', 
    password: '1234',
    isActive: true, 
    isDeleted: false,
    permissions: {
      dashboard: true,
      projects: true,
      projectManagement: true,
      kanbanBoard: true,
      aiWorkspace: true,
      settings: true,
      budget: true
    }
  },
  { 
    id: 'user-2', 
    name: 'Dhanush Anand', 
    role: 'Staff', 
    email: 'dhanushanand3073@gmail.com', 
    phone: '+916381028271', 
    password: '1234',
    isActive: true, 
    isDeleted: false,
    permissions: {
      dashboard: true,
      projects: true,
      projectManagement: true,
      kanbanBoard: true,
      aiWorkspace: true,
      settings: true,
      budget: true
    }
  },
  { 
    id: 'user-3', 
    name: 'Sabarish Intern', 
    role: 'Staff', 
    email: 'sabarish.mrstor@gmail.com', 
    phone: '+918124476063', 
    password: '1234',
    isActive: false, 
    isDeleted: false,
    permissions: {
      dashboard: true,
      projects: true,
      projectManagement: true,
      kanbanBoard: true,
      aiWorkspace: true,
      settings: true,
      budget: true
    }
  },
  { 
    id: 'user-4', 
    name: 'Revathy Intern', 
    role: 'Staff', 
    email: 'senthilsrevathy@gmail.com', 
    phone: '+919042340325', 
    password: '1234',
    isActive: false, 
    isDeleted: false,
    permissions: {
      dashboard: true,
      projects: true,
      projectManagement: true,
      kanbanBoard: true,
      aiWorkspace: true,
      settings: true,
      budget: true
    }
  },
  { 
    id: 'user-5', 
    name: 'Vignesh Sakthivel', 
    role: 'Staff', 
    email: 'vignesh4859@gmail.com', 
    phone: '+919629205061', 
    password: '1234',
    isActive: true, 
    isDeleted: false,
    permissions: {
      dashboard: true,
      projects: true,
      projectManagement: true,
      kanbanBoard: true,
      aiWorkspace: true,
      settings: true,
      budget: true
    }
  },
];

const INITIAL_ACTIVITIES: Activity[] = [];

// ... (INITIAL_LEADS, INITIAL_PROJECTS, INITIAL_TASKS)

const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-1',
    name: 'Aether Group',
    company: 'Strategic Enterprise Client',
    email: 'contact@aether.ai',
    status: 'approval',
    value: 240000,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'lead-2',
    name: 'Lumina Corp',
    company: 'Tech Infrastructure',
    email: 'info@lumina.com',
    status: 'construction',
    value: 1200000,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'lead-3',
    name: 'Nature Estates',
    company: 'Residential Developer',
    email: 'hello@natureestates.com',
    status: 'preliminary',
    value: 450000,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'lead-4',
    name: 'City Council',
    company: 'Public Works',
    email: 'projects@citycouncil.gov',
    status: 'concept',
    value: 80000,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const INITIAL_PROJECTS: Project[] = [
  {
    id: 'project-1',
    name: 'Skyline Residence',
    type: 'Architectural Design',
    clientId: 'lead-1',
    managerId: 'user-1',
    status: 'active',
    progress: 65,
    budget: 240000,
    dueDate: '2024-12-31',
    description: 'A modern high-rise residential project overlooking the bay area, focusing on sustainable living and premium architectural finishes.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'project-2',
    name: 'Lumina Tech Hub',
    type: 'Interior Fitout',
    clientId: 'lead-2',
    managerId: 'user-2',
    status: 'active',
    progress: 15,
    budget: 1200000,
    dueDate: '2025-03-15',
    description: 'State-of-the-art office space for a leading tech firm, featuring collaborative zones, AI-integrated meeting rooms, and ergonomic workspaces.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'project-3',
    name: 'Green Valley Villas',
    type: 'Residential Complex',
    clientId: 'lead-3',
    managerId: 'user-3',
    status: 'active',
    progress: 92,
    budget: 450000,
    dueDate: '2024-10-20',
    description: 'Luxury villa complex nestled in Green Valley, with a focus on blending modern architecture with natural landscape elements.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'project-4',
    name: 'Oceanic Pier Renovation',
    type: 'Public Infra',
    clientId: 'lead-4',
    managerId: 'user-4',
    status: 'on-hold',
    progress: 40,
    budget: 80000,
    dueDate: '2025-01-10',
    description: 'Revitalizing the historic oceanic pier with modern structural reinforcements and public amenity additions.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Site Survey Protocol',
    status: 'concept',
    stage: 'Concept Stage',
    process: 'Site Survey',
    projectId: 'project-1',
    assigneeId: 'user-4',
    dueDate: '2024-10-20',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'task-2',
    title: 'Structural Load Analysis',
    status: 'approval',
    stage: 'Approval Stage',
    process: 'Structural Drawings',
    projectId: 'project-1',
    assigneeId: 'user-2',
    dueDate: '2024-10-15',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

// Re-defining state to include new fields and actions
export const useAppStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      leads: INITIAL_LEADS,
      tasks: INITIAL_TASKS,
      projects: INITIAL_PROJECTS,
      kanbanStages: INITIAL_STAGES,
      processes: INITIAL_PROCESSES,
      members: INITIAL_MEMBERS,
      activities: INITIAL_ACTIVITIES,
      notifications: [],
      
      roles: [
        { id: 'role-1', name: 'Manager', permissions: Array(200).fill('perm'), userCount: 0 }
      ],
      currentUserId: null,
      currentUserRole: null,
      
      setLeads: (leads) => set({ leads }),
      setCurrentUserId: (id) => set({ currentUserId: id }),
      addRole: (role) => set((state) => ({ roles: [...state.roles, role] })),
      updateRole: (id, updatedRole) => set((state) => ({
        roles: state.roles.map((r) => r.id === id ? { ...r, ...updatedRole } : r)
      })),
      deleteRole: (id) => set((state) => ({ roles: state.roles.filter((r) => r.id !== id) })),
      addLead: (lead) => set((state) => {
        const activity: Activity = {
          id: Math.random().toString(36).substr(2, 9),
          type: 'lead',
          action: 'created',
          message: `New lead added: ${lead.name}`,
          entityId: lead.id,
          entityName: lead.name,
          createdAt: new Date().toISOString()
        };
        return { 
          leads: [...state.leads, lead],
          activities: [activity, ...state.activities].slice(0, 50)
        };
      }),
      updateLead: (id, updatedLead) => 
        set((state) => ({ 
          leads: state.leads.map((l) => (l.id === id ? { ...l, ...updatedLead, updatedAt: new Date().toISOString() } : l)) 
        })),
      deleteLead: (id) => set((state) => ({ leads: state.leads.filter((l) => l.id !== id) })),
      
      setTasks: (tasks) => set({ tasks }),
      addTask: (task) => set((state) => {
        const activity: Activity = {
          id: Math.random().toString(36).substr(2, 9),
          type: 'task',
          action: 'created',
          message: `New task added: ${task.title}`,
          entityId: task.id,
          entityName: task.title,
          createdAt: new Date().toISOString()
        };
        return { 
          tasks: [...state.tasks, task],
          activities: [activity, ...state.activities].slice(0, 50)
        };
      }),
      updateTask: (id, updatedTask) => 
        set((state) => {
          const task = state.tasks.find(t => t.id === id);
          const updates: Partial<WorkspaceState> = {
            tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updatedTask, updatedAt: new Date().toISOString() } : t))
          };
          
          if (task) {
            const newActivities: Activity[] = [];
            const newNotifications: Notification[] = [];

            if (updatedTask.status && updatedTask.status !== task.status) {
              newActivities.push({
                id: Math.random().toString(36).substr(2, 9),
                type: 'task',
                action: 'status_change',
                message: `Task "${task.title}" moved to ${updatedTask.status}`,
                entityId: id,
                entityName: task.title,
                createdAt: new Date().toISOString()
              });
            }

            if (updatedTask.assigneeId && updatedTask.assigneeId !== task.assigneeId) {
              newNotifications.push({
                id: Math.random().toString(36).substr(2, 9),
                userId: updatedTask.assigneeId,
                title: 'New Task Assigned',
                message: `You have been assigned to task: ${task.title}`,
                type: 'task_assigned',
                read: false,
                createdAt: new Date().toISOString()
              });
            }

            if (newActivities.length > 0) {
              updates.activities = [...newActivities, ...state.activities].slice(0, 50);
            }
            if (newNotifications.length > 0) {
              updates.notifications = [...newNotifications, ...state.notifications].slice(0, 100);
            }
          }
          
          return updates;
        }),
      deleteTask: (id) => set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),
      
      setProjects: (projects) => set({ projects }),
      addProject: (project) => set((state) => {
        const activity: Activity = {
          id: Math.random().toString(36).substr(2, 9),
          type: 'project',
          action: 'created',
          message: `New project created: ${project.name}`,
          entityId: project.id,
          entityName: project.name,
          createdAt: new Date().toISOString()
        };
        return { 
          projects: [...state.projects, project],
          activities: [activity, ...state.activities].slice(0, 50)
        };
      }),
      updateProject: (id, updatedProject) => 
        set((state) => {
          const project = state.projects.find(p => p.id === id);
          const updates: Partial<WorkspaceState> = {
            projects: state.projects.map((p) => (p.id === id ? { ...p, ...updatedProject, updatedAt: new Date().toISOString() } : p))
          };
          
          const newActivities: Activity[] = [];
          const newNotifications: Notification[] = [];
          
          if (project) {
            if (updatedProject.status && updatedProject.status !== project.status) {
              newActivities.push({
                id: Math.random().toString(36).substr(2, 9),
                type: 'project',
                action: 'status_change',
                message: `Project "${project.name}" status changed to ${updatedProject.status}`.replace('on-hold', 'In Process').replace('active', 'Working').replace('completed', 'Completed').replace('none', 'None'),
                entityId: id,
                entityName: project.name,
                createdAt: new Date().toISOString()
              });
            }
            if (updatedProject.managerId && updatedProject.managerId !== project.managerId) {
              newNotifications.push({
                id: Math.random().toString(36).substr(2, 9),
                userId: updatedProject.managerId,
                title: 'Project Lead Assigned',
                message: `You have been appointed as the lead manager for: ${project.name}`,
                type: 'project_assigned',
                read: false,
                createdAt: new Date().toISOString()
              });
            }

            if (updatedProject.teamMemberIds && JSON.stringify(updatedProject.teamMemberIds) !== JSON.stringify(project.teamMemberIds || [])) {
              const newIds = updatedProject.teamMemberIds.filter(id => !(project.teamMemberIds || []).includes(id));
              newIds.forEach(userId => {
                newNotifications.push({
                  id: Math.random().toString(36).substr(2, 9),
                  userId,
                  title: 'New Project Assignment',
                  message: `You have been assigned to the team for project: ${project.name}`,
                  type: 'project_assigned',
                  read: false,
                  createdAt: new Date().toISOString()
                });
              });
            }
            if (updatedProject.currentStage && updatedProject.currentStage !== project.currentStage) {
              newActivities.push({
                id: Math.random().toString(36).substr(2, 9),
                type: 'project',
                action: 'updated',
                message: `Project "${project.name}" milestone stage updated to "${updatedProject.currentStage}"`,
                entityId: id,
                entityName: project.name,
                createdAt: new Date().toISOString()
              });
            }
            if (updatedProject.currentProcess && updatedProject.currentProcess !== project.currentProcess) {
              newActivities.push({
                id: Math.random().toString(36).substr(2, 9),
                type: 'project',
                action: 'updated',
                message: `Project "${project.name}" milestone process updated to "${updatedProject.currentProcess}"`,
                entityId: id,
                entityName: project.name,
                createdAt: new Date().toISOString()
              });
            }
          }
          
          if (newActivities.length > 0 || newNotifications.length > 0) {
            if (newActivities.length > 0) updates.activities = [...newActivities, ...state.activities].slice(0, 50);
            if (newNotifications.length > 0) updates.notifications = [...newNotifications, ...state.notifications].slice(0, 100);
          }
          
          return updates;
        }),
      deleteProject: (id) => set((state) => ({ projects: state.projects.filter((p) => p.id !== id) })),

      setKanbanStages: (kanbanStages) => set({ kanbanStages }),
      addKanbanStage: (stage) => set((state) => {
        if (state.kanbanStages.find((s) => s.id === stage.id)) {
          return state;
        }
        return { kanbanStages: [...state.kanbanStages, stage] };
      }),
      updateKanbanStage: (id, updatedStage) =>
        set((state) => ({
          kanbanStages: state.kanbanStages.map((s) => (s.id === id ? { ...s, ...updatedStage } : s))
        })),
      deleteKanbanStage: (id) => set((state) => ({ kanbanStages: state.kanbanStages.filter((s) => s.id !== id) })),

      setProcesses: (processes) => set({ processes }),
      addProcess: (process) => set((state) => {
        if (state.processes.find((p) => p.id === process.id)) {
          return state;
        }
        return { processes: [...state.processes, process] };
      }),
      updateProcess: (id, updatedProcess) =>
        set((state) => ({
          processes: state.processes.map((p) => (p.id === id ? { ...p, ...updatedProcess } : p))
        })),
      deleteProcess: (id) => set((state) => ({ processes: state.processes.filter((p) => p.id !== id) })),

      setMembers: (members) => set({ members }),
      addMember: (member) => set((state) => {
        // Prevent duplicate IDs
        if (state.members.find(m => m.id === member.id)) {
          return state;
        }
        return { members: [...state.members, member] };
      }),
      updateMember: (id, updatedMember) =>
        set((state) => ({
          members: state.members.map((m) => (m.id === id ? { ...m, ...updatedMember } : m))
        })),
      deleteMember: (id) => set((state) => ({
        members: state.members.map((m) => m.id === id ? { ...m, isDeleted: true } : m)
      })),
      restoreMember: (id) => set((state) => ({
        members: state.members.map((m) => m.id === id ? { ...m, isDeleted: false } : m)
      })),
      permanentlyDeleteMember: (id) => set((state) => ({
        members: state.members.filter((m) => m.id !== id)
      })),

      addActivity: (activityData) => set((state) => ({
        activities: [{
          ...activityData,
          id: Math.random().toString(36).substr(2, 9),
          createdAt: new Date().toISOString()
        }, ...state.activities].slice(0, 50)
      })),
      addNotification: (notificationData) => set((state) => ({
        notifications: [{
          ...notificationData,
          id: Math.random().toString(36).substr(2, 9),
          read: false,
          createdAt: new Date().toISOString()
        }, ...state.notifications].slice(0, 100)
      })),
      markNotificationRead: (id) => set((state) => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n)
      })),
      clearActivities: () => set({ activities: [] }),
    }),
    {
      name: 'nichekala-storage',
    }
  )
);
