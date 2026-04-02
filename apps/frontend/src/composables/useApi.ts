import { MaybeRefOrGetter, toValue, computed } from 'vue';
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query';
import { http } from '@/lib/http';

export enum DispensationStatus {
  PENDIENTE = 'PENDIENTE',
  DISPENSADO = 'DISPENSADO',
  PARCIAL = 'PARCIAL',
  RECHAZADO = 'RECHAZADO',
}

// --- Query Keys ---------------------------------------------
export const queryKeys = {
  patients: {
    all: ['patients'] as const,
    detail: (id: string) => ['patients', id] as const,
  },
  appointments: {
    all: ['appointments'] as const,
    detail: (id: string) => ['appointments', id] as const,
    schedule: (doctorId: string, date: string) => ['appointments', 'schedule', doctorId, date] as const,
  },
  emergency: {
    active: ['emergency', 'active'] as const,
    occupancy: ['emergency', 'occupancy'] as const,
  },
  pharmacy: {
    medications: ['pharmacy', 'medications'] as const,
    lowStock: ['pharmacy', 'low-stock'] as const,
    inventory: ['pharmacy', 'inventory'] as const,
  },
  laboratory: {
    pending: ['laboratory', 'pending'] as const,
    patient: (id: string) => ['laboratory', 'patient', id] as const,
  },
  admin: {
    dashboard: ['admin', 'dashboard'] as const,
    avalLetters: ['admin', 'aval-letters'] as const,
    reimbursements: ['admin', 'reimbursements'] as const,
  },
  users: {
    all: ['users'] as const,
    profile: ['users', 'profile'] as const,
    detail: (id: string) => ['users', id] as const,
  },
};

// --- Appointments ------------------------------------------─
export function useAppointments(params: MaybeRefOrGetter<{ page?: number; limit?: number; specialty?: string; status?: string; doctorId?: string; attendingNurseId?: string }> = {}) {
  return useQuery({
    queryKey: computed(() => [...queryKeys.appointments.all, toValue(params)]),
    queryFn: () => http.get('appointments', { params: toValue(params) }).then((r: any) => r),
  });
}

export function useAppointmentReports() {
  return useQuery({
    queryKey: ['appointments', 'reports', 'stats'],
    queryFn: () => http.get('appointments/reports/stats').then((r: any) => r),
  });
}

export function useAvailableDoctors(params: MaybeRefOrGetter<{ specialty: string; date: string }>) {
  return useQuery({
    queryKey: computed(() => ['appointments', 'available-doctors', toValue(params)]),
    queryFn: () => http.get('appointments/available-doctors', { params: toValue(params) }).then((r: any) => r),
    enabled: computed(() => !!toValue(params).specialty), // only need specialty — date always has a fallback
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => http.post('appointments', data).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all });
      queryClient.invalidateQueries({ queryKey: ['appointments', 'reports', 'stats'] });
    },
  });
}

export function useUpdateAppointmentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, cancelReason }: { id: string; status: string; cancelReason?: string }) => 
      http.put(`appointments/${id}/status`, { status, cancelReason }).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.appointments.all });
      queryClient.invalidateQueries({ queryKey: ['appointments', 'reports', 'stats'] });
    },
  });
}

// --- Patients ---------------------------------------------──
export function usePatients(params: MaybeRefOrGetter<{ page?: number; limit?: number; search?: string }> = {}) {
  return useQuery({
    queryKey: computed(() => ['patients', 'list', toValue(params)]),
    queryFn: () => http.get('patients', { params: toValue(params) }).then((r: any) => r),
  });
}

export function usePatient(id: string) {
  return useQuery({
    queryKey: queryKeys.patients.detail(id),
    queryFn: () => http.get(`patients/${id}`).then((r: any) => r),
    enabled: !!id,
  });
}

export function useCreatePatient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => http.post('patients', data).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.patients.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}

export function useUpdatePatient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; [key: string]: any }) => 
      http.put(`patients/${id}`, data).then((r: any) => r),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.patients.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.patients.detail(variables.id) });
    },
  });
}

// --- Emergency ---------------------------------------------─
export function useActiveEmergencies() {
  return useQuery({
    queryKey: queryKeys.emergency.active,
    queryFn: () => http.get('emergency/active').then((r: any) => r),
    refetchInterval: 30000, // 30s auto-refresh for real-time monitoring
  });
}

