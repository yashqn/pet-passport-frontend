import type {
  AppointmentRecord,
  ChatMessageRecord,
  ChatThreadSummary,
  ClinicProfile,
  OfflinePassportSnapshot,
  PetDetailBundle,
  PetHubUser,
  PetSummary,
} from "./types";

const OFFLINE_STORAGE_KEY = "petcare_hub_offline_passports_v1";

async function apiFetch<T>(path: string, init?: RequestInit, retryAuth = true): Promise<T> {
  const res = await fetch(path, {
    credentials: "include",
    ...init,
    headers: {
      ...(init?.body && !(init.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...(init?.headers ?? {}),
    },
  });

  if (res.status === 401 && retryAuth && !path.startsWith("/api/auth/")) {
    const refreshRes = await fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
    });
    if (refreshRes.ok) {
      return apiFetch<T>(path, init, false);
    }
  }

  const data = (await res.json().catch(() => ({}))) as {
    error?: string;
    details?: string[];
  };
  if (!res.ok) {
    const msg =
      data.details && data.details.length > 0
        ? data.details[0]!
        : data.error ?? `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

// ---------------------------------------------------------------------------
// Auth & Profile
// ---------------------------------------------------------------------------
export async function fetchMe(): Promise<PetHubUser | null> {
  try {
    const data = await apiFetch<{ user: PetHubUser }>("/api/auth/me");
    return data.user;
  } catch {
    return null;
  }
}

export async function fetchTurnstileStatus(): Promise<{ enabled: boolean; siteKey: string | null }> {
  try {
    return await apiFetch("/api/auth/turnstile/status", undefined, false);
  } catch {
    return { enabled: false, siteKey: null };
  }
}

export async function fetchGoogleAuthStatus(): Promise<{ configured: boolean; redirectUri: string }> {
  try {
    return await apiFetch("/api/auth/google/status", undefined, false);
  } catch {
    return { configured: false, redirectUri: "" };
  }
}

export function getGoogleAuthStartUrl(mode: "login" | "register", role: "parent" | "vet" = "parent") {
  return `/api/auth/google/start?mode=${encodeURIComponent(mode)}&role=${encodeURIComponent(role)}`;
}

export async function loginAccount(payload: {
  username: string;
  password: string;
  turnstileToken?: string;
}): Promise<PetHubUser> {
  const data = await apiFetch<{ user: PetHubUser }>(
    "/api/auth/login",
    { method: "POST", body: JSON.stringify(payload) },
    false,
  );
  return data.user;
}

export async function registerAccount(payload: Record<string, unknown>): Promise<PetHubUser> {
  const data = await apiFetch<{ user: PetHubUser }>(
    "/api/auth/register",
    { method: "POST", body: JSON.stringify(payload) },
    false,
  );
  return data.user;
}

export async function logoutAccount(): Promise<void> {
  await apiFetch("/api/auth/logout", { method: "POST" }, false);
}

export async function updateMyProfile(payload: Record<string, unknown>): Promise<PetHubUser> {
  const data = await apiFetch<{ user: PetHubUser }>("/api/auth/me", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return data.user;
}

export async function requestPasswordReset(email: string, turnstileToken?: string) {
  return apiFetch<{ ok: boolean; message: string }>(
    "/api/auth/forgot-password",
    { method: "POST", body: JSON.stringify({ email, turnstileToken }) },
    false,
  );
}

export async function completePasswordReset(email: string, code: string, newPassword: string) {
  return apiFetch<{ ok: boolean }>(
    "/api/auth/reset-password",
    { method: "POST", body: JSON.stringify({ email, code, newPassword }) },
    false,
  );
}

// ---------------------------------------------------------------------------
// Pets & Health Passport
// ---------------------------------------------------------------------------
export async function fetchMyPets(): Promise<PetSummary[]> {
  const data = await apiFetch<{ pets: PetSummary[] }>("/api/pets");
  return data.pets;
}

export async function createPet(payload: Record<string, unknown>): Promise<PetSummary> {
  const data = await apiFetch<{ pet: PetSummary }>("/api/pets", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.pet;
}

export async function fetchPetDetail(petId: string): Promise<PetDetailBundle> {
  return apiFetch<PetDetailBundle>(`/api/pets/${encodeURIComponent(petId)}`);
}

export async function updatePet(petId: string, payload: Record<string, unknown>): Promise<PetSummary> {
  const data = await apiFetch<{ pet: PetSummary }>(`/api/pets/${encodeURIComponent(petId)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return data.pet;
}

export async function uploadPetAvatar(petId: string, file: File): Promise<{ avatarUrl: string }> {
  const fd = new FormData();
  fd.append("file", file);
  return apiFetch<{ avatarUrl: string }>(`/api/pets/${encodeURIComponent(petId)}/avatar`, {
    method: "POST",
    body: fd,
  });
}

export async function toggleLostPet(
  petId: string,
  payload: {
    isLost: boolean;
    lostLastSeen?: string | null;
    lostNotes?: string | null;
    lostReward?: string | null;
  },
): Promise<PetSummary> {
  const data = await apiFetch<{ pet: PetSummary }>(`/api/pets/${encodeURIComponent(petId)}/lost`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.pet;
}

export async function addVaccination(petId: string, payload: Record<string, unknown>) {
  return apiFetch(`/api/pets/${encodeURIComponent(petId)}/vaccinations`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function stampVaccination(petId: string, vaxId: string) {
  return apiFetch(
    `/api/pets/${encodeURIComponent(petId)}/vaccinations/${encodeURIComponent(vaxId)}/stamp`,
    { method: "POST" },
  );
}

export async function deleteVaccination(petId: string, vaxId: string) {
  return apiFetch(
    `/api/pets/${encodeURIComponent(petId)}/vaccinations/${encodeURIComponent(vaxId)}`,
    { method: "DELETE" },
  );
}

export async function addMedication(petId: string, payload: Record<string, unknown>) {
  return apiFetch(`/api/pets/${encodeURIComponent(petId)}/medications`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function logMedicationDose(petId: string, medId: string, nextDueDate?: string) {
  return apiFetch(
    `/api/pets/${encodeURIComponent(petId)}/medications/${encodeURIComponent(medId)}/log`,
    { method: "POST", body: JSON.stringify({ nextDueDate }) },
  );
}

export async function deleteMedication(petId: string, medId: string) {
  return apiFetch(
    `/api/pets/${encodeURIComponent(petId)}/medications/${encodeURIComponent(medId)}`,
    { method: "DELETE" },
  );
}

export async function addWeightLog(petId: string, payload: Record<string, unknown>) {
  return apiFetch(`/api/pets/${encodeURIComponent(petId)}/weights`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function uploadHealthDocument(
  petId: string,
  params: {
    file: File;
    title: string;
    docType: string;
    issuedDate?: string;
    notes?: string;
    privateToOwner: boolean;
  },
) {
  const fd = new FormData();
  fd.append("file", params.file);
  fd.append("title", params.title);
  fd.append("docType", params.docType);
  if (params.issuedDate) fd.append("issuedDate", params.issuedDate);
  if (params.notes) fd.append("notes", params.notes);
  fd.append("privateToOwner", String(params.privateToOwner));
  return apiFetch(`/api/pets/${encodeURIComponent(petId)}/documents`, {
    method: "POST",
    body: fd,
  });
}

export async function deleteHealthDocument(petId: string, docId: string) {
  return apiFetch(
    `/api/pets/${encodeURIComponent(petId)}/documents/${encodeURIComponent(docId)}`,
    { method: "DELETE" },
  );
}

export async function requestTravelCertificate(
  petId: string,
  payload: { destinationRegion: string; travelDate: string; notes?: string },
) {
  return apiFetch(`/api/pets/${encodeURIComponent(petId)}/travel-certificates`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function grantVetAccess(petId: string, vetUserId: string) {
  return apiFetch(`/api/pets/${encodeURIComponent(petId)}/vet-access`, {
    method: "POST",
    body: JSON.stringify({ vetUserId }),
  });
}

export async function revokeVetAccess(petId: string, vetUserId: string) {
  return apiFetch(
    `/api/pets/${encodeURIComponent(petId)}/vet-access/${encodeURIComponent(vetUserId)}`,
    { method: "DELETE" },
  );
}

// ---------------------------------------------------------------------------
// Public Passport, Lost Pets & Travel Cert Verification
// ---------------------------------------------------------------------------
export async function fetchPublicPassport(code: string) {
  return apiFetch<{
    passport: {
      passportCode: string;
      name: string;
      species: string;
      breed: string;
      sex: string;
      neutered: boolean;
      dob: string | null;
      colorMarkings: string | null;
      weightKg: number | null;
      microchipLast4: string | null;
      bloodType: string | null;
      allergies: string[];
      chronicConditions: string[];
      primaryVetName: string | null;
      primaryClinicName: string | null;
      avatarUrl: string | null;
      isLost: boolean;
      lostSince: string | null;
      lostLastSeen: string | null;
      lostNotes: string | null;
      lostReward: string | null;
      emergencyContactName: string | null;
      emergencyContactPhone: string | null;
      ownerCity: string | null;
      vaccinations: Array<{
        id: string;
        vaccineName: string;
        category: string;
        administeredDate: string;
        nextDueDate: string | null;
        vetName: string | null;
        clinicName: string | null;
        vetVerified: boolean;
        stampName: string | null;
        verifiedAt: string | null;
      }>;
      issuedTravelCertificates: Array<{
        certificateCode: string;
        destinationRegion: string;
        travelDate: string;
        issuedByVetName: string | null;
        clinicName: string | null;
        issuedAt: string | null;
        expiresAt: string | null;
      }>;
    };
  }>(`/api/passport/${encodeURIComponent(code)}`, undefined, false);
}

export async function submitLostSighting(
  passportCode: string,
  payload: {
    reporterName: string;
    reporterPhone?: string;
    locationText: string;
    notes?: string;
  },
) {
  return apiFetch(
    `/api/passport/${encodeURIComponent(passportCode)}/sightings`,
    { method: "POST", body: JSON.stringify(payload) },
    false,
  );
}

export async function fetchLostPetsBoard() {
  return apiFetch<{
    lostPets: Array<{
      id: string;
      passportCode: string;
      name: string;
      species: string;
      breed: string;
      colorMarkings: string | null;
      avatarUrl: string | null;
      lostSince: string | null;
      lostLastSeen: string | null;
      lostNotes: string | null;
      lostReward: string | null;
      city: string | null;
      contactName: string;
      contactPhone: string | null;
    }>;
  }>("/api/passport/lost-pets", undefined, false);
}

export async function verifyTravelCertificateCode(certCode: string) {
  return apiFetch<{
    certificate: {
      certificateCode: string;
      status: string;
      destinationRegion: string;
      travelDate: string;
      issuedByVetName: string | null;
      clinicName: string | null;
      microchipVerified: boolean;
      rabiesVerified: boolean;
      dewormingVerified: boolean;
      issuedAt: string | null;
      expiresAt: string | null;
      pet: {
        name: string;
        species: string;
        breed: string;
        passportCode: string;
        microchipLast4: string | null;
      };
    };
  }>(`/api/passport/verify-cert/${encodeURIComponent(certCode)}`, undefined, false);
}

// ---------------------------------------------------------------------------
// Clinics, Appointments, Vet Workspace & Real-Time Messages
// ---------------------------------------------------------------------------
export async function fetchClinics(params?: { q?: string; city?: string; emergency?: boolean }) {
  const qs = new URLSearchParams();
  if (params?.q) qs.set("q", params.q);
  if (params?.city) qs.set("city", params.city);
  if (params?.emergency) qs.set("emergency", "true");
  const query = qs.toString() ? `?${qs.toString()}` : "";
  const data = await apiFetch<{ clinics: ClinicProfile[] }>(`/api/clinics${query}`, undefined, false);
  return data.clinics;
}

export async function fetchAppointments(): Promise<AppointmentRecord[]> {
  const data = await apiFetch<{ appointments: AppointmentRecord[] }>("/api/clinics/appointments");
  return data.appointments;
}

export async function bookAppointment(payload: {
  petId: string;
  vetUserId: string;
  appointmentType: string;
  scheduledAt: string;
  reason?: string;
}) {
  return apiFetch("/api/clinics/appointments", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateAppointmentStatus(
  appointmentId: string,
  status: string,
  vetNotes?: string,
) {
  return apiFetch(`/api/clinics/appointments/${encodeURIComponent(appointmentId)}`, {
    method: "PATCH",
    body: JSON.stringify({ status, vetNotes }),
  });
}

export async function fetchVetPatients() {
  return apiFetch<{
    patients: Array<
      PetSummary & {
        ownerName: string;
        ownerPhone: string | null;
        ownerCity: string | null;
        accessSource: string;
        accessGrantedAt: string;
      }
    >;
    pendingTravelCerts: Array<{
      id: string;
      petId: string;
      petName: string;
      passportCode: string;
      microchipNumber: string | null;
      destinationRegion: string;
      travelDate: string;
      certificateCode: string;
      notes: string;
      createdAt: string;
    }>;
  }>("/api/clinics/my-patients");
}

export async function recordVetVisitNote(payload: Record<string, unknown>) {
  return apiFetch("/api/clinics/visit-notes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function issueTravelCertificate(certId: string) {
  return apiFetch(`/api/clinics/travel-certs/${encodeURIComponent(certId)}/issue`, {
    method: "POST",
  });
}

export async function fetchChatThreads(): Promise<ChatThreadSummary[]> {
  const data = await apiFetch<{ threads: ChatThreadSummary[] }>("/api/messages/threads");
  return data.threads;
}

export async function openChatThread(petId: string, vetUserId: string): Promise<string> {
  const data = await apiFetch<{ threadId: string }>("/api/messages/threads", {
    method: "POST",
    body: JSON.stringify({ petId, vetUserId }),
  });
  return data.threadId;
}

export async function fetchThreadMessages(threadId: string): Promise<ChatMessageRecord[]> {
  const data = await apiFetch<{ messages: ChatMessageRecord[] }>(
    `/api/messages/threads/${encodeURIComponent(threadId)}/messages`,
  );
  return data.messages;
}

export async function sendThreadMessage(threadId: string, content: string): Promise<ChatMessageRecord> {
  const data = await apiFetch<{ message: ChatMessageRecord }>(
    `/api/messages/threads/${encodeURIComponent(threadId)}/messages`,
    { method: "POST", body: JSON.stringify({ content }) },
  );
  return data.message;
}

// ---------------------------------------------------------------------------
// Offline Health Passport Local Device Cache ("Works without signal")
// ---------------------------------------------------------------------------
export function readOfflinePassports(): OfflinePassportSnapshot[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(OFFLINE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as OfflinePassportSnapshot[]) : [];
  } catch {
    return [];
  }
}

export function saveOfflinePassportSnapshot(bundle: PetDetailBundle): OfflinePassportSnapshot {
  const snapshot: OfflinePassportSnapshot = {
    savedAt: new Date().toISOString(),
    pet: bundle.pet,
    ownerName: bundle.owner?.displayName ?? null,
    ownerPhone: bundle.owner?.phone ?? null,
    vaccinations: bundle.vaccinations,
    medications: bundle.medications,
    travelCertificates: bundle.travelCertificates,
  };
  const list = readOfflinePassports().filter((x) => x.pet.id !== bundle.pet.id);
  list.unshift(snapshot);
  window.localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(list));
  return snapshot;
}

export function removeOfflinePassportSnapshot(petId: string): void {
  const list = readOfflinePassports().filter((x) => x.pet.id !== petId);
  window.localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(list));
}
