export const patientStatusLabels: Record<string, string> = {
  active: 'Aktivan',
  inactive: 'Neaktivan',
  transferred: 'Prebačen',
  completed: 'Završen',
};

export const appointmentStatusLabels: Record<string, string> = {
  scheduled: 'Zakazano',
  completed: 'Završen',
  cancelled: 'Otkazano',
};

export const taskStatusLabels: Record<string, string> = {
  open: 'Otvoreno',
  done: 'Završeno',
  cancelled: 'Otkazano',
};

export const inviteStatusLabels: Record<string, string> = {
  pending: 'Čeka odgovor',
  accepted: 'Prihvaćeno',
  expired: 'Isteklo',
};

export const roleLabels: Record<string, string> = {
  platform_admin: 'Superadmin',
  company_admin: 'Admin ordinacije',
  dentist: 'Stomatolog',
  nurse: 'Medicinska sestra',
};

export const appointmentTypeLabels: Record<string, string> = {
  checkup: 'Pregled',
  intervention: 'Intervencija',
  control: 'Kontrola',
};

export function displayLabel(
  labels: Record<string, string>,
  value: string | null | undefined,
): string {
  if (!value) return '-';
  return labels[value] ?? value;
}
