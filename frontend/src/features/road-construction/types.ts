// DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
// Copyright (c) 2026 Artem Boiko / DataDrivenConstruction
// Road Construction Management System Types

export interface RoadProjectContext {
  id: string;
  code: string;
  name: string;
  route: string;
  startKm: number;
  endKm: number;
  mainRoadLengthKm: number;
  villageRoadLengthKm: number;
  startChainagePK: string;
  endChainagePK: string;
  contractDurationDays: number;
  targetCompletionDate: string;
  referenceReportDate: string;
  currency: string;
}

export const TARGET_ROAD_PROJECT: RoadProjectContext = {
  id: '0118db4b-1d86-429a-8d07-9165319ce694',
  code: 'KRP/OCB/IQCBS-01',
  name: 'A-380 Highway Reconstruction km 673-698',
  route: 'A-380 (Guzar - Bukhara - Nukus - Beyneu)',
  startKm: 673,
  endKm: 698,
  mainRoadLengthKm: 25.0,
  villageRoadLengthKm: 4.0,
  startChainagePK: 'PK0+00',
  endChainagePK: 'PK250+00',
  contractDurationDays: 796,
  targetCompletionDate: '2026-12-21',
  referenceReportDate: '2026-11-27',
  currency: 'USD',
};

/**
 * Attendance states strictly enforced by the system:
 * - '0': Explicit zero value (worked 0h)
 * - '': Blank (no value entered)
 * - 'П': Absence (Прогул / Kelmadi)
 * - 'А': Transferred (Командировка / Перевод / O'tkazilgan)
 * - 'У': Terminated (Уволен / Bo'shatilgan)
 */
export type AttendanceState = '0' | '' | 'П' | 'А' | 'У' | number;

export interface TabelEmployee {
  id: string;
  personnelNumber: string;
  fullName: string;
  profession: string;
  department: string;
  shift: string;
  dailyAttendance: Record<number, AttendanceState>;
  totalDaysWorked: number;
  totalHoursWorked: number;
  absenceDays: number;
  transferredDays: number;
  isTerminated: boolean;
  notes?: string;
}

export interface SignatoryStatus {
  roleTitle: string;
  fullName: string;
  positionUz: string;
  positionRu: string;
  isSigned: boolean;
  signedAt?: string;
  comment?: string;
}

export interface RoadEquipmentItem {
  id: string;
  equipmentId: string;
  name: string;
  equipmentType: 'paver' | 'roller' | 'grader' | 'excavator' | 'tipper' | 'loader' | 'water_tanker' | 'distributor' | 'generator' | 'vehicle';
  makeModel: string;
  plateNumber: string;
  currentPK: string;
  status: 'active' | 'standby' | 'maintenance' | 'relocated';
  operatorName: string;
  workingHoursToday: number;
  fuelConsumedLiters: number;
  lastInspectionDate: string;
}

export interface AsphaltBatchDelivery {
  id: string;
  batchNumber: string;
  mixType: 'asphalt_dense_type_b' | 'asphalt_porous_type_a' | 'sma_20' | 'bituminous_subbase';
  mixTypeName: string;
  plantSource: string;
  truckPlate: string;
  driverName: string;
  quantityTonnes: number;
  dispatchTime: string;
  siteArrivalTime: string;
  pavingStartTime: string;
  pavingFinishTime: string;
  departureTempC: number;
  arrivalTempC: number;
  placementTempC: number;
  compactionFinishTempC: number;
  startPK: string;
  endPK: string;
  lane: 'left' | 'right' | 'full';
  layer: 'wearing_course' | 'binder_course' | 'base_course';
  status: 'dispatched' | 'received' | 'accepted' | 'placed' | 'rejected';
  rejectionReason?: string;
}

export interface MaterialLifecycleLedger {
  materialCode: string;
  materialName: string;
  unit: string;
  dispatched: number;
  received: number;
  accepted: number;
  usedInConstruction: number;
  remainingStock: number;
  variance: number;
  complianceRatePct: number;
}

export interface RoadPKMarker {
  id: string;
  highwayKm: number;
  highwayStation: string; // e.g. "km 684+500"
  projectPK: string;      // e.g. "PK115+00"
  segmentName: string;
  subgradeProgressPct: number;
  subbaseProgressPct: number;
  binderProgressPct: number;
  wearingProgressPct: number;
  activeEquipmentCount: number;
  activeDefectsCount: number;
  inspectionsPending: number;
}
