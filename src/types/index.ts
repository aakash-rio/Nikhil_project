export type LeadStatus = 'concept' | 'preliminary' | 'approval' | 'construction' | 'interior' | 'handover';

export interface Lead {
  id: string;
  name: string;
  email: string;
  company?: string;
  status: LeadStatus;
  value?: number;
  source?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  name: string;
  avatar?: string;
  role: string;
  email: string;
  phone: string;
  password?: string;
  isActive: boolean;
  isDeleted: boolean;
  permissions?: {
    dashboard?: boolean;
    projects?: boolean;
    projectManagement?: boolean;
    kanbanBoard?: boolean;
    aiWorkspace?: boolean;
    settings?: boolean;
    budget?: boolean;
  };
}

export interface KanbanStage {
  id: string;
  name: string;
  order: number;
}

export interface ProjectProcess {
  id: string;
  name: string;
  order: number;
}

export type TaskStatus = string; // Now dynamic based on stage ID
export type Process = string;

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus; // This will map to KanbanStage.id
  stage: string;
  process: Process;
  projectId?: string;
  assigneeId?: string;
  dependencies?: string[];
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus = 'active' | 'on-hold' | 'completed' | 'none';

export interface ProjectMilestoneItem {
  id: string;
  stage: string;
  process: string;
  status?: string;
  managerId?: string;
  dueDate?: string;
}

export interface Project {
  id: string;
  name: string;
  type?: string;
  description?: string;
  status: ProjectStatus;
  clientId?: string;
  managerId?: string;
  budget?: number;
  progress?: number;
  dueDate?: string;
  milestoneDueDate?: string;
  projectLead?: string;
  teamMemberIds?: string[];
  currentStage?: string;
  currentProcess?: string;
  draftStatus?: ProjectStatus;
  draftManagerId?: string;
  draftDueDate?: string;
  addedMilestones?: ProjectMilestoneItem[];
  createdAt: string;
  updatedAt: string;
}

export interface Activity {
  id: string;
  type: 'project' | 'task' | 'lead' | 'member';
  action: 'created' | 'updated' | 'deleted' | 'status_change';
  message: string;
  userId?: string;
  entityId: string;
  entityName: string;
  createdAt: string;
}

export interface UserRole {
  id: string;
  name: string;
  permissions: string[];
  userCount: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'task_assigned' | 'project_assigned' | 'info';
  read: boolean;
  createdAt: string;
}

export interface WorkspaceState {
  leads: Lead[];
  tasks: Task[];
  projects: Project[];
  kanbanStages: KanbanStage[];
  processes: ProjectProcess[];
  members: TeamMember[];
  activities: Activity[];
  notifications: Notification[];
  roles: UserRole[];
  currentUserId: string | null;
  currentUserRole: 'Admin' | 'Staff' | null;
  setLeads: (leads: Lead[]) => void;
  addLead: (lead: Lead) => void;
  updateLead: (id: string, lead: Partial<Lead>) => void;
  deleteLead: (id: string) => void;
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  setProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, project: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  setKanbanStages: (stages: KanbanStage[]) => void;
  addKanbanStage: (stage: KanbanStage) => void;
  updateKanbanStage: (id: string, stage: Partial<KanbanStage>) => void;
  deleteKanbanStage: (id: string) => void;
  setProcesses: (processes: ProjectProcess[]) => void;
  addProcess: (process: ProjectProcess) => void;
  updateProcess: (id: string, process: Partial<ProjectProcess>) => void;
  deleteProcess: (id: string) => void;
  setMembers: (members: TeamMember[]) => void;
  addMember: (member: TeamMember) => void;
  updateMember: (id: string, member: Partial<TeamMember>) => void;
  deleteMember: (id: string) => void;
  restoreMember: (id: string) => void;
  permanentlyDeleteMember: (id: string) => void;
  addActivity: (activity: Omit<Activity, 'id' | 'createdAt'>) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  setCurrentUserId: (id: string | null) => void;
  addRole: (role: UserRole) => void;
  updateRole: (id: string, role: Partial<UserRole>) => void;
  deleteRole: (id: string) => void;
  clearActivities: () => void;
}
