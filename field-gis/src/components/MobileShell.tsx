import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  ClipboardList,
  Map,
  PlusCircle,
  Menu,
  ArrowLeft,
  Bell,
  Wifi,
  WifiOff,
  RefreshCw,
  PlusSquare,
  CheckSquare,
  FileSpreadsheet,
  Route,
  Camera,
  HardDriveDownload,
  User,
  Settings,
  HelpCircle,
  LogOut,
  X,
  Smartphone,
  Maximize2,
  Signal,
  RotateCcw,
} from 'lucide-react';
import { useFieldStore } from '../store/useFieldStore';
import { MobileToastStack, OfflineBanner } from './MobileUI';
import { GpsSimulatorMode } from '../services/deviceAdapters';

const ROUTE_TITLES: { match: (p: string) => boolean; title: string; hideNav?: boolean; showBack?: boolean }[] = [
  { match: (p) => p === '/home', title: 'AWASR Field GIS' },
  { match: (p) => p === '/tasks', title: 'My Work Orders' },
  { match: (p) => p === '/map', title: 'Field GIS Map' },
  { match: (p) => p.startsWith('/assets/'), title: 'Asset Verification', hideNav: true, showBack: true },
  { match: (p) => p === '/capture/asset', title: 'Capture New Asset', hideNav: true, showBack: true },
  { match: (p) => p.startsWith('/surveys/'), title: 'Field Survey', hideNav: true, showBack: true },
  { match: (p) => p === '/capture/as-built', title: 'As-Built Collection', hideNav: true, showBack: true },
  { match: (p) => p === '/capture/evidence', title: 'Photo Evidence', hideNav: true, showBack: true },
  { match: (p) => p === '/sync', title: 'Offline Maps & Sync', showBack: true },
  { match: (p) => p === '/profile', title: 'Profile & Settings', showBack: true },
  { match: (p) => p === '/directory', title: 'Mobile Directory', showBack: true },
];

