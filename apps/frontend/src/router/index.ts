import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

const routes: RouteRecordRaw[] = [
  // ─── Auth ───────────────────────────────────────────────────
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/auth/LoginPage.vue'),
    meta: { layout: 'auth', requiresAuth: false },
  },

  // ─── Dashboard y Perfil ─────────────────────────────────────
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/pages/dashboard/DashboardPage.vue'),
    meta: { layout: 'main', requiresAuth: true },
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/pages/profile/ProfilePage.vue'),
    meta: { layout: 'main', requiresAuth: true },
  },

  // ─── Pacientes ──────────────────────────────────────────────
  {
    path: '/patients',
    name: 'Patients',
    component: () => import('@/pages/patients/PatientsPage.vue'),
    meta: { layout: 'main', requiresAuth: true },
  },
  {
    path: '/patients/:id',
    name: 'PatientDetail',
    component: () => import('@/pages/patients/PatientDetailPage.vue'),
    meta: { layout: 'main', requiresAuth: true },
  },

  // ─── Citas ──────────────────────────────────────────────────
  {
    path: '/appointments',
    name: 'Appointments',
    component: () => import('@/pages/appointments/AppointmentsPage.vue'),
    meta: { layout: 'main', requiresAuth: true },
  },

  // ─── Emergencia ─────────────────────────────────────────────
  {
    path: '/emergency',
    name: 'Emergency',
    component: () => import('@/pages/emergency/EmergencyPage.vue'),
    meta: { layout: 'emergency', requiresAuth: true },
  },

  // ─── Farmacia ───────────────────────────────────────────────
  {
    path: '/pharmacy',
    name: 'Pharmacy',
    component: () => import('@/pages/pharmacy/PharmacyPage.vue'),
    meta: { layout: 'main', requiresAuth: true },
  },

  // ─── Laboratorio ────────────────────────────────────────────
  {
    path: '/laboratory',
    name: 'Laboratory',
    component: () => import('@/pages/laboratory/LaboratoryPage.vue'),
    meta: { layout: 'main', requiresAuth: true },
  },

  // ─── Administración ─────────────────────────────────────────
  {
    path: '/users',
    name: 'UserManagement',
    component: () => import('@/pages/users/UserManagementPage.vue'),
    meta: { layout: 'main', requiresAuth: true, roles: ['ADMIN'] },
  },
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('@/pages/admin/AdminPage.vue'),
    meta: { layout: 'main', requiresAuth: true, roles: ['ADMIN', 'ADMINISTRATIVO'] },
  },

  // ─── 404 ────────────────────────────────────────────────────
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/pages/NotFoundPage.vue'),
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation guard
router.beforeEach((to) => {
  const authStore = useAuthStore();

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'Login', query: { redirect: to.fullPath } };
  }

  if (to.name === 'Login' && authStore.isAuthenticated) {
    // Si el usuario navega explícitamente a /login estando autenticado, forzamos el cierre de su sesión zombi
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    window.location.reload();
    return false;
  }

  if (to.meta.roles) {
    const requiredRoles = to.meta.roles as string[];
    if (!requiredRoles.includes(authStore.user?.role ?? '')) {
      return { name: 'Dashboard' };
    }
  }
});