export function useCreateEmergency() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => http.post('emergency', data).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.emergency.active });
      queryClient.invalidateQueries({ queryKey: queryKeys.emergency.occupancy });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}

export function useBedOccupancy() {
  return useQuery({
    queryKey: queryKeys.emergency.occupancy,
    queryFn: () => http.get('emergency/occupancy').then((r: any) => r),
    refetchInterval: 15000, // 15s auto-refresh
  });
}

// --- Dashboard ---------------------------------------------─
export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.admin.dashboard,
    queryFn: () => http.get('administrative/dashboard').then((r: any) => r),
  });
}

// --- Pharmacy ---------------------------------------------──
export function useLowStockAlerts() {
  return useQuery({
    queryKey: queryKeys.pharmacy.lowStock,
    queryFn: () => http.get('pharmacy/alerts/low-stock').then((r: any) => r),
    refetchInterval: 60000, // 1min auto-refresh
  });
}

export function useMedications(params: MaybeRefOrGetter<{ area?: string; lowStock?: boolean; search?: string }> = {}) {
  return useQuery({
    queryKey: computed(() => [...queryKeys.pharmacy.medications, toValue(params)]),
    queryFn: () => http.get('pharmacy/medications', { params: toValue(params) }).then((r: any) => r),
  });
}

export function useInventoryByArea() {
  return useQuery({
    queryKey: queryKeys.pharmacy.inventory,
    queryFn: () => http.get('pharmacy/inventory/by-area').then((r: any) => r),
  });
}

export function useCreateMedication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => http.post('pharmacy/medications', data).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.medications });
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.inventory });
    },
  });
}

export function useUpdateMedication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      http.patch(`pharmacy/${id}/stock`, data).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.medications });
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.inventory });
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.lowStock });
    },
  });
}

export function useDispenseMedication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => http.post('pharmacy/dispense', data).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.medications });
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.inventory });
      queryClient.invalidateQueries({ queryKey: ['pharmacy', 'pending-dispensations'] });
      queryClient.invalidateQueries({ queryKey: ['pharmacy', 'patient-history'] });
    },
  });
}

export function usePendingDispensations() {
  return useQuery({
    queryKey: ['pharmacy', 'pending-dispensations'],
    queryFn: () => http.get('pharmacy/dispensations/pending').then((r: any) => r),
    refetchInterval: 10000, // Sync manually but also auto-refresh every 10s for robustness
  });
}

export function useUpdateDispensationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: DispensationStatus }) => 
      http.patch(`pharmacy/dispensations/${id}/status`, { status }).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pharmacy', 'pending-dispensations'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.medications });
      queryClient.invalidateQueries({ queryKey: queryKeys.pharmacy.inventory });
      queryClient.invalidateQueries({ queryKey: ['pharmacy', 'patient-history'] });
    },
  });
}

export function usePatientDispensationHistory(patientId: string) {
  return useQuery({
    queryKey: ['pharmacy', 'patient-history', patientId],
    queryFn: () => http.get(`pharmacy/dispensations/patient/${patientId}`).then((r: any) => r),
    enabled: !!patientId,
  });
}

// --- Laboratory ---------------------------------------------
export function useLabStats() {
  return useQuery({
    queryKey: ['laboratory', 'stats'],
    queryFn: () => http.get('laboratory/stats').then((r: any) => r),
    refetchInterval: 30000,
  });
}

export function usePendingLabOrders() {
  return useQuery({
    queryKey: queryKeys.laboratory.pending,
    queryFn: () => http.get('laboratory/orders/pending').then((r: any) => r),
    refetchInterval: 30000,
  });
}

export function useCreateLabOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => http.post('laboratory/orders', data).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.laboratory.pending });
      queryClient.invalidateQueries({ queryKey: ['laboratory', 'stats'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
    },
  });
}

export function useRecordSampleCollection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => http.put(`laboratory/orders/${id}/sample-collected`).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.laboratory.pending });
      queryClient.invalidateQueries({ queryKey: ['laboratory', 'stats'] });
    },
  });
}

export function useAddLabResults() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, results }: { id: string; results: any[] }) => 
      http.post(`laboratory/orders/${id}/results`, { results }).then((r: any) => r),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.laboratory.pending });
      queryClient.invalidateQueries({ queryKey: ['laboratory', 'stats'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.laboratory.patient(variables.id) });
    },
  });
}

