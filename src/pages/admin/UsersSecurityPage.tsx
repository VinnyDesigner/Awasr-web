import React, { useState } from 'react';
import { ShieldCheck, UserPlus, Lock, KeyRound, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader, StatusBadge, PermissionDeniedState } from '../../components/ui/EnterpriseUI';
import { RoleName } from '../../types/gis';

const PERMISSION_MATRIX: {
  role: RoleName;
  gisMap: string;
  spatialEdit: string;
  planning: string;
  workflows: string;
  admin: string;
  layers: string;
}[] = [
  { role: 'GIS Administrator', gisMap: 'Full', spatialEdit: 'Edit + Publish', planning: 'Full', workflows: 'All + Override', admin: 'Full Control', layers: 'All Layers (R/W)' },
  { role: 'GIS Engineer', gisMap: 'Full', spatialEdit: 'Edit + Version', planning: 'View + Review', workflows: 'Engineering + QA', admin: 'Read-Only', layers: 'Network & Infra (R/W)' },
  { role: 'Network Planner', gisMap: 'Full', spatialEdit: 'Proposed Overlays', planning: 'Full', workflows: 'Planning Submit', admin: 'No Access', layers: 'Planning & Coverage (R/W)' },
  { role: 'Operations Manager', gisMap: 'Full', spatialEdit: 'QA Approve', planning: 'View', workflows: 'Ops & Field QA', admin: 'No Access', layers: 'Field & Ops (R/W)' },
  { role: 'Field Engineer', gisMap: 'Mobile + Web View', spatialEdit: 'Field Capture', planning: 'No Access', workflows: 'Assigned Tasks', admin: 'No Access', layers: 'NAP / FDH / Chambers' },
  { role: 'Executive User', gisMap: 'Read-Only', spatialEdit: 'No Access', planning: 'View Dashboards', workflows: 'View Summaries', admin: 'No Access', layers: 'Nationwide Summary (R)' },
];

