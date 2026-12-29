export interface RoleSummary {
  id: string;
  slug: string;
  name: string;
}

export interface PetHubUser {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  phone: string | null;
  city: string | null;
  country: string | null;
  email?: string | null;
  emailVerified?: boolean;
  avatarUrl: string | null;
  accountType: "parent" | "vet";
  isVerified: boolean;
  verifiedAt: string | null;
  clinicName: string | null;
  vetLicenseNumber: string | null;
  vetSpecialization: string | null;
  clinicAddress: string | null;
  clinicHours: string | null;
  isEmergency24x7: boolean;
  consultationFee: string | null;
  suspended: boolean;
  roles?: RoleSummary[];
  permissions?: string[];
  createdAt: string;
}

export interface PetSummary {
  id: string;
  ownerId: string;
  passportCode: string;
  name: string;
  species: "dog" | "cat" | "bird" | "rabbit" | "reptile" | "other" | string;
  breed: string;
  sex: string;
  neutered: boolean;
  dob: string | null;
  colorMarkings: string | null;
  weightKg: number | null;
  microchipNumber: string | null;
  microchipRegistry: string | null;
  bloodType: string | null;
  allergies: string[];
  chronicConditions: string[];
  dietaryNotes: string;
  insuranceProvider: string | null;
  insurancePolicyNumber: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  primaryVetName: string | null;
  primaryClinicName: string | null;
  avatarUrl: string | null;
  publicPassportEnabled: boolean;
  showOwnerPhoneOnPassport: boolean;
  isLost: boolean;
  lostSince: string | null;
  lostLastSeen: string | null;
  lostNotes: string | null;
  lostReward: string | null;
  createdAt: string;
  updatedAt: string;
  vaccinationsPreview?: Array<{
    id: string;
    vaccineName: string;
    category: string;
    administeredDate: string;
    nextDueDate: string | null;
    vetName: string | null;
    verifiedByVetId: string | null;
    stampName: string | null;
  }>;
  activeCareCount?: number;
  dueSoonAlerts?: Array<{ label: string; dueDate: string; overdue: boolean }>;
}

export interface VaccinationRecord {
  id: string;
  petId: string;
  vaccineName: string;
  category: string;
  administeredDate: string;
  nextDueDate: string | null;
  batchNumber: string | null;
  manufacturer: string | null;
  vetName: string | null;
  clinicName: string | null;
  verifiedByVetId: string | null;
  stampName: string | null;
  verifiedAt: string | null;
  notes: string;
  createdAt: string;
}

export interface MedicationRecord {
  id: string;
  petId: string;
  name: string;
  careType: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate: string | null;
  nextDueDate: string | null;
  lastGivenAt: string | null;
  active: boolean;
  notes: string;
  createdAt: string;
}

export interface WeightLogRecord {
  id: string;
  weightKg: number;
  temperatureC: number | null;
  heartRateBpm: number | null;
  bcsScore: number | null;
  recordedDate: string;
  recordedByRole: string;
  notes: string;
}

export interface HealthDocumentRecord {
  id: string;
  title: string;
  docType: string;
  contentType: string;
  fileSize: number;
  issuedDate: string | null;
  notes: string;
  privateToOwner: boolean;
  downloadUrl: string;
  createdAt: string;
}

export interface VisitNoteRecord {
  id: string;
  vetUserId: string;
  vetName: string;
  clinicName: string | null;
  vetVerified: boolean;
  visitDate: string;
  chiefComplaint: string;
  diagnosis: string;
  treatmentPlan: string;
  weightKg: number | null;
  temperatureC: number | null;
  followUpDate: string | null;
  createdAt: string;
}

export interface TravelCheck {
  key: string;
  label: string;
  status: "pass" | "warn" | "fail";
  detail: string;
}

export interface TravelCertificateRecord {
  id: string;
  destinationRegion: string;
  travelDate: string;
  status: string;
  certificateCode: string;
  issuedByVetName: string | null;
  clinicName: string | null;
  microchipVerified: boolean;
  rabiesVerified: boolean;
  dewormingVerified: boolean;
  notes: string;
  issuedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface PetDetailBundle {
  accessRole: "owner" | "vet";
  pet: PetSummary;
  owner: {
    id: string;
    username: string;
    displayName: string;
    phone: string | null;
    city: string | null;
  } | null;
  vaccinations: VaccinationRecord[];
  medications: MedicationRecord[];
  weightLogs: WeightLogRecord[];
  documents: HealthDocumentRecord[];
  visitNotes: VisitNoteRecord[];
  travelReadiness: {
    score: number;
    readyDomestic: boolean;
    readyInternational: boolean;
    checks: TravelCheck[];
  };
  travelCertificates: TravelCertificateRecord[];
  authorizedVets: Array<{
    vetUserId: string;
    displayName: string;
    clinicName: string | null;
    city: string | null;
    isVerified: boolean;
    source: string;
    createdAt: string;
  }>;
  sightings: Array<{
    id: string;
    reporterName: string;
    reporterPhone: string | null;
    locationText: string;
    notes: string;
    resolved: boolean;
    createdAt: string;
  }>;
}

export interface ClinicProfile {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  phone: string | null;
  city: string | null;
  country: string | null;
  avatarUrl: string | null;
  isVerified: boolean;
  clinicName: string;
  vetLicenseNumber: string | null;
  specialization: string;
  clinicAddress: string | null;
  clinicHours: string | null;
  isEmergency24x7: boolean;
  consultationFee: string | null;
}

export interface AppointmentRecord {
  id: string;
  petId: string;
  petName: string;
  petSpecies: string;
  petBreed: string;
  passportCode: string;
  parentUserId: string;
  parentName: string;
  parentPhone: string | null;
  vetUserId: string;
  vetName: string;
  clinicName: string | null;
  vetVerified: boolean;
  appointmentType: string;
  scheduledAt: string;
  status: string;
  reason: string;
  vetNotes: string;
  createdAt: string;
}

export interface ChatThreadSummary {
  id: string;
  petId: string;
  petName: string;
  petSpecies: string;
  petBreed: string;
  petAvatarUrl: string | null;
  parentUserId: string;
  parentName: string;
  vetUserId: string;
  vetName: string;
  clinicName: string | null;
  vetVerified: boolean;
  lastMessageAt: string;
  lastMessagePreview: string;
}

export interface ChatMessageRecord {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  senderRole: "parent" | "vet" | string;
  messageType: "text" | "visit_note_card" | "vaccine_card" | string;
  content: string;
  payload: {
    visitNoteId?: string;
    visitDate?: string;
    petName?: string;
    diagnosis?: string;
    treatmentPlan?: string;
    weightKg?: number | null;
    followUpDate?: string | null;
    vetName?: string;
    clinicName?: string | null;
  } | null;
  createdAt: string;
}

export interface OfflinePassportSnapshot {
  savedAt: string;
  pet: PetSummary;
  ownerName: string | null;
  ownerPhone: string | null;
  vaccinations: VaccinationRecord[];
  medications: MedicationRecord[];
  travelCertificates: TravelCertificateRecord[];
}
