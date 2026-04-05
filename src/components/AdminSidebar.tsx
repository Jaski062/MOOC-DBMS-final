import { useNavigate } from 'react-router-dom';
import { useStore } from '@/stores/useStore';
import { LogOut, LayoutDashboard, BookOpen, Users, ClipboardList, Settings } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar';

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const navSections = [
  {
    label: 'Dashboard',
    items: [
      { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
    ],
  },
  {
    label: 'Management',
    items: [
      { id: 'courses', icon: BookOpen, label: 'Courses' },
      { id: 'students', icon: Users, label: 'Students' },
      { id: 'enrollments', icon: ClipboardList, label: 'Enrollments' },
    ],
  },
  {
    label: 'System',
    items: [
      { id: 'settings', icon: Settings, label: 'Settings' },
    ],
  },
];

export function AdminSidebar({ activeTab, onTabChange }: AdminSidebarProps) {
  const navigate = useNavigate();
  const { logout, courses, students, enrollments } = useStore();
  const { state, setOpenMobile } = useSidebar();
  const collapsed = state === 'collapsed';

  const badges: Record<string, number> = {
    courses: courses.length,
    students: students.length,
    enrollments: enrollments.length,
  };

  const handleNav = (id: string) => {
    onTabChange(id);
    setOpenMobile(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2.5 px-2 py-2">
          <div className="w-[38px] h-[38px] rounded-[11px] gradient-bg-admin flex items-center justify-center text-[17px] font-extrabold text-primary-foreground font-display flex-shrink-0">
            M
          </div>
          {!collapsed && (
            <span className="font-bold text-foreground">
              MOOC <span className="text-indigo-400">Admin</span>
            </span>
          )}
        </div>
        {!collapsed && (
          <div className="flex gap-1.5 px-2 pb-1">
            {[
              { val: courses.length, label: 'Courses' },
              { val: students.length, label: 'Students' },
              { val: enrollments.length, label: 'Enrolled' },
            ].map((s) => (
              <div key={s.label} className="flex-1 bg-surface2 border border-border rounded-lg p-2 text-center">
                <div className="text-base font-bold text-indigo-400 font-display leading-none">{s.val}</div>
                <div className="text-[9px] text-text3 font-semibold uppercase tracking-wider mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        )}
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent>
        {navSections.map((section) => (
          <SidebarGroup key={section.label}>
            <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {section.items.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={activeTab === item.id}
                      tooltip={item.label}
                      onClick={() => handleNav(item.id)}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                      {badges[item.id] !== undefined && !collapsed && (
                        <span className="ml-auto text-[10px] font-bold px-[7px] py-[2px] rounded-full min-w-[20px] text-center bg-primary text-primary-foreground">
                          {badges[item.id]}
                        </span>
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <SidebarSeparator />
        <div className="px-1 py-2">
          {!collapsed && (
            <div className="bg-surface2 border border-border rounded-xl p-3 flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-full gradient-bg-admin flex items-center justify-center text-sm font-bold text-primary-foreground flex-shrink-0">
                SA
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold truncate text-foreground">Super Admin</div>
                <div className="text-[11px] text-text3">Administrator</div>
              </div>
            </div>
          )}
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                tooltip="Logout"
                onClick={handleLogout}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
