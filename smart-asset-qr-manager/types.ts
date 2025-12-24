export enum AssetStatus {
  ACTIVE = 'ใช้งานปกติ',
  MAINTENANCE = 'ส่งซ่อม',
  BROKEN = 'ชำรุด',
  RETIRED = 'จำหน่ายออก',
  LOST = 'สูญหาย'
}

// Default suggestions, but user can type anything
export const DEFAULT_CATEGORIES = [
  'อุปกรณ์อิเล็กทรอนิกส์',
  'เฟอร์นิเจอร์',
  'ยานพาหนะ',
  'เครื่องจักร',
  'อื่นๆ'
];

export interface Asset {
  id: string;
  name: string;
  serialNumber: string;
  model: string;
  category: string; // Changed to string to allow custom categories
  status: AssetStatus;
  purchaseDate: string;
  price: number;
  location: string;
  description: string;
  imageUrl?: string;
  lastUpdated: string;
}

export interface DashboardStats {
  totalAssets: number;
  totalValue: number;
  statusDistribution: { name: string; value: number }[];
  categoryDistribution: { name: string; value: number }[];
}

export type UserRole = 'admin' | 'viewer';

export interface User {
  username: string;
  role: UserRole;
  name: string;
}