export function usePatientLabHistory(patientId: string) {
  return useQuery({
    queryKey: queryKeys.laboratory.patient(patientId),
    queryFn: () => http.get(`laboratory/orders/patient/${patientId}`).then((r: any) => r),
    enabled: !!patientId,
  });
}
// --- AI Clínica ---------------------------------------------
export const aiQueryKeys = {
  summary: (id: string) => ['clinical-ai', 'summary', id] as const,
  chat: (id: string) => ['clinical-ai', 'chat', id] as const,
  refineSoap: ['clinical-ai', 'refine-soap'] as const,
};

export function useClinicalAiSummary(patientId: string) {
  return useQuery({
    queryKey: aiQueryKeys.summary(patientId),
    queryFn: () => http.get(`clinical-ai/summary/${patientId}`).then((r: any) => r),
    enabled: !!patientId,
  });
}

export function useClinicalAiChat() {
  return useMutation({
    mutationFn: (data: { patientId: string; message: string }) => 
      http.post('clinical-ai/chat', data).then((r: any) => r),
  });
}

export function useRefineSoap() {
  return useMutation({
    mutationFn: (data: { rawInput: string }) => 
      http.post('clinical-ai/refine-soap', data).then((r: any) => r),
  });
}

export function useCreateEncounter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ doctorId, ...data }: any) => http.post('patients/encounters', data, { params: { doctorId } }).then((r: any) => r),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.patients.detail(variables.patientId) });
    },
  });
}


export const useCreateAttachment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => http.post('patients/attachments', data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.patients.detail(variables.patientId) });
    },
  });
};

export const useUpdateMedicalRecord = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ patientId, data }: { patientId: string; data: any }) => 
      http.patch(`patients/${patientId}/medical-record`, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.patients.detail(variables.patientId) });
    },
  });
};

export function useStaff(role?: string) {
  return useQuery({
    queryKey: ['staff', role],
    queryFn: () => http.get('administrative/staff', { params: { role } }).then((r: any) => r),
  });
}

export function useUpdateEmergencyData() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; status?: string; doctorId?: string; nurseId?: string; initialAssessment?: string; vitalSigns?: any }) => 
      http.post(`emergency/${id}/assign-staff`, data).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emergencies', 'active'] });
    },
  });
}

// --- Users & Profiles ---------------------------------------
export function useUsers(role?: string) {
  return useQuery({
    queryKey: ['users', 'list', { role }],
    queryFn: () => http.get('users', { params: { role } }).then((r: any) => r),
  });
}

export function useUserProfile() {
  return useQuery({
    queryKey: queryKeys.users.all, // Using users.all as base for profile
    queryFn: () => http.get('users/me').then((r: any) => r),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => http.post('users', data).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; [key: string]: any }) => 
      http.put(`users/${id}`, data).then((r: any) => r),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(variables.id) });
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => http.put('users/me', data).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => 
      http.patch(`users/${id}/status`, { isActive }).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
    },
  });
}

// --- Administrative -----------------------------------------
export const useAvalLetters = (status?: string) => {
  return useQuery({
    queryKey: ['administrative', 'aval-letters', status],
    queryFn: () => http.get('administrative/aval-letters', { params: { status } }).then((r: any) => r),
  });
};

export const useUpdateAvalStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => 
      http.put(`administrative/aval-letters/${id}/status`, { status }).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['administrative', 'aval-letters'] });
    },
  });
};

export const useReimbursements = (status?: string) => {
  return useQuery({
    queryKey: ['administrative', 'reimbursements', status],
    queryFn: () => http.get('administrative/reimbursements', { params: { status } }).then((r: any) => r),
  });
};

export const useReviewReimbursement = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; approved: boolean; approvedAmount?: number; rejectionReason?: string }) => 
      http.put(`administrative/reimbursements/${id}/review`, data).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['administrative', 'reimbursements'] });
    },
  });
};

export const useActiveCensuses = () => {
  return useQuery({
    queryKey: ['administrative', 'censuses', 'active'],
    queryFn: () => http.get('administrative/censuses').then((r: any) => r),
  });
};

export const useCreateAvalLetter = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => http.post('administrative/aval-letters', data).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['administrative', 'aval-letters'] });
    },
  });
};

export const useCreateReimbursement = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => http.post('administrative/reimbursements', data).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['administrative', 'reimbursements'] });
    },
  });
};

export const useCreateCensus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => http.post('administrative/censuses', data).then((r: any) => r),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['administrative', 'censuses'] });
    },
  });
};
