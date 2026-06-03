import * as fs from 'fs';
import * as path from 'path';

const filePath = path.resolve(process.cwd(), 'src/pages/Projects.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Normalize line endings
content = content.replace(/\r\n/g, '\n');

// 1. Replace Assigned Staff selector
const staffSelectorTarget = `                                  {/* 4. Assigned Staff Selector */}
                                  <div className="space-y-1">
                                     <label className="text-[9px] font-black text-pink-600 uppercase tracking-widest block">Assigned Staff</label>
                                     <Select 
                                       value={selectedProject.managerId || ''} 
                                       onValueChange={(val) => {
                                         updateProject(selectedProject.id, { managerId: val });
                                         toast.success(\`Staff assigned successfully.\`);
                                       }}
                                     >
                                       <SelectTrigger className="h-9 text-xs font-bold border-gray-200 bg-white text-gray-900 rounded-lg">
                                         <SelectValue placeholder="Assign Staff">
                                           {members.find(m => m.id === selectedProject.managerId)?.name || 'Assign Staff'}
                                         </SelectValue>
                                       </SelectTrigger>
                                       <SelectContent className="bg-white text-black border-gray-200 font-bold z-50">
                                         {members.map(member => (
                                           <SelectItem key={member.id} value={member.id} className="text-xs font-bold text-black cursor-pointer hover:bg-pink-50">
                                             {member.name}
                                           </SelectItem>
                                         ))}
                                       </SelectContent>
                                     </Select>
                                  </div>`;

const staffSelectorReplacement = `                                  {/* 4. Assigned Staff Selector */}
                                  <div className="space-y-1">
                                     <label className="text-[9px] font-black text-pink-600 uppercase tracking-widest block font-bold">Assigned Staff</label>
                                     <Select 
                                       value={selectedProject.managerId || 'none'} 
                                       onValueChange={(val) => {
                                         updateProject(selectedProject.id, { managerId: val === 'none' ? '' : val });
                                         toast.success(val === 'none' ? "Staff unassigned" : "Staff assigned successfully.");
                                       }}
                                     >
                                       <SelectTrigger className="h-9 text-xs font-bold border-gray-200 bg-white text-gray-900 rounded-lg">
                                         <SelectValue placeholder="Assign Staff">
                                           {members.find(m => m.id === selectedProject.managerId)?.name || 'None (Unassigned)'}
                                         </SelectValue>
                                       </SelectTrigger>
                                       <SelectContent className="bg-white text-black border-gray-200 font-bold z-50">
                                         <SelectItem value="none" className="text-xs font-bold text-red-500 uppercase cursor-pointer hover:bg-pink-50">None (Unassigned)</SelectItem>
                                         {members.map(member => (
                                           <SelectItem key={member.id} value={member.id} className="text-xs font-bold text-black cursor-pointer hover:bg-pink-50">
                                             {member.name}
                                           </SelectItem>
                                         ))}
                                       </SelectContent>
                                     </Select>
                                  </div>`;

if (content.indexOf(staffSelectorTarget) !== -1) {
  content = content.replace(staffSelectorTarget, staffSelectorReplacement);
  console.log('1. Assigned Staff Selector replaced successfully!');
} else {
  // Let's try with font-bold labels in target just in case
  const alternativeTarget = staffSelectorTarget.replace(
    `label className="text-[9px] font-black text-pink-600 uppercase tracking-widest block"`,
    `label className="text-[9px] font-black text-pink-600 uppercase tracking-widest block font-bold"`
  );
  if (content.indexOf(alternativeTarget) !== -1) {
    content = content.replace(alternativeTarget, staffSelectorReplacement);
    console.log('1. Assigned Staff Selector (with font-bold) replaced successfully!');
  } else {
    console.log('Warning: Assigned Staff target not found exactly!');
  }
}

// 2. Replace draft milestone items add list (edit mode)
const draftListTarget = `                                       {(selectedProject.addedMilestones || []).length === 0 ? (
                                          <div className="text-center py-5 bg-white/40 border border-dashed border-pink-200/50 rounded-xl">
                                             <p className="text-xs text-gray-400 font-bold">No drafted milestone items. Select an Active Stage, Current Process, Status, Assigned Staff and Due Date above, then click "+ Add Current Pair" to add it to the tracking list.</p>
                                          </div>
                                       ) : (
                                          <div className="space-y-2 bg-white/75 p-3 rounded-xl border border-pink-100 max-h-48 overflow-y-auto w-full">
                                             {(selectedProject.addedMilestones || []).map((milestone) => (
                                                <div key={milestone.id} className="flex items-start justify-between bg-white px-3.5 py-3 rounded-lg border border-gray-100 hover:border-pink-300 transition-colors shadow-none gap-2">
                                                   <div className="space-y-2 flex-1 min-w-0 pr-2">
                                                      <div className="flex items-center gap-2 text-xs flex-wrap">
                                                         <Badge className="bg-pink-100/70 text-pink-700 border-none font-bold text-[8px] px-1 rounded-sm uppercase">Draft</Badge>
                                                         <span className="text-xs font-black text-gray-900 uppercase">{milestone.stage}</span>
                                                         <span className="text-gray-400 font-bold">→</span>
                                                         <span className="text-xs font-bold text-pink-600">{milestone.process}</span>
                                                      </div>
                                                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-gray-500 font-medium">
                                                         <div className="flex items-center gap-1">
                                                            <span className="text-gray-400 font-black uppercase text-[8px] tracking-wider">Status:</span>
                                                            <span className={cn(
                                                              "font-bold uppercase text-[9px]",
                                                              (milestone.status || selectedProject.status) === 'active' ? 'text-pink-600' :
                                                              (milestone.status || selectedProject.status) === 'on-hold' ? 'text-amber-500' :
                                                              'text-green-600'
                                                            )}>
                                                               {(milestone.status || selectedProject.status) === 'active' ? 'Working' : (milestone.status || selectedProject.status) === 'on-hold' ? 'In-Process' : 'Complete'}
                                                            </span>
                                                         </div>
                                                         <div className="flex items-center gap-1">
                                                            <span className="text-gray-400 font-black uppercase text-[8px] tracking-wider">Staff:</span>
                                                            <span className="font-bold text-gray-700">{members.find(m => m.id === (milestone.managerId || selectedProject.managerId))?.name || 'Unassigned'}</span>
                                                         </div>
                                                         <div className="flex items-center gap-1">
                                                            <span className="text-gray-400 font-black uppercase text-[8px] tracking-wider">Due:</span>
                                                            <span className="font-bold text-gray-700">
                                                               {(milestone.dueDate || selectedProject.dueDate) ? new Date(milestone.dueDate || selectedProject.dueDate!).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'}) : 'N/A'}
                                                            </span>
                                                         </div>
                                                      </div>
                                                   </div>
                                                   <div className="flex items-center gap-1 self-center">
                                                       <Button
                                                          type="button"
                                                          variant="ghost"
                                                          size="icon"
                                                          className="h-7 w-7 text-pink-500 hover:text-pink-700 hover:bg-pink-50 rounded-md cursor-pointer"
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
                                                          className="h-7 w-7 text-red-400 hover:text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                                                          onClick={() => {
                                                            const updated = (selectedProject.addedMilestones || []).filter(item => item.id !== milestone.id);
                                                            updateProject(selectedProject.id, { addedMilestones: updated });
                                                            toast.success("Milestone removed");
                                                          }}
                                                       >
                                                          <Trash2 className="w-3.5 h-3.5" />
                                                       </Button>
                                                   </div>
                                                </div>
                                             ))}
                                          </div>
                                       )}`;

const draftListReplacement = `                                       {(selectedProject.addedMilestones || []).length === 0 ? (
                                          <div className="text-center py-5 bg-white/40 border border-dashed border-pink-200/50 rounded-xl">
                                             <p className="text-xs text-gray-400 font-bold">No drafted milestone items. Select an Active Stage, Current Process, Status, Assigned Staff and Due Date above, then click "+ Add Current Pair" to add it to the tracking list.</p>
                                          </div>
                                       ) : (
                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto w-full p-1 bg-white/40 rounded-xl border border-pink-100/55">
                                             {(selectedProject.addedMilestones || []).map((milestone) => (
                                                <div key={milestone.id} className="bg-white px-4 py-3 pb-4 rounded-xl border border-gray-150 transition-colors hover:border-pink-300 shadow-sm text-left flex flex-col justify-between min-h-[110px] gap-2.5 relative">
                                                   <div className="flex items-start justify-between gap-2">
                                                      <div className="flex items-center gap-1">
                                                         <Badge className="bg-pink-100/70 text-pink-700 border-none font-bold text-[8px] px-1 rounded-sm uppercase mr-1">Draft</Badge>
                                                         <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider">STAGE</span>
                                                         <span className="text-xs font-black text-gray-900 uppercase tracking-widest flex items-center gap-1">
                                                            {milestone.stage} 
                                                            <span className="text-pink-600 font-extrabold text-[10px]">→</span>
                                                         </span>
                                                      </div>

                                                      <div className="flex items-center gap-1 shrink-0">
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
                                                               {(milestone.status || selectedProject.status) === 'active' ? 'WORKING' : (milestone.status || selectedProject.status) === 'on-hold' ? 'IN-PROCESS' : 'COMPLETE'}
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
                                       )}`;

if (content.indexOf(draftListTarget) !== -1) {
  content = content.replace(draftListTarget, draftListReplacement);
  console.log('2. Draft milestone list replaced successfully!');
} else {
  console.log('Warning: Draft milestone list target not found exactly!');
}

// 3. Replace read-only milestone journey list
const readOnlyTarget = `                                     {(selectedProject.addedMilestones || []).length === 0 ? (
                                        <p className="text-xs text-gray-400 italic bg-white/30 p-4 border border-dashed rounded-xl text-center font-bold">No active milestone journey items defined yet. Edit project to build your workflow history.</p>
                                     ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
                                           {(selectedProject.addedMilestones || []).map((milestone) => (
                                              <div key={milestone.id} className="flex items-start justify-between bg-white px-3.5 py-3 rounded-xl border border-gray-150 hover:border-pink-300 transition-colors shadow-sm text-left gap-2">
                                                 <div className="space-y-2 flex-1 min-w-0 pr-2">
                                                    <div className="flex items-center gap-2 text-xs flex-wrap">
                                                       <Badge className="bg-gray-150 text-gray-800 text-[9px] font-black uppercase tracking-wider rounded-md border-none px-2 py-0.5">Stage</Badge>
                                                       <span className="text-xs font-black text-gray-900 uppercase">{milestone.stage}</span>
                                                       <span className="text-gray-400 font-bold">→</span>
                                                       <span className="text-xs font-bold text-pink-600">{milestone.process}</span>
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-gray-500 font-medium">
                                                       <div className="flex items-center gap-1">
                                                          <span className="text-gray-400 font-black uppercase text-[8px] tracking-wider">Status:</span>
                                                          <span className={cn(
                                                            "font-bold uppercase text-[9px]",
                                                            (milestone.status || selectedProject.status) === 'active' ? 'text-pink-600' :
                                                            (milestone.status || selectedProject.status) === 'on-hold' ? 'text-amber-500' :
                                                            'text-green-600'
                                                          )}>
                                                             {(milestone.status || selectedProject.status) === 'active' ? 'Working' : (milestone.status || selectedProject.status) === 'on-hold' ? 'In-Process' : 'Complete'}
                                                          </span>
                                                       </div>
                                                       <div className="flex items-center gap-1">
                                                          <span className="text-gray-400 font-black uppercase text-[8px] tracking-wider">Staff:</span>
                                                          <span className="font-bold text-gray-700">{members.find(m => m.id === (milestone.managerId || selectedProject.managerId))?.name || 'Unassigned'}</span>
                                                       </div>
                                                       <div className="flex items-center gap-1">
                                                          <span className="text-gray-400 font-black uppercase text-[8px] tracking-wider">Due:</span>
                                                          <span className="font-bold text-gray-700">
                                                             {(milestone.dueDate || selectedProject.dueDate) ? new Date(milestone.dueDate || selectedProject.dueDate!).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'}) : 'N/A'}
                                                          </span>
                                                       </div>
                                                    </div>
                                                 </div>
                                                 <div className="flex items-center gap-1 self-center">
                                                    <Button
                                                       type="button"
                                                       variant="ghost"
                                                       size="icon"
                                                       className="h-7 w-7 text-pink-500 hover:text-pink-700 hover:bg-pink-50 rounded-md cursor-pointer"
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
                                                       className="h-7 w-7 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg cursor-pointer transition-all border border-transparent hover:border-red-100 shadow-none"
                                                       onClick={() => {
                                                         const updated = (selectedProject.addedMilestones || []).filter(item => item.id !== milestone.id);
                                                         updateProject(selectedProject.id, { addedMilestones: updated });
                                                         toast.success("Milestone deleted successfully");
                                                       }}
                                                    >
                                                       <Trash2 className="w-3.5 h-3.5" />
                                                    </Button>
                                                 </div>
                                              </div>
                                           ))}
                                        </div>
                                     )}`;

const readOnlyReplacement = `                                     {(selectedProject.addedMilestones || []).length === 0 ? (
                                        <p className="text-xs text-gray-400 italic bg-white/30 p-4 border border-dashed rounded-xl text-center font-bold">No active milestone journey items defined yet. Edit project to build your workflow history.</p>
                                     ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full animate-fade-in">
                                           {(selectedProject.addedMilestones || []).map((milestone) => (
                                              <div key={milestone.id} className="bg-white px-4 py-3 pb-4 rounded-xl border border-gray-150 transition-colors hover:border-pink-300 shadow-sm text-left flex flex-col justify-between min-h-[110px] gap-2.5 relative">
                                                 <div className="flex items-start justify-between gap-2">
                                                    <div className="flex items-center gap-1">
                                                       <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider mr-1">STAGE</span>
                                                       <span className="text-xs font-black text-gray-900 uppercase tracking-widest flex items-center gap-1">
                                                          {milestone.stage} 
                                                          <span className="text-pink-600 font-extrabold text-[10px]">→</span>
                                                       </span>
                                                    </div>

                                                    <div className="flex items-center gap-1 shrink-0">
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
                                                          className="h-7 w-7 text-gray-400 hover:text-red-500 hover:bg-red-55 rounded-lg cursor-pointer transition-all border border-transparent"
                                                          onClick={() => {
                                                            const updated = (selectedProject.addedMilestones || []).filter(item => item.id !== milestone.id);
                                                            updateProject(selectedProject.id, { addedMilestones: updated });
                                                            toast.success("Milestone deleted successfully");
                                                          }}
                                                       >
                                                          <Trash2 className="w-3.5 h-3.5" />
                                                       </Button>
                                                    </div>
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
                                                             {(milestone.status || selectedProject.status) === 'active' ? 'WORKING' : (milestone.status || selectedProject.status) === 'on-hold' ? 'IN-PROCESS' : 'COMPLETE'}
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
                                     )}`;

if (content.indexOf(readOnlyTarget) !== -1) {
  content = content.replace(readOnlyTarget, readOnlyReplacement);
  console.log('3. Read-only milestone list replaced successfully!');
} else {
  console.log('Warning: Read-only milestone list target not found exactly!');
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('Projects.tsx successfully updated!');