export const UsersSecurityPage: React.FC = () => {
  const { users, addUser, updateUser, currentUser, loginAsRole, auditLogs, pushToast } = useAppStore();

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<RoleName>('GIS Engineer');
  const [dept, setDept] = useState('FTTH Network Engineering');
  const [testRbacDenied, setTestRbacDenied] = useState(false);

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    addUser({
      id: `USR-${String(users.length + 1).padStart(3, '0')}`,
      name: name.trim(),
      email: email.trim(),
      role,
      department: dept,
      status: 'Active',
      mfaEnabled: true,
      ssoProvider: 'AWASR Entra ID (Simulated)',
      lastLogin: 'Never (Provisioned)',
      governorateScope: 'Muscat',
    });
    setName('');
    setEmail('');
    setShowAdd(false);
    pushToast({ type: 'success', title: 'User Provisioned', message: `${name} assigned role ${role}.` });
  };

  if (
    testRbacDenied ||
    (currentUser.role !== 'GIS Administrator' && currentUser.role !== 'GIS Engineer')
  ) {
    return (
      <div className="p-5 max-w-[1600px] mx-auto">
        <PageHeader
          title="Users, Roles & Security"
          subtitle="Role-based access control, SSO/MFA posture, and simulated permission enforcement."
          badge="Security & RBAC"
        />
        <PermissionDeniedState
          role={currentUser.role}
          requiredRoles={['GIS Administrator', 'GIS Engineer']}
          moduleName="Users, Roles & Security Administration"
          onSwitchToAdmin={() => {
            setTestRbacDenied(false);
            loginAsRole('GIS Administrator');
            pushToast({ type: 'info', title: 'Switched to GIS Administrator' });
          }}
        />
      </div>
    );
  }

  return (
    <div className="p-5 max-w-[1600px] mx-auto space-y-4">
      <PageHeader
        title="Users, Roles & Security"
        subtitle="Manage enterprise user directory, 6-role RBAC permissions across modules and GIS layers, SSO/MFA status, and API access controls."
        badge="Identity & RBAC Governance"
        actions={
          <>
            <button
              onClick={() => setTestRbacDenied(true)}
              className="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold hover:bg-slate-50"
            >
              Preview Permission-Denied State
            </button>
            <button
              onClick={() => setShowAdd(true)}
              className="px-3.5 py-1.5 bg-[#74158C] hover:bg-[#5f1173] text-white rounded text-xs font-semibold flex items-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5" /> Create User
            </button>
          </>
        }
      />

      {/* Security Architecture Posture Cards (RFP §9) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5 text-xs">
        <div className="bg-white border border-slate-200 rounded-md p-3.5 shadow-panel">
          <div className="flex items-center justify-between text-slate-500">
            <span className="font-semibold uppercase text-[11px]">Single Sign-On (SSO)</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-sm font-bold text-[#172033] mt-1">SAML 2.0 / OIDC (Simulated)</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Configured for Entra ID federation</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-md p-3.5 shadow-panel">
          <div className="flex items-center justify-between text-slate-500">
            <span className="font-semibold uppercase text-[11px]">Multi-Factor Auth (MFA)</span>
            <KeyRound className="w-4 h-4 text-[#74158C]" />
          </div>
          <div className="text-sm font-bold text-[#172033] mt-1">Enforced (100% Users)</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Simulated TOTP / Authenticator challenge</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-md p-3.5 shadow-panel">
          <div className="flex items-center justify-between text-slate-500">
            <span className="font-semibold uppercase text-[11px]">Encryption Requirement</span>
            <Lock className="w-4 h-4 text-[#009CA6]" />
          </div>
          <div className="text-sm font-bold text-[#172033] mt-1">AES-256 Rest / TLS 1.3 Transit</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Target deployment config status (Simulated)</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-md p-3.5 shadow-panel">
          <div className="flex items-center justify-between text-slate-500">
            <span className="font-semibold uppercase text-[11px]">API Access Controls</span>
            <CheckCircle2 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-sm font-bold text-[#172033] mt-1">OAuth2 Token + Scope Policies</div>
          <p className="text-[11px] text-slate-500 mt-0.5">Rate limiting & RBAC token claims</p>
        </div>
      </div>

      {/* User Directory */}
      <div className="bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#172033]">Enterprise User Directory ({users.length})</h2>
          <span className="text-xs text-slate-500">Click "Impersonate" to test live role-aware UI</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-3 py-2.5">User</th>
                <th className="px-3 py-2.5">Department</th>
                <th className="px-3 py-2.5">Assigned Role</th>
                <th className="px-3 py-2.5">MFA</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Last Login</th>
                <th className="px-3 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-purple-50/30">
                  <td className="px-3 py-2">
                    <div className="font-semibold text-[#172033]">{u.name}</div>
                    <div className="text-[11px] text-slate-500">{u.email}</div>
                  </td>
                  <td className="px-3 py-2 text-slate-600">{u.department}</td>
                  <td className="px-3 py-2">
                    <select
                      value={u.role}
                      onChange={(e) => {
                        updateUser(u.id, { role: e.target.value as RoleName });
                        pushToast({ type: 'success', title: `Updated ${u.name} role to ${e.target.value}` });
                      }}
                      className="px-2 py-1 border border-slate-300 rounded bg-white text-xs font-medium"
                    >
                      {PERMISSION_MATRIX.map((p) => (
                        <option key={p.role} value={p.role}>
                          {p.role}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <StatusBadge status={u.mfaEnabled ? 'Verified' : 'Unverified'} />
                  </td>
                  <td className="px-3 py-2">
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="px-3 py-2 text-slate-500">{u.lastLogin}</td>
                  <td className="px-3 py-2 text-right">
                    <button
                      onClick={() => {
                        loginAsRole(u.role);
                        pushToast({ type: 'info', title: `Active Persona: ${u.role}` });
                      }}
                      className="text-[#74158C] font-semibold hover:underline"
                    >
                      Switch Persona
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RBAC Matrix + Recent Auth Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-md shadow-panel overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 text-sm font-bold text-[#172033]">
            Role-Based Access Control (RBAC) Matrix
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-3 py-2">Role</th>
                  <th className="px-3 py-2">GIS Map</th>
                  <th className="px-3 py-2">Spatial Edit</th>
                  <th className="px-3 py-2">Planning</th>
                  <th className="px-3 py-2">Workflows</th>
                  <th className="px-3 py-2">Layer Scope</th>
                  <th className="px-3 py-2">Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PERMISSION_MATRIX.map((row) => (
                  <tr key={row.role} className={currentUser.role === row.role ? 'bg-purple-50/50' : ''}>
                    <td className="px-3 py-2 font-bold text-[#74158C]">{row.role}</td>
                    <td className="px-3 py-2">{row.gisMap}</td>
                    <td className="px-3 py-2">{row.spatialEdit}</td>
                    <td className="px-3 py-2">{row.planning}</td>
                    <td className="px-3 py-2">{row.workflows}</td>
                    <td className="px-3 py-2 font-medium text-[#009CA6]">{row.layers}</td>
                    <td className="px-3 py-2">{row.admin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-md p-4 shadow-panel space-y-2 text-xs">
          <h3 className="text-sm font-bold text-[#172033]">Recent Security & Auth Events</h3>
          {auditLogs
            .filter((l) => l.category === 'Security')
            .slice(0, 5)
            .map((l) => (
              <div key={l.id} className="p-2.5 bg-slate-50 border border-slate-200 rounded">
                <div className="flex justify-between text-[11px] text-slate-500">
                  <strong className="text-[#74158C]">{l.actor}</strong>
                  <span>{l.timestamp}</span>
                </div>
                <p className="text-slate-700 mt-0.5">{l.message}</p>
              </div>
            ))}
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-[1200] bg-slate-900/45 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateUser}
            className="bg-white border border-slate-200 rounded-md max-w-md w-full p-5 shadow-elevated space-y-3 text-xs"
          >
            <h3 className="text-base font-bold text-[#172033]">Provision Enterprise GIS User</h3>
            <div>
              <label className="block font-semibold mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Reem Al-Zadjali"
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Corporate Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="reem.alzadjali@awasr.om"
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-semibold mb-1">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as RoleName)}
                  className="w-full px-2 py-2 border border-slate-300 rounded bg-white"
                >
                  {PERMISSION_MATRIX.map((p) => (
                    <option key={p.role} value={p.role}>
                      {p.role}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Department</label>
                <input
                  type="text"
                  value={dept}
                  onChange={(e) => setDept(e.target.value)}
                  className="w-full px-2.5 py-2 border border-slate-300 rounded"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-3 py-1.5 border border-slate-300 rounded"
              >
                Cancel
              </button>
              <button type="submit" className="px-3.5 py-1.5 bg-[#74158C] text-white rounded font-semibold">
                Create User
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
