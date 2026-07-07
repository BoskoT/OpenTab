import type { StaffGender, StaffMember } from "./staff.types";

export type { StaffGender } from "./staff.types";

export type StaffDetailsTab = "tables" | "schedule" | "performance";


export type StaffDetailsProfile = StaffMember & {
  email: string;
  phone: string;
  hireDate: string;
  birthday: string;
  salary: string;
  shiftType: string;
  rating: number;
  note: string;
};

export type StaffTableAssignment = {
  id: string;
  tableNumber: string;
  sector: string;
  status: "active" | "waiting" | "reserved" | "closed";
  guests: number;
  currentBill: number;
  openedAt: string;
};

export type StaffShift = {
  id: string;
  day: string;
  date: string;
  inputDate: string;
  startTime: string;
  endTime: string;
  time: string;
  sector: string;
  type: "Jutarnja" | "Popodnevna" | "Večernja";
  status: "confirmed" | "pending";
};

export type StaffPerformancePoint = {
  label: string;
  revenue: number;
  orders: number;
  tables: number;
};

export type StaffTopItem = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  revenue: number;
};

export type StaffDetailsData = {
  profile: StaffDetailsProfile;
  tables: StaffTableAssignment[];
  schedule: StaffShift[];
  performance: StaffPerformancePoint[];
  topItems: StaffTopItem[];
};

export type StaffDetailsFormValues = {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  role: string;
  salary: string;
  hireDate: string;
  birthday: string;
  gender: StaffGender;
  shiftType: string;
  status: "active" | "inactive";
  note: string;
};
