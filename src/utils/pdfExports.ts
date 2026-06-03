import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Project, Task, TeamMember, Activity } from '@/types';

export const generateProjectPDF = (
  project: Project,
  tasks: Task[],
  members: TeamMember[],
  activities: Activity[],
  leads: any[]
) => {
  const doc = new jsPDF();
  let yPos = 20;

  // Title
  doc.setFontSize(22);
  doc.setTextColor(219, 39, 119); // Pink-600
  doc.text(project.name.toUpperCase(), 14, yPos);
  
  yPos += 10;
  
  // Basic Info
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  
  const leadName = project.clientId ? leads.find(l => l.id === project.clientId)?.name : 'N/A';
  const managerName = project.managerId ? members.find(m => m.id === project.managerId)?.name : 'Unassigned';
  const projectLead = project.projectLead || 'N/A';
  const teamNames = (project.teamMemberIds || []).map(id => members.find(m => m.id === id)?.name).filter(Boolean);
  
  doc.text(`Status: ${project.status.toUpperCase()}`, 14, yPos);
  doc.text(`Client: ${leadName || 'N/A'}`, 80, yPos);
  doc.text(`Lead / Manager: ${managerName || 'N/A'}`, 140, yPos);
  
  yPos += 8;
  doc.text(`Date Initiated: ${new Date(project.createdAt).toLocaleDateString()}`, 14, yPos);
  doc.text(`Due Date: ${project.dueDate ? new Date(project.dueDate).toLocaleDateString() : 'N/A'}`, 80, yPos);
  doc.text(`Project Lead: ${projectLead}`, 140, yPos);
  
  yPos += 8;
  doc.text(`Budget: INR ${(project.budget || 0).toLocaleString('en-IN')}`, 14, yPos);
  doc.text(`Progress: ${project.progress || 0}%`, 80, yPos);
  
  yPos += 15;

  // Assigned Personnel
  if (teamNames.length > 0) {
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('Assigned Personnel', 14, yPos);
    yPos += 6;
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    doc.text(teamNames.join(', '), 14, yPos);
    yPos += 10;
  }
  
  // Project Description
  if (project.description) {
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('Project Description', 14, yPos);
    yPos += 6;
    doc.setFontSize(10);
    doc.setTextColor(80, 80, 80);
    const splitDesc = doc.splitTextToSize(project.description, 180);
    doc.text(splitDesc, 14, yPos);
    yPos += (splitDesc.length * 5) + 10;
  }
  
  // Current Stage
  doc.setFontSize(12);
  doc.setTextColor(0, 0, 0);
  doc.text('Current Workflow State', 14, yPos);
  yPos += 6;
  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(`Active Stage: ${project.currentStage || 'None'}`, 14, yPos);
  doc.text(`Process: ${project.currentProcess || 'None'}`, 80, yPos);
  yPos += 12;

  // Added Milestones
  if (project.addedMilestones && project.addedMilestones.length > 0) {
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('Milestone Events', 14, yPos);
    yPos += 4;
    
    const milestoneData = project.addedMilestones.map(m => [
      m.stage,
      m.process,
      m.status === 'active' ? 'WORKING' : m.status === 'on-hold' ? 'IN PROCESS' : m.status === 'completed' ? 'COMPLETE' : 'NONE',
      members.find(u => u.id === m.managerId)?.name || 'Unassigned',
      m.dueDate ? new Date(m.dueDate).toLocaleDateString() : 'N/A'
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Stage', 'Process', 'Status', 'Staff', 'Due Date']],
      body: milestoneData,
      theme: 'grid',
      headStyles: { fillColor: [249, 168, 212], textColor: [0, 0, 0] },
      styles: { fontSize: 8 },
      margin: { left: 14, right: 14 }
    });
    
    yPos = (doc as any).lastAutoTable.finalY + 12;
  }

  // Tasks
  const projectTasks = tasks.filter(t => t.projectId === project.id);
  if (projectTasks.length > 0) {
    const pageHeight = doc.internal.pageSize.height;
    if (yPos > pageHeight - 40) {
      doc.addPage();
      yPos = 20;
    }
    
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('Project Tasks', 14, yPos);
    yPos += 4;
    
    const taskData = projectTasks.map(t => [
      t.title,
      t.stage,
      t.process,
      t.status,
      members.find(m => m.id === t.assigneeId)?.name || 'Unassigned',
      t.dueDate ? new Date(t.dueDate).toLocaleDateString() : 'N/A'
    ]);
    
    autoTable(doc, {
      startY: yPos,
      head: [['Title', 'Stage', 'Process', 'Status', 'Assignee', 'Due Date']],
      body: taskData,
      theme: 'grid',
      headStyles: { fillColor: [229, 231, 235], textColor: [0, 0, 0] },
      styles: { fontSize: 8 },
      margin: { left: 14, right: 14 }
    });
    
    yPos = (doc as any).lastAutoTable.finalY + 12;
  }
  
  doc.save(`Project_${project.name.replace(/\s+/g, '_')}_Report.pdf`);
};
