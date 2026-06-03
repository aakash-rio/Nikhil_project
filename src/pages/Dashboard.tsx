import * as React from 'react';
import { 
  Users, 
  Briefcase, 
  CheckCircle2, 
  ArrowUpRight, 
  CheckSquare,
  MoreHorizontal,
  DollarSign,
  Edit3,
  Filter,
  Trash2,
  Heart
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/stores/useAppStore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Dashboard() {
  const { projects, leads, tasks, activities, members, currentUserRole, currentUserId, kanbanStages, clearActivities } = useAppStore();
  const [projectFilter, setProjectFilter] = React.useState<'all' | 'active' | 'on-hold' | 'completed'>('all');
  const [isEditMode, setIsEditMode] = React.useState(false);
  
  const isStaff = currentUserRole === 'Staff';
  const showBudget = !isStaff;
  
  const filteredProjects = projects.filter(p => {
    if (projectFilter === 'all') return true;
    return p.status === projectFilter;
  });

  const totalValue = filteredProjects.reduce((acc, curr) => acc + (curr.budget || 0), 0);
  const totalProjectsCount = filteredProjects.length;

  const stats = [
    { 
      label: 'Projects Overview', 
      value: totalProjectsCount < 10 ? `0${totalProjectsCount}` : String(totalProjectsCount), 
      icon: Briefcase, 
      color: 'text-pink-400', 
      bg: 'bg-pink-400/10',
      isLikeable: true,
      hasFilter: true
    },
    ...(showBudget ? [{ 
      label: 'Financial Flow', 
      value: `₹${(totalValue / 1000).toFixed(1)}k`, 
      icon: DollarSign, 
      color: 'text-emerald-400', 
      bg: 'bg-emerald-400/10',
      description: `Targeting ${projectFilter === 'all' ? 'total' : projectFilter} projects`
    }] : []),
  ];

  const projectsByStatus = [
    { name: 'Completed', value: projects.filter(p => p.status === 'completed').length },
    { name: 'In Process', value: projects.filter(p => p.status === 'on-hold').length },
    { name: 'Active', value: projects.filter(p => p.status === 'active').length },
  ];

const financeDistribution = [
    { name: 'Total Portfolio', value: projects.reduce((sum, p) => sum + (p.budget || 0), 0), type: 'all' },
    { name: 'Active', value: projects.filter(p => p.status === 'active').reduce((sum, p) => sum + (p.budget || 0), 0), type: 'active' },
    { name: 'On-Hold', value: projects.filter(p => p.status === 'on-hold').reduce((sum, p) => sum + (p.budget || 0), 0), type: 'on-hold' },
    { name: 'Completed', value: projects.filter(p => p.status === 'completed').reduce((sum, p) => sum + (p.budget || 0), 0), type: 'completed' },
  ];

  const tasksByStageData = (kanbanStages && kanbanStages.length ? kanbanStages : [
    { id: 'concept', name: 'Concept Stage' },
    { id: 'preliminary', name: 'Preliminary Stage' },
    { id: 'approval', name: 'Approval Stage' },
    { id: 'construction', name: 'Construction Stage' },
    { id: 'interior', name: 'Interior Stage' },
    { id: 'handover', name: 'Handover Stage' }
  ]).map(stage => ({
    name: stage.name.replace(" Stage", ""),
    count: tasks.filter(t => t.status === stage.id).length
  }));

  const teamDistributionData = [
    { subject: 'Interior', A: 120, fullMark: 150 },
    { subject: 'Construction', A: 98, fullMark: 150 },
    { subject: 'Design', A: 86, fullMark: 150 },
    { subject: 'Planning', A: 99, fullMark: 150 },
    { subject: 'Sales', A: 85, fullMark: 150 },
    { subject: 'Admin', A: 65, fullMark: 150 },
  ];

  const valuePulseData = [
    { name: 'Mon', value: 4000 },
    { name: 'Tue', value: 3000 },
    { name: 'Wed', value: 2000 },
    { name: 'Thu', value: 2780 },
    { name: 'Fri', value: 1890 },
    { name: 'Sat', value: 2390 },
    { name: 'Sun', value: 3490 },
  ];

  const COLORS = ['#ec4899', '#f472b6', '#db2777', '#fbcfe8'];

  return (
    <div className="p-6 sm:p-10 lg:p-12 space-y-8 sm:space-y-12 max-w-full min-h-[calc(100vh-64px)] overflow-y-auto bg-pink-50 text-black">
      <header className="flex flex-col sm:flex-row sm:items-center justify-end gap-4 mb-2">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <Button 
            onClick={() => setIsEditMode(!isEditMode)}
            className={cn(
              "w-full sm:w-auto h-10 rounded-xl font-black px-4 shadow-sm uppercase tracking-widest text-[10px] italic gap-2 transition-all",
              isEditMode ? "bg-pink-600 hover:bg-pink-700 text-white" : "bg-black hover:bg-gray-800 text-white"
            )}
          >
            <Edit3 className="w-3 h-3" />
            {isEditMode ? "Exit Edit Mode" : "Edit Dashboard"}
          </Button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className={cn("grid grid-cols-1 gap-6", showBudget ? "md:grid-cols-2" : "md:grid-cols-1")}>
        {stats.map((stat, i) => {
          const isClickable = stat.label === 'Projects Overview';
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="w-full"
            >
              <Card 
                onClick={() => {
                  if (isClickable) {
                    window.dispatchEvent(new CustomEvent('change-tab', { detail: 'projects' }));
                  }
                }}
                className={cn(
                  "border border-black/10 shadow-none bg-white rounded-2xl transition-all duration-300",
                  isClickable 
                    ? "group hover:border-pink-500 hover:shadow-lg hover:shadow-pink-500/5 cursor-pointer active:scale-[0.99]" 
                    : "cursor-default"
                )}
              >
                <CardContent className="p-8 flex flex-col justify-between min-h-[180px]">
                  <div className="flex items-center justify-between">
                    <div className={cn("p-4 rounded-2xl transition-colors duration-300", stat.bg)}>
                      <stat.icon className={cn("w-8 h-8", stat.color)} />
                    </div>
                    <div className="flex items-center gap-2">
                      {stat.hasFilter && (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 px-2 text-[10px] font-black uppercase tracking-widest italic text-black/40 hover:bg-black/5 gap-1 focus:outline-none"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Filter className="w-3 h-3" />
                                {projectFilter}
                              </Button>
                            }
                          />
                          <DropdownMenuContent align="end" className="w-40 rounded-xl border-black/10">
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setProjectFilter('all'); }} className="text-[10px] font-black uppercase">All Projects</DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setProjectFilter('active'); }} className="text-[10px] font-black uppercase italic text-pink-500">Active Projects</DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setProjectFilter('on-hold'); }} className="text-[10px] font-black uppercase italic text-orange-500">On-Hold</DropdownMenuItem>
                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setProjectFilter('completed'); }} className="text-[10px] font-black uppercase italic text-emerald-500">Completed</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                      {stat.isLikeable && (
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-black/10 hover:text-red-500 rounded-full transition-all"
                          onClick={(e) => { e.stopPropagation(); }}
                        >
                          <Heart className="w-4 h-4 fill-current" />
                        </Button>
                      )}
                      
                      {isEditMode && (
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-black/20 hover:text-pink-500" onClick={(e) => e.stopPropagation()}>
                           <Edit3 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="space-y-1 mt-6">
                    <div className="flex items-center gap-2">
                      <p className="text-xs md:text-sm font-black text-black/50 uppercase tracking-widest">{stat.label}</p>
                      {isClickable && (
                        <span className="text-[10px] font-black text-pink-500 uppercase tracking-wider bg-pink-50 px-1.5 py-0.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
                          View All →
                        </span>
                      )}
                    </div>
                    <p className="text-4xl md:text-5xl lg:text-6xl font-black text-black tracking-tighter leading-none">{stat.value}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Insights Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Projects By Status Chart */}
        <Card className="border border-black/10 shadow-none bg-white rounded-2xl flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-bold text-black uppercase tracking-wider">Project Split</CardTitle>
            {isEditMode && (
              <Button variant="ghost" size="icon" className="h-8 w-8 text-black/20 hover:text-pink-500">
                 <Edit3 className="w-3.5 h-3.5" />
              </Button>
            )}
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={projectsByStatus} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                  {projectsByStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid rgba(0,0,0,0.1)', color: '#000' }} />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        {showBudget ? (
          <Card className="border border-black/10 shadow-none bg-white rounded-2xl flex flex-col">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base font-bold text-black uppercase tracking-wider">Financial Breakdown (₹)</CardTitle>
              {isEditMode && (
                <Button variant="ghost" size="icon" className="h-8 w-8 text-black/20 hover:text-pink-500">
                   <Edit3 className="w-3.5 h-3.5" />
                </Button>
              )}
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={financeDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                  <XAxis dataKey="name" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v/1000}k`} />
                  <Tooltip 
                    formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, "Amount"]}
                    contentStyle={{ backgroundColor: '#fff', border: '1px solid rgba(0,0,0,0.1)', color: '#000' }} 
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {financeDistribution.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.type === projectFilter ? '#ec4899' : '#e5e7eb'} 
                        className="transition-all duration-500"
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        ) : null}

        {/* Task Balance */}
        <Card className="border border-black/10 shadow-none bg-white rounded-2xl flex flex-col">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="text-base font-bold text-black uppercase tracking-wider">Workflow Equilibrium</CardTitle>
              <CardDescription className="text-xs text-gray-400 font-medium">
                Active task distribution across kanban stages
              </CardDescription>
            </div>
            {isEditMode && (
              <Button variant="ghost" size="icon" className="h-8 w-8 text-black/20 hover:text-pink-500">
                 <Edit3 className="w-3.5 h-3.5" />
              </Button>
            )}
          </CardHeader>
          <CardContent className="h-64 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tasksByStageData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="name" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip 
                  formatter={(val: any) => [`${val} tasks`, "Task Count"]}
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '12px', color: '#000' }} 
                />
                <Line type="monotone" dataKey="count" stroke="#db2777" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Team Pulse Radar Chart */}
        <Card className="border border-black/10 shadow-none bg-white rounded-2xl flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base font-bold text-black uppercase tracking-wider">Team Distribution</CardTitle>
            {isEditMode && (
              <Button variant="ghost" size="icon" className="h-8 w-8 text-black/20 hover:text-pink-500">
                 <Edit3 className="w-3.5 h-3.5" />
              </Button>
            )}
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={teamDistributionData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#666', fontWeight: 'bold' }} />
                <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                <Radar
                  name="Allocation"
                  dataKey="A"
                  stroke="#ec4899"
                  fill="#ec4899"
                  fillOpacity={0.4}
                />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid rgba(0,0,0,0.1)', color: '#000' }} />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Executive Pulse Area Chart */}
        <Card className={cn("border border-black/10 shadow-none bg-white rounded-2xl flex flex-col mt-4 md:col-span-2")}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="space-y-1">
              <CardTitle className="text-base font-bold text-black uppercase tracking-wider">Project Value Pulse</CardTitle>
              <CardDescription className="text-xs text-gray-400 font-medium">Weekly trend of project valuations and financial health</CardDescription>
            </div>
            {isEditMode && (
              <Button variant="ghost" size="icon" className="h-8 w-8 text-black/20 hover:text-pink-500">
                 <Edit3 className="w-3.5 h-3.5" />
              </Button>
            )}
          </CardHeader>
          <CardContent className="h-72 pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={valuePulseData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="name" stroke="#666" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '12px' }}
                />
                <Area type="monotone" dataKey="value" stroke="#ec4899" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className={cn("border border-black/10 shadow-none bg-white rounded-2xl flex flex-col mt-4", !showBudget ? "md:col-span-1" : "md:col-span-2")}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="h-8 w-8 text-black/30 hover:text-red-500 hover:bg-red-50 transition-colors" onClick={() => clearActivities()} title="Clear Activity Log">
                <Trash2 className="w-4 h-4" />
              </Button>
              <CardTitle className="text-base font-black text-black uppercase tracking-wider italic">Stream Flow Activity</CardTitle>
            </div>
            {isEditMode && (
              <Button variant="ghost" size="icon" className="h-8 w-8 text-black/20 hover:text-pink-500">
                 <Edit3 className="w-3.5 h-3.5" />
              </Button>
            )}
          </CardHeader>
          <CardContent className="flex-1 px-4 pb-4 overflow-y-auto max-h-[400px]">
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-4 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-px before:bg-black/10 pt-1">
              {activities.length > 0 ? (
                activities.map((activity, i) => {
                  const member = members.find(m => m.id === activity.userId);
                  const Icon = activity.type === 'project' ? Briefcase : 
                               activity.type === 'task' ? CheckSquare : 
                               activity.type === 'lead' ? Users : ArrowUpRight;
                  const bg = activity.type === 'project' ? 'bg-pink-500/10 border-pink-500/20 text-pink-600' :
                             activity.type === 'task' ? 'bg-pink-400/10 border-pink-400/20 text-black' :
                             activity.type === 'lead' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' :
                             'bg-black/5 border-black/10 text-black/40';

                  const timeAgo = (dateStr: string) => {
                    const diff = Date.now() - new Date(dateStr).getTime();
                    const minutes = Math.floor(diff / 60000);
                    if (minutes < 1) return 'just now';
                    if (minutes < 60) return `${minutes}m ago`;
                    const hours = Math.floor(minutes / 60);
                    if (hours < 24) return `${hours}h ago`;
                    return `${Math.floor(hours / 24)}d ago`;
                  };

                  return (
                    <div key={activity.id} className="relative flex items-start gap-4 group">
                      <div className={cn("flex w-10 h-10 rounded-full border items-center justify-center shrink-0 z-10 transition-transform group-hover:scale-110", bg)}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-sm font-black text-black/70 leading-tight group-hover:text-black transition-colors">{activity.message.replace('on-hold', 'In Process').replace('active', 'Working')}</p>
                        <div className="flex items-center gap-2 text-[10px] text-black/30 font-black uppercase italic">
                          <Avatar className="w-5 h-5 border border-black/10">
                            <AvatarFallback className="text-[8px] font-black bg-black/5 text-black/40">
                              {member?.avatar || 'AI'}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-black">{timeAgo(activity.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-12 text-black/20 text-sm font-black italic uppercase tracking-widest">
                  No recent activity logged yet.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}