export const MobileShell: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    isOnline,
    setOnline,
    gpsMode,
    setGpsMode,
    syncQueue,
    syncingNow,
    captureSheetOpen,
    setCaptureSheetOpen,
    moreSheetOpen,
    setMoreSheetOpen,
    toasts,
    dismissToast,
    engineerName,
    operatingRegion,
    deviceFrameEnabled,
    setDeviceFrameEnabled,
    outdoorHighContrast,
    logout,
    resetAllDemoData,
    pushToast,
  } = useFieldStore();

  const meta: { title: string; hideNav?: boolean; showBack?: boolean } = ROUTE_TITLES.find((r) =>
    r.match(location.pathname)
  ) || {
    title: 'AWASR Field GIS',
    hideNav: false,
    showBack: false,
  };

  const navItems = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" />, to: '/home' },
    { id: 'tasks', label: 'Tasks', icon: <ClipboardList className="w-5 h-5" />, to: '/tasks' },
    { id: 'map', label: 'Map', icon: <Map className="w-5 h-5" />, to: '/map' },
    {
      id: 'capture',
      label: 'Capture',
      icon: <PlusCircle className="w-5 h-5" />,
      onClick: () => setCaptureSheetOpen(true),
    },
    {
      id: 'more',
      label: 'More',
      icon: <Menu className="w-5 h-5" />,
      onClick: () => setMoreSheetOpen(true),
    },
  ];

  const mobileViewport = (
    <div
      className={`relative flex flex-col bg-[#F5F7FB] text-[#172033] overflow-hidden ${
        outdoorHighContrast ? 'contrast-125' : ''
      } ${
        deviceFrameEnabled
          ? 'w-full sm:w-[390px] h-screen sm:h-[844px] sm:rounded-[38px] sm:border-[8px] sm:border-[#161C30] sm:shadow-[0_28px_80px_-16px_rgba(22,28,48,0.45)]'
          : 'w-full h-screen'
      }`}
    >
      {/* COMPACT MOBILE TOP HEADER */}
      <header className="bg-white border-b border-slate-200 px-3.5 py-2.5 pt-safe flex items-center justify-between gap-2 shrink-0 z-30">
        <div className="flex items-center gap-2 min-w-0">
          {meta.showBack ? (
            <button
              onClick={() => navigate(-1)}
              className="touch-target -ml-1.5 flex items-center justify-center rounded-xl hover:bg-slate-100 text-[#172033]"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <img src="/awasr-logo.png" alt="AWASR" className="h-5 w-auto object-contain shrink-0" />
          )}
          <div className="min-w-0">
            <h1 className="text-[16px] font-extrabold text-[#172033] truncate leading-tight">
              {location.pathname === '/home' ? 'Field GIS' : meta.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Online / Offline Pill */}
          <button
            onClick={() => {
              setOnline(!isOnline);
              pushToast({
                type: !isOnline ? 'info' : 'warning',
                title: !isOnline ? 'Connectivity Restored' : 'Switched to Offline Mode',
              });
            }}
            className={`px-2 py-1 rounded-full text-[10.5px] font-bold flex items-center gap-1 border min-h-[30px] ${
              isOnline
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-amber-50 border-amber-300 text-amber-800'
            }`}
            title="Tap to toggle Online / Offline mode"
          >
            {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {isOnline ? 'Online' : 'Offline'}
          </button>

          {/* Sync Status Button */}
          <button
            onClick={() => navigate('/sync')}
            className="relative px-2 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[10.5px] font-bold flex items-center gap-1 min-h-[30px]"
            aria-label="Synchronization center"
          >
            <RefreshCw className={`w-3 h-3 text-[#74158C] ${syncingNow ? 'animate-spin' : ''}`} />
            <span>{syncQueue.length}</span>
          </button>

          {/* Notification Bell */}
          <button
            onClick={() => navigate('/tasks')}
            className="relative p-1.5 rounded-full hover:bg-slate-100 text-slate-600"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#AD008B]" />
          </button>
        </div>
      </header>

      {/* OFFLINE STATE BANNER */}
      {!isOnline && <OfflineBanner pendingCount={syncQueue.length} onOpenSync={() => navigate('/sync')} />}

      {/* TOAST STACK */}
      <MobileToastStack toasts={toasts} onDismiss={dismissToast} />

      {/* MAIN SCROLLABLE MOBILE CONTENT */}
      <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
        <Outlet />
      </main>

      {/* PERSISTENT 5-ITEM MOBILE BOTTOM NAVIGATION */}
      {!meta.hideNav && (
        <nav
          className="bg-white border-t border-slate-200 px-2 pt-1.5 pb-safe grid grid-cols-5 gap-1 shrink-0 z-30"
          aria-label="Mobile bottom navigation"
        >
          {navItems.map((item) => {
            const isActive = item.to ? location.pathname === item.to : false;
            return (
              <button
                key={item.id}
                onClick={() => (item.to ? navigate(item.to) : item.onClick?.())}
                className={`min-h-[48px] rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                  item.id === 'capture'
                    ? 'text-[#74158C]'
                    : isActive
                    ? 'text-[#74158C] bg-purple-50/80'
                    : 'text-slate-500 hover:text-[#172033]'
                }`}
              >
                {item.id === 'capture' ? (
                  <span className="w-9 h-9 rounded-full bg-gradient-to-r from-[#74158C] to-[#AD008B] text-white flex items-center justify-center shadow-md -mt-2">
                    <PlusCircle className="w-5 h-5" />
                  </span>
                ) : (
                  item.icon
                )}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}

      {/* CAPTURE BOTTOM SHEET */}
      {captureSheetOpen && (
        <div
          className="absolute inset-0 z-[700] bg-slate-900/50 backdrop-blur-xs flex items-end"
          onClick={() => setCaptureSheetOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-t-3xl p-5 pb-safe shadow-2xl space-y-3"
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mb-1" />
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[17px] font-extrabold text-[#172033]">Field Data Capture</h2>
                <p className="text-xs text-slate-500">Select a guided field collection workflow</p>
              </div>
              <button
                onClick={() => setCaptureSheetOpen(false)}
                className="p-2 rounded-full bg-slate-100 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {[
                {
                  title: 'Capture New Asset',
                  sub: '5-step GPS-enabled NAP, FDH, Chamber or OLT capture',
                  icon: <PlusSquare className="w-5 h-5 text-[#74158C]" />,
                  to: '/capture/asset',
                },
                {
                  title: 'Verify Existing Asset',
                  sub: 'Inspect NAP-SEE-0186, confirm coordinates & checklist',
                  icon: <CheckSquare className="w-5 h-5 text-[#009CA6]" />,
                  to: '/assets/NAP-SEE-0186',
                },
                {
                  title: 'Start Field Survey',
                  sub: 'Configurable site & route survey SRV-2026-0068',
                  icon: <FileSpreadsheet className="w-5 h-5 text-[#2563EB]" />,
                  to: '/surveys/SRV-2026-0068',
                },
                {
                  title: 'Capture As-Built Data',
                  sub: 'Collect fiber/duct geometry & compare vs planned route',
                  icon: <Route className="w-5 h-5 text-[#AD008B]" />,
                  to: '/capture/as-built',
                },
                {
                  title: 'Add Photographic Evidence',
                  sub: 'Camera-first geotagged evidence attachment',
                  icon: <Camera className="w-5 h-5 text-emerald-600" />,
                  to: '/capture/evidence',
                },
              ].map((act) => (
                <button
                  key={act.to}
                  onClick={() => {
                    setCaptureSheetOpen(false);
                    navigate(act.to);
                  }}
                  className="w-full min-h-[54px] p-3 rounded-2xl border border-slate-200 hover:border-[#74158C] hover:bg-purple-50/40 flex items-center gap-3 text-left transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                    {act.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14px] font-bold text-[#172033]">{act.title}</div>
                    <div className="text-[11.5px] text-slate-500 truncate">{act.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MORE MENU BOTTOM SHEET */}
      {moreSheetOpen && (
        <div
          className="absolute inset-0 z-[700] bg-slate-900/50 backdrop-blur-xs flex items-end"
          onClick={() => setMoreSheetOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-t-3xl p-5 pb-safe shadow-2xl space-y-3"
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 mx-auto mb-1" />
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div>
                <div className="text-[15px] font-extrabold text-[#172033]">{engineerName}</div>
                <div className="text-xs text-[#009CA6] font-semibold">{operatingRegion}</div>
              </div>
              <button
                onClick={() => setMoreSheetOpen(false)}
                className="p-2 rounded-full bg-slate-100 text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              {[
                {
                  label: 'Offline Maps and Sync',
                  badge: syncQueue.length ? `${syncQueue.length} pending` : 'Synced',
                  icon: <HardDriveDownload className="w-4 h-4 text-[#74158C]" />,
                  action: () => navigate('/sync'),
                },
                {
                  label: 'My Profile & Field Settings',
                  icon: <User className="w-4 h-4 text-[#009CA6]" />,
                  action: () => navigate('/profile'),
                },
                {
                  label: 'Application Settings & GPS Threshold',
                  icon: <Settings className="w-4 h-4 text-slate-600" />,
                  action: () => navigate('/profile'),
                },
                {
                  label: 'Help, Screen Directory & Edge Tester',
                  icon: <HelpCircle className="w-4 h-4 text-blue-600" />,
                  action: () => navigate('/directory'),
                },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => {
                    setMoreSheetOpen(false);
                    item.action();
                  }}
                  className="w-full min-h-[46px] px-3 py-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between text-left text-[13.5px] font-semibold text-[#172033]"
                >
                  <span className="flex items-center gap-3">
                    {item.icon}
                    {item.label}
                  </span>
                  {item.badge && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-purple-50 text-[#74158C]">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}

              <button
                onClick={() => {
                  logout(false);
                  navigate('/login');
                }}
                className="w-full min-h-[46px] px-3 py-2.5 rounded-xl hover:bg-rose-50 flex items-center gap-3 text-left text-[13.5px] font-bold text-rose-600 mt-2 border-t border-slate-100"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#E6ECF5] flex flex-col items-center justify-center sm:py-4">
      {/* Subtle Desktop Companion Simulator Bar (Hidden on mobile viewports <640px) */}
      <div className="hidden sm:flex items-center justify-between gap-4 w-full max-w-[920px] px-4 mb-3 text-xs">
        <div className="flex items-center gap-2 text-[#172033] font-bold">
          <Smartphone className="w-4 h-4 text-[#74158C]" />
          <span>AWASR Field GIS • Connected Field Operations</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white border border-slate-300 rounded-lg px-2 py-1">
            <Signal className="w-3.5 h-3.5 text-[#009CA6]" />
            <select
              value={gpsMode}
              onChange={(e) => setGpsMode(e.target.value as GpsSimulatorMode)}
              className="bg-transparent text-xs font-semibold focus:outline-none"
              aria-label="GPS Simulator Mode"
            >
              <option value="device-or-sim">GPS: Auto / Strong (±1.4m)</option>
              <option value="poor-sim">GPS: Poor Signal (±18.4m)</option>
              <option value="unavailable">GPS: Unavailable (Underground)</option>
              <option value="denied">GPS: Permission Denied</option>
            </select>
          </div>
          <button
            onClick={() => setDeviceFrameEnabled(!deviceFrameEnabled)}
            className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg font-semibold hover:bg-slate-50 flex items-center gap-1"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            {deviceFrameEnabled ? '390×844 Frame' : 'Full Width'}
          </button>
          <button
            onClick={() => navigate('/directory')}
            className="px-2.5 py-1 bg-[#74158C] text-white rounded-lg font-semibold hover:bg-[#5f1173]"
          >
            Screen Index
          </button>
          <button
            onClick={() => {
              void resetAllDemoData();
              pushToast({ type: 'info', title: 'Field Demo Reset' });
            }}
            className="p-1.5 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
            title="Reset Demonstration Data"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {mobileViewport}
    </div>
  );
};
