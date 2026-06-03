import { Lead, Task, Project, TeamMember, Activity, UserRole } from '../types';

/**
 * NICHEKALA API SERVICE
 * This service centralizes all data fetching logic. 
 * Replace these placeholder implementations with actual fetch/axios calls
 * when the backend is ready.
 */

const BASE_URL = '/api';

export const api = {
  // --- LEADS ---
  leads: {
    list: async (): Promise<Lead[]> => {
      // return fetch(`${BASE_URL}/leads`).then(r => r.json());
      return [];
    },
    create: async (data: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>): Promise<Lead> => {
      // return fetch(`${BASE_URL}/leads`, { method: 'POST', body: JSON.stringify(data) }).then(r => r.json());
      return {} as Lead;
    },
    update: async (id: string, data: Partial<Lead>): Promise<Lead> => {
      // return fetch(`${BASE_URL}/leads/${id}`, { method: 'PUT', body: JSON.stringify(data) }).then(r => r.json());
      return {} as Lead;
    },
    delete: async (id: string): Promise<void> => {
      // await fetch(`${BASE_URL}/leads/${id}`, { method: 'DELETE' });
    },
  },

  // --- PROJECTS ---
  projects: {
    list: async (): Promise<Project[]> => {
      return [];
    },
    create: async (data: any): Promise<Project> => {
      return {} as Project;
    },
    update: async (id: string, data: Partial<Project>): Promise<Project> => {
      return {} as Project;
    },
    delete: async (id: string): Promise<void> => {
    },
  },

  // --- TASKS ---
  tasks: {
    list: async (projectId?: string): Promise<Task[]> => {
      return [];
    },
    create: async (data: any): Promise<Task> => {
      return {} as Task;
    },
    update: async (id: string, data: Partial<Task>): Promise<Task> => {
      return {} as Task;
    },
    delete: async (id: string): Promise<void> => {
    },
  },

  // --- STAFF / USERS ---
  members: {
    list: async (): Promise<TeamMember[]> => {
      return [];
    },
    create: async (data: any): Promise<TeamMember> => {
      return {} as TeamMember;
    },
    update: async (id: string, data: Partial<TeamMember>): Promise<TeamMember> => {
      return {} as TeamMember;
    },
    delete: async (id: string): Promise<void> => {
    },
    restore: async (id: string): Promise<void> => {
    },
    permanentlyDelete: async (id: string): Promise<void> => {
    },
  },

  // --- CONFIG / KANBAN ---
  config: {
    getKanban: async () => {
      return { stages: [], processes: [] };
    },
    getRoles: async (): Promise<UserRole[]> => {
      return [];
    }
  },

  // --- ACTIVITIES ---
  activities: {
    list: async (): Promise<Activity[]> => {
      return [];
    }
  }
};
