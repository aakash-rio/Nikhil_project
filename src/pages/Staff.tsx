import * as React from "react";
import {
  Users,
  Plus,
  Search,
  MoreVertical,
  Mail,
  Phone,
  Trash2,
  UserPlus,
  Bot,
  Check,
  ArrowLeft,
  Settings,
  MessageSquare,
  RotateCcw,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppStore } from "@/stores/useAppStore";
import { TeamMember } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "motion/react";

export function Staff() {
  const {
    members,
    addMember,
    updateMember,
    deleteMember,
    restoreMember,
    permanentlyDeleteMember,
    roles,
    addRole,
    updateRole,
    deleteRole,
    setCurrentUserId,
    currentUserId,
    currentUserRole,
  } = useAppStore();
  const isAdmin = currentUserRole === "Admin";
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeTab, setActiveTab] = React.useState<"active" | "deleted">(
    "active",
  );
  const [isAddStaffOpen, setIsAddStaffOpen] = React.useState(false);
  const [isManageRolesOpen, setIsManageRolesOpen] = React.useState(false);
  const [permissionMember, setPermissionMember] =
    React.useState<TeamMember | null>(null);
  const [isPermissionsOpen, setIsPermissionsOpen] = React.useState(false);
  const [selectedRole, setSelectedRole] = React.useState<any>(null);
  const [activeRoleTab, setActiveRoleTab] = React.useState<
    "create" | "assign" | "edit"
  >("create");
  const [step, setStep] = React.useState<"select" | "form">("form"); // Default to form since AI is removed

  // Form state
  const [formData, setFormData] = React.useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  });

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const uniqueMembers = React.useMemo(() => {
    const seen = new Set();
    return members.filter(m => {
      if (seen.has(m.id)) return false;
      seen.add(m.id);
      return true;
    });
  }, [members]);

  const filteredMembers = uniqueMembers.filter((m) => {
    const matchesSearch =
      (m.name || "")
        .toLowerCase()
        .includes((searchQuery || "").toLowerCase()) ||
      (m.email || "").toLowerCase().includes((searchQuery || "").toLowerCase());
    const matchesTab = activeTab === "active" ? !m.isDeleted : m.isDeleted;
    return matchesSearch && matchesTab;
  });

  const [deleteConfirm, setDeleteConfirm] = React.useState<{
    id: string;
    name: string;
  } | null>(null);

  const handleToggleStatus = (id: string, currentStatus: boolean) => {
    updateMember(id, { isActive: !currentStatus });
    toast.success(
      `Staff member ${!currentStatus ? "activated" : "deactivated"}`,
    );
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    const newMember: TeamMember = {
      id: Math.random().toString(36).substr(2, 9),
      name: `${formData.firstName} ${formData.lastName}`,
      email: formData.email,
      phone: formData.phone,
      password: formData.password || "1234",
      role: "Staff", // Default role
      isActive: true,
      isDeleted: false,
      permissions: {
        dashboard: true,
        projects: true,
        projectManagement: true,
        kanbanBoard: true,
        aiWorkspace: true,
        settings: true,
        budget: true,
      },
    };
    addMember(newMember);
    setIsAddStaffOpen(false);
    setStep("form");
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "",
    });
    toast.success("Staff member added successfully");
  };

  const handlePermanentlyDelete = () => {
    if (deleteConfirm) {
      permanentlyDeleteMember(deleteConfirm.id);
      toast.success("Staff member removed from database");
      setDeleteConfirm(null);
    }
  };

  const handleRestoreMember = (id: string) => {
    restoreMember(id);
    toast.success("Staff member restored");
  };

  const handleMoveToTrash = (id: string) => {
    deleteMember(id);
    toast.success("Staff member moved to deleted");
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 min-h-screen p-6 sm:p-10 bg-pink-50 text-black">
      {/* Header Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setActiveTab("active")}
          className={cn(
            "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all italic",
            activeTab === "active"
              ? "bg-pink-600 text-white shadow-lg shadow-pink-600/20"
              : "bg-black/5 text-black/40 hover:text-black border border-black/5",
          )}
        >
          Active Staff
        </button>
        {isAdmin && (
          <button
            onClick={() => setActiveTab("deleted")}
            className={cn(
              "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all italic",
              activeTab === "deleted"
                ? "bg-pink-600 text-white shadow-lg shadow-pink-600/20"
                : "bg-black/5 text-black/40 hover:text-black border border-black/5",
            )}
          >
            Deleted Staff
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-black/10 pb-4">
        <div>
          <h1 className="text-3xl font-black text-black italic uppercase tracking-tighter">
            Staff Setting
          </h1>
          <p className="text-[10px] text-black/50 font-black uppercase tracking-widest italic tracking-tighter">
            Database contains {filteredMembers.length} staff member(s)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-black/5 rounded-lg shadow-sm border border-black/10 overflow-hidden group focus-within:border-black/20">
            <Input
              placeholder="Search database..."
              className="pl-3 w-64 border-0 focus-visible:ring-0 h-10 text-black bg-transparent italic font-bold placeholder:text-black/30"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="bg-black/10 text-black/40 hover:text-black p-2.5 transition-colors">
              <Search className="w-4 h-4" />
            </button>
          </div>
          {isAdmin && (
            <>
              <Button
                variant="outline"
                className="bg-black/5 hover:bg-black/10 text-black border-black/10 shadow-sm font-black gap-2 h-10 px-6 rounded-lg uppercase text-[10px] tracking-widest italic"
                onClick={() => setIsAddStaffOpen(true)}
              >
                <Plus className="w-4 h-4" />
                ADD Staff
              </Button>
              <Button
                variant="outline"
                className="bg-black/5 hover:bg-black/10 border-black/10 text-black/40 hover:text-black font-black h-10 px-6 rounded-lg uppercase text-[10px] tracking-widest italic"
                onClick={() => setIsManageRolesOpen(true)}
              >
                Access Protocols
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
        {/* Create New Staff Card */}
        {isAdmin && (
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Card
              className="h-full min-h-[300px] bg-white border border-black/10 rounded-[32px] cursor-pointer flex flex-col items-center justify-center text-black relative group overflow-hidden shadow-2xl shadow-black/5"
              onClick={() => setIsAddStaffOpen(true)}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 via-transparent to-pink-400/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-12 h-12 rounded-full border-2 border-black/20 flex items-center justify-center mb-6 text-pink-600 group-hover:scale-110 transition-transform">
                <Plus className="w-6 h-6" />
              </div>
              <button className="font-black text-[10px] uppercase tracking-widest bg-black/10 px-6 py-2.5 rounded-xl border border-black/20 mb-12 italic group-hover:bg-black/20">
                ADD STAFF
              </button>
              <div className="absolute bottom-6 font-black text-[9px] uppercase tracking-widest text-black/30 italic">
                SYSTEM INITIALIZATION
              </div>
            </Card>
          </motion.div>
        )}

        {filteredMembers.map((member, idx) => (
          <StaffCard
            key={member.id}
            member={member}
            idx={idx}
            isAdmin={isAdmin}
            onToggleStatus={handleToggleStatus}
            onEditPermissions={(m) => setPermissionMember(m)}
            onRestore={() => handleRestoreMember(member.id)}
            onPermanentlyDelete={() =>
              setDeleteConfirm({ id: member.id, name: member.name })
            }
            onMoveToTrash={() => handleMoveToTrash(member.id)}
          />
        ))}
      </div>

      <Dialog
        open={isAddStaffOpen}
        onOpenChange={(open) => {
          setIsAddStaffOpen(open);
          if (!open) {
            setStep("form");
          }
        }}
      >
        <DialogContent className="bg-pink-50 sm:max-w-[800px] rounded-[40px] p-0 overflow-hidden border border-black/10 shadow-2xl text-black">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-black/10 p-8 pb-6 bg-black/5">
              <div className="space-y-1">
                <h2 className="text-2xl font-black text-black uppercase italic tracking-tighter">
                  ADD Staff
                </h2>
                <p className="text-[10px] font-black text-black/40 uppercase tracking-widest italic">
                  System Access Module v2.0
                </p>
              </div>
            </div>

            <form
              onSubmit={handleAddStaff}
              className="p-8 pt-0 space-y-8 bg-pink-50 text-black"
            >
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-black/50">
                    First Designation <span className="text-pink-600">*</span>
                  </label>
                  <Input
                    required
                    placeholder="e.g. John"
                    value={formData.firstName}
                    onChange={(e) =>
                      setFormData({ ...formData, firstName: e.target.value })
                    }
                    className="h-12 rounded-xl bg-white border-black/10 text-black font-black italic focus:bg-white/10 focus:ring-2 focus:ring-pink-500/10 placeholder:text-black/30"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-black/50">
                    Last Designation <span className="text-pink-600">*</span>
                  </label>
                  <Input
                    required
                    placeholder="e.g. Doe"
                    value={formData.lastName}
                    onChange={(e) =>
                      setFormData({ ...formData, lastName: e.target.value })
                    }
                    className="h-12 rounded-xl bg-white border-black/10 text-black font-black italic focus:bg-white/10 focus:ring-2 focus:ring-pink-500/10 placeholder:text-black/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-black/50">
                    Link Origin (Email) <span className="text-pink-600">*</span>
                  </label>
                  <Input
                    required
                    type="email"
                    placeholder="address@origin.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="h-12 rounded-xl bg-white border-black/10 text-black font-black italic focus:bg-white/10 focus:ring-2 focus:ring-pink-500/10 placeholder:text-black/30"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-black/50">
                    Comm-Channel (Phone){" "}
                    <span className="text-pink-600">*</span>
                  </label>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-2 px-3 bg-white border border-black/10 rounded-xl text-[10px] font-black text-black/40 italic uppercase">
                      <img
                        src="https://flagcdn.com/in.svg"
                        className="w-5 h-3.5 grayscale opacity-50"
                        alt="IN"
                      />
                      +91
                    </div>
                    <Input
                      required
                      placeholder="81234 56789"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData({ ...formData, phone: e.target.value })
                      }
                      className="h-12 rounded-xl flex-1 bg-white border-black/10 text-black font-black italic focus:bg-white/10 focus:ring-2 focus:ring-pink-500/10 placeholder:text-black/30"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2 col-span-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-black/50">
                    Password <span className="text-pink-600">*</span>
                  </label>
                  <Input
                    required
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="h-12 rounded-xl bg-white border-black/10 text-black font-black focus:bg-white/10 focus:ring-2 focus:ring-pink-500/10 placeholder:text-black/30"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-black/10">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setIsAddStaffOpen(false)}
                  className="h-12 px-8 font-black text-black/40 hover:text-black uppercase tracking-[0.2em] text-[10px] italic"
                >
                  ABORT
                </Button>
                <Button
                  type="submit"
                  className="h-12 px-10 bg-black hover:bg-gray-800 text-white font-black uppercase tracking-widest italic shadow-xl shadow-black/20 gap-2 rounded-xl"
                >
                  <Plus className="w-4 h-4" />
                  CONFIRM STAFF
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>

      {/* Specific Staff Permissions Dialog */}
      <Dialog
        open={!!permissionMember}
        onOpenChange={(open) => {
          if (!open) setPermissionMember(null);
        }}
      >
        <DialogContent className="sm:max-w-md bg-white rounded-3xl p-6 border border-black/10 shadow-2xl text-black">
          {permissionMember && (
            <div className="space-y-6">
              <div className="space-y-1 border-b border-black/10 pb-4">
                <h2 className="text-xl font-black text-black uppercase italic tracking-tighter">
                  Edit Staff Permissions
                </h2>
                <p className="text-[10px] font-black text-black/40 uppercase tracking-widest italic">
                  {permissionMember.name}
                </p>
              </div>

              <div className="space-y-4">
                {[
                  { key: "dashboard", label: "Dashboard" },
                  { key: "projects", label: "Projects" },
                  { key: "projectManagement", label: "Project Management" },
                  { key: "kanbanBoard", label: "Kanban Board" },
                  { key: "aiWorkspace", label: "AI Workspace" },
                  { key: "settings", label: "Settings" },
                  { key: "budget", label: "Budget" },
                ].map((item) => {
                  const isChecked = permissionMember.permissions
                    ? !!permissionMember.permissions[
                        item.key as keyof typeof permissionMember.permissions
                      ]
                    : true;
                  return (
                    <div
                      key={item.key}
                      className="flex items-center gap-3 py-1"
                    >
                      <input
                        type="checkbox"
                        id={`perm-${item.key}`}
                        checked={isChecked}
                        onChange={(e) => {
                          const updatedPerms = {
                            ...(permissionMember.permissions || {
                              dashboard: true,
                              projects: true,
                              projectManagement: true,
                              kanbanBoard: true,
                              aiWorkspace: true,
                              settings: true,
                              budget: true,
                            }),
                            [item.key]: e.target.checked,
                          };
                          setPermissionMember({
                            ...permissionMember,
                            permissions: updatedPerms,
                          });
                        }}
                        className="w-4 h-4 rounded border-gray-300 text-pink-600 focus:ring-pink-500 accent-pink-600 cursor-pointer"
                      />
                      <label
                        htmlFor={`perm-${item.key}`}
                        className="text-sm font-bold text-gray-700 cursor-pointer select-none"
                      >
                        {item.label}
                      </label>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-black/10">
                <Button
                  variant="ghost"
                  onClick={() => setPermissionMember(null)}
                  className="px-4 py-2 font-bold text-gray-500 uppercase tracking-widest text-[10px] italic rounded-xl"
                >
                  CANCEL
                </Button>
                <Button
                  onClick={() => {
                    updateMember(permissionMember.id, {
                      permissions: permissionMember.permissions,
                    });
                    setPermissionMember(null);
                    toast.success(
                      `Permissions updated for ${permissionMember.name}`,
                    );
                  }}
                  className="bg-pink-600 hover:bg-pink-700 text-white font-black uppercase tracking-widest text-[10px] italic px-6 rounded-xl"
                >
                  SAVE PERMISSIONS
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Manage Roles Dialog */}
      <Dialog open={isManageRolesOpen} onOpenChange={setIsManageRolesOpen}>
        <DialogContent className="sm:max-w-3xl p-0 bg-white rounded-3xl overflow-hidden border-none shadow-2xl">
          <div className="p-8 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-[#1a1f36]">
                Manage Roles
              </h2>
              <DialogClose className="p-2 hover:bg-gray-100 rounded-full">
                <Plus className="w-5 h-5 text-gray-500 rotate-45" />
              </DialogClose>
            </div>

            <div className="flex bg-gray-50 p-1 rounded-2xl gap-1">
              <Button
                variant="ghost"
                className={cn(
                  "flex-1 font-bold text-sm tracking-tight rounded-xl py-6 h-auto gap-2",
                  activeRoleTab === "create"
                    ? "bg-white shadow-sm"
                    : "text-gray-500",
                )}
                onClick={() => setActiveRoleTab("create")}
              >
                <Plus className="w-4 h-4" /> Create Role
              </Button>
              <Button
                variant="ghost"
                className={cn(
                  "flex-1 font-bold text-sm tracking-tight rounded-xl py-6 h-auto gap-2",
                  activeRoleTab === "assign"
                    ? "bg-white shadow-sm"
                    : "text-gray-500",
                )}
                onClick={() => setActiveRoleTab("assign")}
              >
                <Users className="w-4 h-4" /> Assign Role
              </Button>
              <Button
                variant="ghost"
                className={cn(
                  "flex-1 font-bold text-sm tracking-tight rounded-xl py-6 h-auto gap-2",
                  activeRoleTab === "edit"
                    ? "bg-white shadow-sm"
                    : "text-gray-500",
                )}
                onClick={() => setActiveRoleTab("edit")}
              >
                <Settings className="w-4 h-4" /> Edit Role Permissions
              </Button>
            </div>

            <div className="space-y-4">
              {activeRoleTab === "create" && (
                <div className="p-8 bg-[#fdf2ff]/50 border-2 border-[#fdf2ff] rounded-[32px] space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-600">
                      Role Name
                    </label>
                    <div className="flex gap-4">
                      <Input
                        placeholder="e.g. Sales Agent"
                        className="h-14 rounded-2xl bg-white border-gray-200"
                      />
                      <Button className="bg-pink-600 hover:bg-pink-700 text-white font-bold h-14 px-10 rounded-2xl shadow-lg shadow-pink-600/20">
                        <Plus className="w-4 h-4 mr-2" /> CREATE
                      </Button>
                    </div>
                    <p className="text-xs text-gray-400 font-medium italic">
                      Note: Roles are scoped to your account and can be assigned
                      to multiple team members.
                    </p>
                  </div>
                </div>
              )}

              {activeRoleTab === "assign" && (
                <div className="p-8 bg-gray-50 border-2 border-gray-100 rounded-[32px] space-y-6">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-600 uppercase tracking-widest text-[10px]">
                        Role
                      </label>
                      <select className="w-full h-14 px-4 rounded-2xl bg-white border-gray-200 shadow-sm outline-none text-sm font-medium">
                        <option value="">Select role</option>
                        {roles.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-600 uppercase tracking-widest text-[10px]">
                        Staff
                      </label>
                      <select className="w-full h-14 px-4 rounded-2xl bg-white border-gray-200 shadow-sm outline-none text-sm font-medium">
                        <option value="">Select staff member</option>
                        {members.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Button className="w-fit bg-pink-600 hover:bg-pink-700 text-white font-bold h-12 px-10 rounded-2xl gap-2">
                      <Check className="w-4 h-4" /> Assign
                    </Button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[#1a1f36]">
                  <div className="w-5 h-5 flex items-center justify-center rounded border border-pink-600 text-pink-600">
                    <Check className="w-3 h-3" />
                  </div>
                  <span className="font-bold text-sm">Your Roles</span>
                </div>

                {roles.map((role) => (
                  <div
                    key={role.id}
                    className="flex items-center justify-between p-6 bg-white border border-gray-100 rounded-3xl group hover:border-pink-200 transition-all shadow-sm"
                  >
                    <div className="space-y-1">
                      <h4 className="text-lg font-black text-[#1a1f36]">
                        {role.name}
                      </h4>
                      <div className="flex items-center gap-4 text-xs font-bold text-gray-400">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" /> {role.userCount || 0}{" "}
                          users
                        </span>
                        <span className="flex items-center gap-1">
                          <Check className="w-3 h-3" />{" "}
                          {role.permissions.length} perms
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setSelectedRole(role);
                          setIsManageRolesOpen(false);
                          setIsPermissionsOpen(true);
                        }}
                        className="text-pink-600 hover:bg-pink-50"
                      >
                        <Settings className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Permissions Dialog */}
      <Dialog open={isPermissionsOpen} onOpenChange={setIsPermissionsOpen}>
        <DialogContent className="sm:max-w-5xl p-0 bg-white rounded-3xl overflow-hidden border-none shadow-2xl">
          <div className="p-8 space-y-10">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black text-[#1a1f36]">
                Permissions
              </h2>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 mr-6 text-sm font-bold text-gray-600">
                  <input type="checkbox" className="w-4 h-4 accent-pink-600" />
                  <span>Select All</span>
                </div>
                <DialogClose className="p-2 hover:bg-gray-100 rounded-full">
                  <Plus className="w-5 h-5 text-gray-500 rotate-45" />
                </DialogClose>
              </div>
            </div>

            <div className="space-y-12">
              <section className="space-y-6">
                <div className="flex items-center justify-between border-b border-gray-50 pb-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">
                    Dashboard Stats
                  </h3>
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase text-gray-400">
                    <input
                      type="checkbox"
                      className="w-3.5 h-3.5 accent-indigo-600"
                    />
                    <span>All</span>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-y-6 gap-x-4">
                  {[
                    "Total Opportunities",
                    "Total Sales",
                    "Follow Ups",
                    "Active WhatsApp Devices",
                    "WhatsApp Official",
                    "Marketing",
                    "Total Revenue",
                    "Leaderboard",
                    "Webinar Stats",
                    "Email Stats",
                    "Automation Stats",
                    "LMS",
                    "Calendar Booking",
                    "Sales Data",
                  ].map((perm) => (
                    <div key={perm} className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        defaultChecked
                        className="w-4 h-4 accent-pink-600"
                      />
                      <span className="text-sm font-bold text-gray-700">
                        {perm}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-6">
                <div className="flex items-center justify-between border-b border-gray-50 pb-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">
                    Lead Generation
                  </h3>
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase text-gray-400">
                    <input
                      type="checkbox"
                      className="w-3.5 h-3.5 accent-indigo-600"
                    />
                    <span>All</span>
                  </div>
                </div>
                <div className="space-y-6">
                  {[
                    "Shop Builder",
                    "Funnel Builder",
                    "Form Builder",
                    "Ad Launcher",
                    "Url Redirect",
                  ].map((module) => (
                    <div key={module} className="grid grid-cols-6 items-center">
                      <span className="col-span-1 text-sm font-bold text-gray-700">
                        {module}:
                      </span>
                      <div className="col-span-5 flex items-center gap-8">
                        {["Read", "Create", "Edit", "Delete"].map((action) => (
                          <div key={action} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              defaultChecked={action === "Read"}
                              className="w-4 h-4 accent-pink-600"
                            />
                            <span className="text-xs font-bold text-gray-500">
                              {action}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-gray-50">
              <Button
                variant="ghost"
                onClick={() => setIsPermissionsOpen(false)}
                className="h-12 px-10 bg-gray-100 font-bold text-gray-500 uppercase tracking-widest text-xs rounded-xl"
              >
                CLOSE
              </Button>
              <Button className="h-12 px-10 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl shadow-lg shadow-green-500/20">
                SAVE
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Individual Staff Permissions Dialog */}
      <Dialog
        open={!!permissionMember}
        onOpenChange={(open) => {
          if (!open) setPermissionMember(null);
        }}
      >
        <DialogContent className="sm:max-w-md bg-white text-black p-6 rounded-2xl border-none shadow-2xl">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-xl font-black italic uppercase tracking-tighter text-black">
              PERMISSION SETTINGS
            </DialogTitle>
            <p className="text-[10px] font-black text-black/50 uppercase tracking-widest leading-none">
              Assign features for: {permissionMember?.name}
            </p>
          </DialogHeader>

          {permissionMember && (
            <div className="space-y-6 pt-4">
              <div className="space-y-2.5 max-h-[50vh] overflow-y-auto pr-1">
                {[
                  { key: "dashboard", label: "Dashboard" },
                  { key: "projects", label: "Projects" },
                  { key: "projectManagement", label: "Project Management" },
                  { key: "kanbanBoard", label: "Kanban Board" },
                  { key: "aiWorkspace", label: "AI Workspace" },
                  { key: "settings", label: "Settings" },
                  { key: "budget", label: "Budget" },
                ].map(({ key, label }) => {
                  const isChecked = permissionMember.permissions
                    ? permissionMember.permissions[
                        key as keyof typeof permissionMember.permissions
                      ] !== false
                    : true;

                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between p-3 bg-black/5 hover:bg-pink-600/5 rounded-xl border border-black/5 transition-colors"
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs font-black text-black uppercase tracking-tight">
                          {label}
                        </p>
                        <p className="text-[9px] text-black/40 font-bold uppercase tracking-widest">
                          Interface visibility permission
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          const updatedPerms = {
                            ...(permissionMember.permissions || {}),
                            [key]: e.target.checked,
                          };
                          setPermissionMember({
                            ...permissionMember,
                            permissions: updatedPerms,
                          });
                        }}
                        className="w-5 h-5 accent-pink-600 rounded cursor-pointer border-black/10"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-3 pt-2 border-t border-black/10">
                <Button
                  onClick={() => setPermissionMember(null)}
                  className="flex-1 h-11 text-[10px] font-black uppercase tracking-widest rounded-xl bg-black text-white hover:bg-black/90"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    updateMember(permissionMember.id, {
                      permissions: permissionMember.permissions,
                    });
                    setPermissionMember(null);
                    toast.success("Permissions updated successfully!");
                  }}
                  className="flex-1 h-11 text-[10px] font-black bg-pink-600 hover:bg-pink-700 text-white uppercase tracking-widest rounded-xl shadow-lg shadow-pink-600/10"
                >
                  Save Changes
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      {/* Permanent Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <DialogContent className="bg-white rounded-3xl border-0 shadow-2xl max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-black uppercase tracking-tight italic">
              Terminal Deletion
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm font-medium text-gray-600 italic">
              Are you sure you want to permanently delete <span className="font-bold text-red-600"> {deleteConfirm?.name} </span>? 
              This action was requested to be irreversible and will remove all associated credential records from the system permanently.
            </p>
          </div>
          <DialogFooter className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirm(null)}
              className="flex-1 h-12 rounded-xl text-[10px] font-black uppercase tracking-widest bg-black/5 hover:bg-black/10 border-0"
            >
              Abort
            </Button>
            <Button
              onClick={handlePermanentlyDelete}
              className="flex-1 h-12 rounded-xl text-[10px] font-black uppercase tracking-widest bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-900/20"
            >
              Confirmed Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface StaffCardProps {
  member: TeamMember;
  idx: number;
  isAdmin: boolean;
  onToggleStatus: (id: string, s: boolean) => void;
  onEditPermissions: (member: TeamMember) => void;
  onRestore: () => void;
  onPermanentlyDelete: () => void;
  onMoveToTrash: () => void;
  key?: string | number;
}

function StaffCard({
  member,
  idx,
  isAdmin,
  onToggleStatus,
  onEditPermissions,
  onRestore,
  onPermanentlyDelete,
  onMoveToTrash,
}: StaffCardProps) {
  const cardThemes = [
    "from-sky-500/20 to-blue-600/20 shadow-sky-500/10 border border-sky-500/20",
    "from-pink-500/20 to-pink-600/20 shadow-pink-500/10 border border-pink-500/20",
    "from-amber-500/20 to-orange-600/20 shadow-amber-500/10 border border-amber-500/20",
    "from-purple-500/20 to-pink-600/20 shadow-purple-500/10 border border-purple-500/20",
    "from-emerald-500/20 to-green-600/20 shadow-emerald-500/10 border border-emerald-500/20",
  ];

  const theme = cardThemes[idx % cardThemes.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.05 }}
    >
      <Card
        className={cn(
          "border-0 overflow-hidden rounded-3xl shadow-2xl transition-all h-full flex flex-col pt-4 px-4 pb-4 bg-gradient-to-br",
          theme,
        )}
      >
        <div className="relative rounded-2xl overflow-hidden aspect-video mb-4 bg-white/10 backdrop-blur-md flex items-center justify-center">
          <div className="w-20 h-20 rounded-full border-4 border-white/20 flex items-center justify-center bg-white/5 backdrop-blur-xl">
             <span className="text-3xl font-black text-white italic tracking-tighter">
                {member.name ? member.name.split(' ').map(n => n[0]).join('').toUpperCase() : '??'}
             </span>
          </div>
          <div className="absolute top-2 right-2 flex gap-1">
            {isAdmin && (
              <DropdownMenu>
                <DropdownMenuTrigger render={
                  <button className="h-8 w-8 bg-black/10 hover:bg-black/20 rounded-lg text-white backdrop-blur-sm flex items-center justify-center transition-colors">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                } />
                <DropdownMenuContent align="end" className="w-40 bg-white border border-black/10 rounded-xl shadow-xl z-50 overflow-hidden py-1 text-black">
                  <DropdownMenuItem
                    onClick={() => onEditPermissions(member)}
                    className="px-4 py-2 text-xs font-black uppercase italic text-black/60 hover:text-black hover:bg-pink-50 transition-colors cursor-pointer"
                  >
                    Permission
                  </DropdownMenuItem>
                  {member.isDeleted ? (
                    <>
                      <DropdownMenuItem
                        onClick={onRestore}
                        className="px-4 py-2 text-xs font-black uppercase italic text-emerald-600 hover:bg-emerald-50 transition-colors cursor-pointer border-t border-black/5"
                      >
                        Restore
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={onPermanentlyDelete}
                        className="px-4 py-2 text-xs font-black uppercase italic text-red-600 hover:bg-red-50 transition-colors cursor-pointer border-t border-black/5"
                      >
                        Permanently Delete
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <DropdownMenuItem
                      onClick={onMoveToTrash}
                      className="px-4 py-2 text-xs font-black uppercase italic text-red-600 hover:bg-red-50 transition-colors cursor-pointer border-t border-black/5"
                    >
                      Delete
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    className="px-4 py-2 text-xs font-black uppercase italic text-black/30 hover:bg-black/5 transition-colors cursor-pointer border-t border-black/5"
                  >
                    Cancel
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        <CardContent className="p-0 flex-1 flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-lg text-white leading-tight">
                  {member.name}
                </h3>
                <span className="text-[10px] font-black bg-white/20 text-white px-1.5 py-0.5 rounded uppercase tracking-tighter">
                  HU
                </span>
              </div>
              <div className="flex items-center gap-2 text-white/80">
                <Mail className="w-3 h-3" />
                <span className="text-[11px] font-medium truncate max-w-[150px]">
                  {member.email}
                </span>
              </div>
              <div className="flex items-center gap-2 text-white/80">
                <Phone className="w-3 h-3" />
                <span className="text-[11px] font-medium">{member.phone}</span>
              </div>
            </div>
            {!member.isDeleted && (
              <Switch
                checked={member.isActive}
                onCheckedChange={() => onToggleStatus(member.id, member.isActive)}
                disabled={!isAdmin}
                className="data-[state=checked]:bg-pink-500 data-[state=unchecked]:bg-white/20"
              />
            )}
          </div>

          {member.isDeleted && isAdmin && (
            <div className="pt-2 flex gap-2">
              <Button
                onClick={() => onRestore()}
                className="flex-1 h-9 text-[9px] font-black uppercase tracking-widest bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-lg shadow-emerald-900/20"
              >
                Restore
              </Button>
              <Button
                onClick={() => onPermanentlyDelete()}
                className="flex-1 h-9 text-[9px] font-black uppercase tracking-widest bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-lg shadow-red-900/20"
              >
                DELETE FOREVER
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
