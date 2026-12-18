import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Globe,
  Network,
  Compass,
  GitPullRequest,
  BarChart3,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  HelpCircle,
  LogOut,
  MapPin,
  Layers,
  X,
  CheckCheck,
  LayoutGrid,
  Settings,
} from 'lucide-react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { BrandLogo } from '../BrandLogo';
import { useAppStore } from '../../store/useAppStore';
import { GOVERNORATES } from '../../data/omanGeography';
import { SCREEN_INVENTORY } from '../../data/rfpTraceability';
import { RoleName } from '../../types/gis';
import { ToastContainer } from '../ui/EnterpriseUI';

interface NavChild {
  label: string;
  to: string;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ReactNode;
  to?: string;
  children?: NavChild[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'home',
    label: 'Home',
    icon: <Home className="w-4 h-4" strokeWidth={1.8} />,
    to: '/home',
  },
  {
    id: 'gis',
    label: 'Enterprise GIS',
    icon: <Globe className="w-4 h-4" strokeWidth={1.8} />,
    children: [
      { label: 'Unified GIS Map', to: '/gis/map' },
      { label: 'Layer Management', to: '/gis/layers' },
      { label: 'Advanced Search', to: '/gis/query' },
      { label: 'Spatial Editing', to: '/gis/editing' },
    ],
  },
  {
    id: 'network',
    label: 'Network Management',
    icon: <Network className="w-4 h-4" strokeWidth={1.8} />,
    children: [
      { label: 'Network Viewer', to: '/network/viewer' },
      { label: 'Asset Inventory', to: '/network/assets' },
      { label: 'Network Tracing', to: '/network/tracing' },
      { label: 'Network Topology', to: '/network/topology' },
    ],
  },
  {
    id: 'planning',
    label: 'Planning and Analytics',
    icon: <Compass className="w-4 h-4" strokeWidth={1.8} />,
    children: [
      { label: 'New Area Planning', to: '/planning/new-area' },
      { label: 'Route Selection', to: '/planning/routes' },
      { label: 'Coverage Planning', to: '/planning/coverage' },
      { label: 'Demand Forecasting', to: '/planning/demand' },
      { label: 'Capacity Forecasting', to: '/planning/capacity' },
      { label: 'Expansion Planning', to: '/planning/expansion' },
      { label: 'Build-out Prioritization', to: '/planning/prioritization' },
      { label: 'Feasibility Assessment', to: '/planning/feasibility' },
    ],
  },
  {
    id: 'workflows',
    label: 'Workflow Management',
    icon: <GitPullRequest className="w-4 h-4" strokeWidth={1.8} />,
    children: [
      { label: 'Workflow Centre', to: '/workflows' },
      { label: 'Planning Workflows', to: '/workflows/planning' },
      { label: 'Engineering Workflows', to: '/workflows/engineering' },
      { label: 'Operations Workflows', to: '/workflows/operations' },
    ],
  },
  {
    id: 'dashboards',
    label: 'Dashboards and Reports',
    icon: <BarChart3 className="w-4 h-4" strokeWidth={1.8} />,
    children: [
      { label: 'Executive Dashboard', to: '/dashboards/executive' },
      { label: 'Engineering Dashboard', to: '/dashboards/engineering' },
      { label: 'Operations Dashboard', to: '/dashboards/operations' },
      { label: 'Reports & Data Quality', to: '/reports' },
    ],
  },
  {
    id: 'admin',
    label: 'Administration',
    icon: <ShieldCheck className="w-4 h-4" strokeWidth={1.8} />,
    children: [
      { label: 'Users and Security', to: '/admin/security' },
      { label: 'Enterprise Integrations', to: '/admin/integrations' },
      { label: 'Data Migration', to: '/admin/migration' },
      { label: 'System Monitoring', to: '/admin/monitoring' },
    ],
  },
];

const ROLES: RoleName[] = [
  'GIS Administrator',
  'GIS Engineer',
  'Network Planner',
  'Operations Manager',
  'Field Engineer',
  'Executive User',
];

