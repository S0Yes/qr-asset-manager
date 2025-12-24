import { Asset, AssetStatus, DEFAULT_CATEGORIES } from '../types';

// 👇 URL ของ Google Apps Script ที่คุณให้มา
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyrQNSmEZc2fhv-KGqWOhas63XejAejbIGbAWC3H0WLOYMvE-rYSSdeYNasfji6zbQ/exec';

const STORAGE_KEY = 'qr_asset_manager_data';
export const fetchAssets = async (): Promise<Asset[]> => {
  try {
    console.log("กำลังเชื่อมต่อ Google Sheets...");
    const response = await fetch(GOOGLE_SCRIPT_URL);
    
    // แปลงข้อมูลที่ได้รับเป็น JSON
    const data = await response.json();
    console.log("ได้รับข้อมูลแล้ว:", data);

    // (Optional) บันทึกลงเครื่องไว้ด้วย เผื่อเน็ตหลุดจะได้มีข้อมูลเก่าโชว์
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    
    return data;
  } catch (error) {
    console.error("เกิดข้อผิดพลาดในการดึงข้อมูล:", error);
    // ถ้าดึงไม่ได้ ให้ลองเอาข้อมูลเก่าในเครื่องมาโชว์แทน (Fallback)
    return getAssets(); 
  }
};
export const getAssets = (): Asset[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to load assets", error);
    return [];
  }
};

// 👇 เปลี่ยนฟังก์ชันนี้เป็น async เพื่อให้ส่งข้อมูลผ่านอินเทอร์เน็ตได้
export const saveAsset = async (asset: Asset): Promise<boolean> => {
  // 1. บันทึกลง LocalStorage ก่อน (เพื่อให้หน้าจออัปเดตทันทีโดยไม่ต้องรอเน็ต)
  const assets = getAssets();
  const existingIndex = assets.findIndex(a => a.id === asset.id);
  
  if (existingIndex >= 0) {
    assets[existingIndex] = asset;
  } else {
    assets.push(asset);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));

  // 2. ส่งข้อมูลไปเก็บที่ Google Sheets
  try {
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors", // 👈 สำคัญมาก: ต้องใส่ไว้เพื่อไม่ให้ติดปัญหาเรื่องความปลอดภัยของ Browser
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(asset),
    });

    console.log("ส่งข้อมูลไป Google Sheets เรียบร้อยแล้ว");
    return true;

  } catch (error) {
    console.error("ไม่สามารถบันทึกลง Google Sheets ได้:", error);
    return false;
  }
};

export const deleteAsset = (id: string): void => {
  const assets = getAssets();
  const filtered = assets.filter(a => a.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

export const getAssetById = (id: string): Asset | undefined => {
  const assets = getAssets();
  return assets.find(a => a.id === id);
};

// Seed initial data if empty
export const seedData = () => {
  const assets = getAssets();
  if (assets.length === 0) {
    const dummyAssets: Asset[] = [
      {
        id: '550e8400-e29b-41d4-a716-446655440000',
        name: 'MacBook Pro M1',
        serialNumber: 'C02XXXXX',
        model: 'A2338',
        category: 'อุปกรณ์อิเล็กทรอนิกส์',
        status: AssetStatus.ACTIVE,
        purchaseDate: '2023-01-15',
        price: 42900,
        location: 'ห้องทำงาน 301',
        description: 'เครื่องสำหรับทีมออกแบบกราฟิก',
        lastUpdated: new Date().toISOString()
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440001',
        name: 'เก้าอี้เพื่อสุขภาพ',
        serialNumber: 'HM-AERON-001',
        model: 'Aeron',
        category: 'เฟอร์นิเจอร์',
        status: AssetStatus.ACTIVE,
        purchaseDate: '2022-11-20',
        price: 28500,
        location: 'ห้องผู้จัดการ',
        description: 'เก้าอี้ประจำตำแหน่งผู้จัดการ',
        lastUpdated: new Date().toISOString()
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440002',
        name: 'Dell XPS 15',
        serialNumber: 'DL-5520-X',
        model: 'XPS 9520',
        category: 'อุปกรณ์อิเล็กทรอนิกส์',
        status: AssetStatus.MAINTENANCE,
        purchaseDate: '2023-03-10',
        price: 58000,
        location: 'แผนกไอที',
        description: 'รอเปลี่ยนแบตเตอรี่และเช็คสภาพ',
        lastUpdated: new Date().toISOString()
      }
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dummyAssets));
  }
};