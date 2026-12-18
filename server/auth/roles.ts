export type StaffRole = 'admin' | 'sales' | 'viewer' | 'denied';
export const initialRoles: Record<string, StaffRole> = {
  'andrew@tsgc.com.tw': 'admin',
  'andrew@pvcirconomy.com': 'admin',
  'terry.ko@pvcirconomy.com': 'viewer',
  'emily.cheng@tsgc.com.tw': 'viewer',
  'emily.cheng@pvcirconomy.com': 'sales',
};
export function staffRole(email: string): StaffRole { return initialRoles[email.toLowerCase()] ?? 'denied'; }
export function isStaffRole(role: unknown): role is StaffRole {
  return role === 'admin' || role === 'sales' || role === 'viewer' || role === 'denied';
}

export function roleCanAccess(role: StaffRole, resource: string, method = 'GET') {
  return role === 'admin' || (method === 'GET' && (
    (role === 'sales' && resource === 'inquiries') ||
    ((role === 'viewer' || role === 'sales') && ['orders', 'quotations'].includes(resource))
  ));
}

export function canQuoteEquipment(role?: StaffRole) {
  return role === 'admin' || role === 'sales';
}

export function staffHome(role: StaffRole) {
  return role === 'admin' ? '/admin/recycling/' : role === 'sales' ? '/admin/inquiries/#sales-cases' : '/admin/orders/';
}

// Workspace receives the Microsoft sign-in address, which can use either company domain.
export function canReadWorkspaceInquiries(email: string, role: StaffRole) {
  const principal = email.trim().toLowerCase();
  if (principal === 'emily.cheng@tsgc.com.tw' || principal === 'emily.cheng@pvcirconomy.com') return role !== 'denied';
  return role === 'admin';
}