export const AppShell: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const {
    sidebarCollapsed,
    toggleSidebar,
    selectedGovernorate,
    setSelectedGovernorate,
    currentUser,
    loginAsRole,
    logout,
    assets,
    workflows,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setSelectedAssetId,
    toasts,
    dismissToast,
    pushToast,
  } = useAppStore();

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    gis: true,
    network: true,
    planning: false,
    workflows: false,
    dashboards: false,
    admin: false,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const currentScreen = useMemo(
    () => SCREEN_INVENTORY.find((s) => s.route === location.pathname),
    [location.pathname]
  );

  // Keyboard shortcut Ctrl+K / Cmd+K to focus global search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    NAV_GROUPS.forEach((g) => {
      if (g.children?.some((c) => c.to === location.pathname)) {
        setExpandedGroups((prev) => ({ ...prev, [g.id]: true }));
      }
    });
  }, [location.pathname]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { assets: [], screens: [], workflows: [] };
    return {
      assets: assets
        .filter(
          (a) =>
            a.id.toLowerCase().includes(q) ||
            a.name.toLowerCase().includes(q) ||
            a.wilayat.toLowerCase().includes(q) ||
            a.assetType.toLowerCase().includes(q)
        )
        .slice(0, 5),
      screens: SCREEN_INVENTORY.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.module.toLowerCase().includes(q)
      ).slice(0, 4),
      workflows: workflows
        .filter((w) => w.id.toLowerCase().includes(q) || w.title.toLowerCase().includes(q))
        .slice(0, 3),
    };
  }, [searchQuery, assets, workflows]);

  const hasSearchHits =
    searchResults.assets.length > 0 ||
    searchResults.screens.length > 0 ||
    searchResults.workflows.length > 0;

  return (
    <div className="h-screen overflow-hidden flex text-[#111827]">
      {/* LEFT SIDEBAR (Crystal Obsidian Midnight Glass) */}
      <aside
        className={`h-full overflow-hidden bg-gradient-to-b from-[#0F152B]/95 via-[#151D38]/92 to-[#0D1224]/95 backdrop-blur-2xl text-slate-200 flex flex-col shrink-0 border-r border-white/15 shadow-[inset_-1px_0_0_rgba(255,255,255,0.08)] transition-all duration-200 no-print ${
          sidebarCollapsed ? 'w-[70px]' : 'w-[260px]'
        }`}
      >
        {/* Brand Header */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-white/[0.08]">
          <Link to="/home" className="min-w-0">
            <BrandLogo variant="dark-bg" compact={sidebarCollapsed} />
          </Link>
          {!sidebarCollapsed && (
            <button
              onClick={toggleSidebar}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              title="Collapse sidebar"
              aria-label="Collapse navigation sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="py-2 flex justify-center border-b border-white/[0.08]">
            <button
              onClick={toggleSidebar}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
              title="Expand sidebar"
              aria-label="Expand navigation sidebar"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-1" aria-label="Main navigation">
          {NAV_GROUPS.map((group) => {
            if (group.to) {
              return (
                <NavLink
                  key={group.id}
                  to={group.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-gradient-to-r from-[#74158C] to-[#AD008B] text-white shadow-md shadow-[#74158C]/25'
                        : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                    }`
                  }
                  title={sidebarCollapsed ? group.label : undefined}
                >
                  <span className="shrink-0">{group.icon}</span>
                  {!sidebarCollapsed && <span className="truncate">{group.label}</span>}
                </NavLink>
              );
            }

            const isGroupOpen = expandedGroups[group.id];
            const hasActiveChild = group.children?.some((c) => c.to === location.pathname);

            return (
              <div key={group.id} className="space-y-0.5">
                <button
                  onClick={() => {
                    if (sidebarCollapsed) {
                      toggleSidebar();
                      setExpandedGroups((p) => ({ ...p, [group.id]: true }));
                    } else {
                      setExpandedGroups((p) => ({ ...p, [group.id]: !p[group.id] }));
                    }
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-150 ${
                    hasActiveChild
                      ? 'text-white bg-white/[0.09]'
                      : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                  title={sidebarCollapsed ? group.label : undefined}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className={`shrink-0 ${hasActiveChild ? 'text-[#00D2DF]' : ''}`}>
                      {group.icon}
                    </span>
                    {!sidebarCollapsed && <span className="truncate">{group.label}</span>}
                  </span>
                  {!sidebarCollapsed && (
                    <span className="text-slate-400">
                      {isGroupOpen ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </span>
                  )}
                </button>

                {!sidebarCollapsed && isGroupOpen && group.children && (
                  <div className="pl-5 pr-1 space-y-0.5 py-0.5 border-l border-white/10 ml-4">
                    {group.children.map((child) => (
                      <NavLink
                        key={child.to}
                        to={child.to}
                        end={child.to === '/workflows'}
                        className={({ isActive }) =>
                          `flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[12.5px] transition-all duration-150 ${
                            isActive
                              ? 'bg-gradient-to-r from-[#74158C] to-[#AD008B]/90 text-white font-semibold shadow-sm'
                              : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                          }`
                        }
                      >
                        <span className="truncate">{child.label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Directory Footer */}
        <div className="p-2.5 border-t border-white/[0.08] space-y-1.5">
          <NavLink
            to="/preview-index"
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] font-medium transition-all ${
                isActive
                  ? 'bg-[#009CA6] text-white shadow-sm'
                  : 'bg-white/[0.05] text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
            title="Platform Module Directory"
          >
            <LayoutGrid className="w-4 h-4 shrink-0 text-[#00E5F2]" />
            {!sidebarCollapsed && <span className="truncate">Platform Directory</span>}
          </NavLink>
          {!sidebarCollapsed && (
            <div className="px-2.5 py-1 text-[10.5px] text-slate-400 flex items-center justify-between">
              <span>ArcGIS Utility Network</span>
              <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            </div>
          )}
        </div>
      </aside>

      {/* MAIN CONTENT SHELL */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* CRYSTAL FROSTED GLOBAL HEADER */}
        <header className="h-14 bg-white/75 backdrop-blur-2xl border-b border-white/80 shadow-[inset_0_-1px_0_rgba(226,232,240,0.6),0_4px_20px_-8px_rgba(15,23,42,0.06)] px-5 flex items-center justify-between gap-3 shrink-0 sticky top-0 z-30 no-print">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-[12.5px] min-w-0">
            <Link to="/home" className="text-slate-500 hover:text-[#74158C] font-semibold shrink-0 transition-colors">
              AWASR GIS
            </Link>
            <span className="text-slate-300">/</span>
            {currentScreen ? (
              <>
                <span className="text-slate-500 hidden md:inline truncate">{currentScreen.module}</span>
                <span className="text-slate-300 hidden md:inline">/</span>
                <span className="font-bold text-[#111827] truncate">{currentScreen.name}</span>
              </>
            ) : (
              <span className="font-bold text-[#111827] truncate">
                {location.pathname === '/preview-index' ? 'Platform Directory' : 'Workspace'}
              </span>
            )}
          </div>

          {/* Search + Controls */}
          <div className="flex items-center gap-2.5">
            {/* Global Search with Keyboard Shortcut */}
            <div className="relative w-56 lg:w-72 hidden sm:block">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                placeholder="Search asset ID, Wilayat..."
                className="w-full pl-8 pr-12 py-1.5 text-[12.5px] bg-white/70 backdrop-blur-md border border-white/90 rounded-xl shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] focus:outline-none focus:bg-white/95 focus:border-[#74158C]/50 focus:ring-2 focus:ring-[#74158C]/10 transition-all"
                aria-label="Global GIS search"
              />
              <kbd className="hidden lg:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 bg-white border border-slate-200 rounded-md absolute right-2 top-1/2 -translate-y-1/2">
                Ctrl K
              </kbd>

              {searchFocused && searchQuery.trim() && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-elevated z-50 max-h-80 overflow-y-auto p-1.5 text-[12px]">
                  {!hasSearchHits ? (
                    <div className="p-3 text-slate-500 text-center">No matching GIS assets or workspaces.</div>
                  ) : (
                    <>
                      {searchResults.assets.length > 0 && (
                        <div className="mb-1.5">
                          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Telecom Assets
                          </div>
                          {searchResults.assets.map((a) => (
                            <button
                              key={a.id}
                              onMouseDown={() => {
                                setSelectedAssetId(a.id);
                                setSearchQuery('');
                                navigate(`/gis/map?asset=${a.id}`);
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-purple-50 flex items-center justify-between"
                            >
                              <div className="truncate">
                                <span className="font-mono font-bold text-[#74158C] mr-1.5">{a.id}</span>
                                <span className="text-[#111827]">{a.name}</span>
                              </div>
                              <span className="text-[10.5px] text-slate-500 ml-2 shrink-0">{a.wilayat}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.workflows.length > 0 && (
                        <div className="mb-1.5">
                          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Workflows
                          </div>
                          {searchResults.workflows.map((w) => (
                            <button
                              key={w.id}
                              onMouseDown={() => {
                                setSearchQuery('');
                                navigate('/workflows');
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-purple-50 truncate"
                            >
                              <span className="font-mono font-bold text-[#009CA6] mr-1.5">{w.id}</span>
                              {w.title}
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.screens.length > 0 && (
                        <div>
                          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            Workspaces
                          </div>
                          {searchResults.screens.map((s) => (
                            <button
                              key={s.route}
                              onMouseDown={() => {
                                setSearchQuery('');
                                navigate(s.route);
                              }}
                              className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-purple-50 flex items-center justify-between"
                            >
                              <span className="font-medium">{s.name}</span>
                              <span className="text-[10px] text-slate-400">{s.module}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Governorate Selector */}
            <div className="hidden md:flex items-center gap-1.5 bg-white/70 backdrop-blur-md border border-white/90 rounded-xl px-2.5 py-1.5 shadow-sm">
              <MapPin className="w-3.5 h-3.5 text-[#009CA6]" />
              <select
                value={selectedGovernorate}
                onChange={(e) => setSelectedGovernorate(e.target.value)}
                className="bg-transparent text-[12.5px] font-semibold text-[#111827] focus:outline-none cursor-pointer"
                aria-label="Filter by Governorate"
              >
                <option value="All">All Oman (11 Gov.)</option>
                {GOVERNORATES.map((g) => (
                  <option key={g.id} value={g.name}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Notifications */}
            <button
              onClick={() => setNotifOpen(true)}
              className="relative p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors"
              aria-label="Open notifications"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-gradient-to-r from-[#74158C] to-[#AD008B] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Help */}
            <button
              onClick={() => setHelpOpen(true)}
              className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors"
              aria-label="Help and platform guide"
              title="Help & Platform Guide"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {/* Profile & Role Switcher */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((o) => !o)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-xl border border-white/90 bg-white/75 backdrop-blur-md hover:bg-white/95 transition-colors shadow-sm"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#74158C] via-[#AD008B] to-[#009CA6] text-white text-[11px] font-bold flex items-center justify-center">
                  {currentUser.name
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')}
                </div>
                <div className="text-left hidden xl:block leading-tight">
                  <div className="text-[12px] font-bold text-[#111827]">{currentUser.name}</div>
                  <div className="text-[10.5px] text-[#74158C] font-semibold">{currentUser.role}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-64 bg-white border border-slate-200 rounded-xl shadow-elevated z-50 p-2 text-[12.5px]">
                  <div className="px-2.5 py-2 border-b border-slate-100 mb-1.5">
                    <div className="font-bold text-[#111827]">{currentUser.name}</div>
                    <div className="text-[11px] text-slate-500">{currentUser.email}</div>
                    <div className="text-[10.5px] text-[#009CA6] font-semibold mt-0.5">
                      {currentUser.department}
                    </div>
                  </div>
                  <div className="px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    Switch Role (RBAC)
                  </div>
                  {ROLES.map((r) => (
                    <button
                      key={r}
                      onClick={() => {
                        loginAsRole(r);
                        setUserMenuOpen(false);
                        pushToast({
                          type: 'info',
                          title: `Active Role: ${r}`,
                          message: 'Navigation and permissions updated for simulated RBAC.',
                        });
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between ${
                        currentUser.role === r
                          ? 'bg-purple-50 text-[#74158C] font-semibold'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span>{r}</span>
                      {currentUser.role === r && <span className="text-[10px]">Active</span>}
                    </button>
                  ))}
                  <div className="border-t border-slate-100 mt-1.5 pt-1.5 space-y-0.5">
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        navigate('/admin/security');
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-slate-50 flex items-center gap-2 text-slate-700"
                    >
                      <Settings className="w-3.5 h-3.5" /> Application & Role Settings
                    </button>
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout(false);
                        navigate('/login');
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-rose-50 flex items-center gap-2 text-rose-600 font-semibold"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* WORKSPACE OUTLET */}
        <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.16 }}
              className="h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* NOTIFICATION DRAWER */}
      {notifOpen && (
        <div className="fixed inset-0 z-[1100] bg-slate-900/40 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md bg-white h-full shadow-elevated border-l border-slate-200 flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-[15.5px] font-bold text-[#111827]">Platform Notifications</h2>
                <p className="text-[12px] text-slate-500">{unreadCount} unread operational alerts</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={markAllNotificationsRead}
                  className="text-xs text-[#74158C] hover:underline flex items-center gap-1 font-semibold"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                </button>
                <button onClick={() => setNotifOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  onClick={() => {
                    markNotificationRead(n.id);
                    if (n.linkTo) {
                      setNotifOpen(false);
                      navigate(n.linkTo);
                    }
                  }}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    n.read
                      ? 'bg-white border-slate-200'
                      : 'bg-purple-50/50 border-[#74158C]/25 hover:bg-purple-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-bold text-[#111827]">{n.title}</span>
                    <span className="text-[11px] text-slate-400 shrink-0">{n.timestamp}</span>
                  </div>
                  <p className="text-[12.5px] text-slate-600 mt-1">{n.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* HELP MODAL */}
      {helpOpen && (
        <div className="fixed inset-0 z-[1100] bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 shadow-elevated">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3.5">
              <div>
                <h2 className="text-[17px] font-bold text-[#111827]">
                  AWASR Enterprise GIS — Platform Guide
                </h2>
                <p className="text-[12.5px] text-slate-500">
                  AWASR Oman • Telecommunications Network Intelligence Platform
                </p>
              </div>
              <button onClick={() => setHelpOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-[13px] text-slate-600">
              <p>
                Interactive geospatial platform powered by{' '}
                <strong className="text-[#111827]">Esri ArcGIS Enterprise & ArcGIS Utility Network</strong>{' '}
                architecture for AWASR Oman across all 11 Governorates.
              </p>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5 text-[12.5px]">
                <div className="font-bold text-[#111827] flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#009CA6]" /> Demonstration Environment Notice
                </div>
                <p>
                  Network metrics (4,280 km fiber, 48 POPs, 186,400 premises passed), SSO/MFA sign-in,
                  Utility Network traces, and OSS/BSS APIs are synthetic demonstration simulations.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  onClick={() => {
                    setHelpOpen(false);
                    navigate('/preview-index');
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-[#74158C] to-[#AD008B] text-white rounded-lg text-xs font-semibold hover:opacity-95"
                >
                  Open Platform Directory
                </button>
                <button
                  onClick={() => setHelpOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
