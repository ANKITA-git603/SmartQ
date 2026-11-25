// SmartQ Branch & Service Data Layer
import apiClient from './apiClient';

export const FALLBACK_BRANCHES = [
  {
    _id: 'branch-1',
    id: 'branch-1',
    name: 'College Administration Office',
    address: 'Academic Block A, Ground Floor, LNCT Campus, Bhopal',
    workingHours: '09:00 AM - 05:00 PM',
    status: 'ACTIVE'
  },
  {
    _id: 'branch-2',
    id: 'branch-2',
    name: 'City General Hospital OPD',
    address: 'OPD Block, Ring Road, Bhopal',
    workingHours: '08:00 AM - 08:00 PM',
    status: 'ACTIVE'
  }
];

export const FALLBACK_SERVICES = [
  {
    _id: 'service-1',
    id: 'service-1',
    branchId: 'branch-1',
    name: 'Bonafide & Character Certificate',
    description: 'Official academic bonafide and conduct certificate issuance.',
    prefix: 'A',
    averageServiceTime: 5,
    waiting: 12,
    status: 'ACTIVE'
  },
  {
    _id: 'service-2',
    id: 'service-2',
    branchId: 'branch-1',
    name: 'Scholarship Enquiry & Grants',
    description: 'State and central government scholarship application queries.',
    prefix: 'B',
    averageServiceTime: 7,
    waiting: 6,
    status: 'ACTIVE'
  },
  {
    _id: 'service-3',
    id: 'service-3',
    branchId: 'branch-1',
    name: 'Exam Form & Fee Clearance',
    description: 'Semester examination form submission and fee receipt clearance.',
    prefix: 'C',
    averageServiceTime: 6,
    waiting: 9,
    status: 'ACTIVE'
  },
  {
    _id: 'service-4',
    id: 'service-4',
    branchId: 'branch-1',
    name: 'Document Verification & Transcripts',
    description: 'Original mark sheets, degree, and transfer certificate verification.',
    prefix: 'D',
    averageServiceTime: 8,
    waiting: 4,
    status: 'ACTIVE'
  },
  {
    _id: 'service-5',
    id: 'service-5',
    branchId: 'branch-2',
    name: 'General Physician OPD Registration',
    description: 'Consultation booking for general health checkups and fever OPD.',
    prefix: 'OPD',
    averageServiceTime: 10,
    waiting: 18,
    status: 'ACTIVE'
  },
  {
    _id: 'service-6',
    id: 'service-6',
    branchId: 'branch-2',
    name: 'Pharmacy & Prescriptions',
    description: 'Medicine dispensation and prescription verification.',
    prefix: 'RX',
    averageServiceTime: 4,
    waiting: 8,
    status: 'ACTIVE'
  }
];

export const fetchBranches = async () => {
  const res = await apiClient.get('/api/branches');
  if (res.success && Array.isArray(res.branches) && res.branches.length > 0) {
    return res.branches;
  }
  return FALLBACK_BRANCHES;
};

export const fetchServicesByBranch = async (branchId) => {
  const res = await apiClient.get('/api/branches/services');
  if (res.success && Array.isArray(res.services)) {
    const filtered = res.services.filter(s => s.branchId === branchId || !branchId);
    if (filtered.length > 0) return filtered;
  }
  return FALLBACK_SERVICES.filter(s => s.branchId === branchId || !branchId);
};
