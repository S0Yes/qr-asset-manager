import React, { useState } from 'react';
import { Asset, AssetStatus, DEFAULT_CATEGORIES } from '../types';
import { Edit2, Trash2, QrCode, Search, Filter, Eye } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../contexts/AuthContext';

interface AssetListProps {
  assets: Asset[];
  onEdit: (asset: Asset) => void;
  onDelete: (id: string) => void;
  onView: (asset: Asset) => void;
}

const AssetList: React.FC<AssetListProps> = ({ assets, onEdit, onDelete, onView }) => {
  const { isAdmin } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [selectedQR, setSelectedQR] = useState<Asset | null>(null);

  // Get all unique categories from existing assets + defaults
  const availableCategories = Array.from(new Set([
    ...DEFAULT_CATEGORIES,
    ...assets.map(a => a.category)
  ])).filter(Boolean).sort();

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          asset.serialNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          asset.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'All' || asset.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const getStatusColor = (status: AssetStatus) => {
    switch (status) {
      case AssetStatus.ACTIVE: return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
      case AssetStatus.MAINTENANCE: return 'bg-amber-500/10 text-amber-400 border border-amber-500/20';
      case AssetStatus.BROKEN: return 'bg-orange-500/10 text-orange-400 border border-orange-500/20';
      case AssetStatus.RETIRED: return 'bg-zinc-700/30 text-zinc-400 border border-zinc-600/30';
      case AssetStatus.LOST: return 'bg-red-500/10 text-red-400 border border-red-500/20';
      default: return 'bg-zinc-700/30 text-zinc-400';
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row justify-between gap-4 bg-zinc-900 p-4 rounded-xl shadow-md border border-zinc-800">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-5 h-5 text-zinc-500" />
          <input
            type="text"
            placeholder="ค้นหาจากชื่อ, S/N, สถานที่..."
            className="w-full pl-10 pr-4 py-2 bg-zinc-950 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none text-zinc-100 placeholder-zinc-600 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
            <div className="relative">
                <Filter className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
                <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="pl-9 pr-8 py-2 bg-zinc-950 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500/50 outline-none appearance-none text-zinc-300 cursor-pointer max-w-[200px] truncate"
                >
                    <option value="All">ทุกหมวดหมู่</option>
                    {availableCategories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-zinc-900 rounded-xl shadow-md border border-zinc-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-zinc-950 border-b border-zinc-800">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-zinc-400 uppercase tracking-wider">ข้อมูลครุภัณฑ์</th>
                <th className="px-6 py-3 text-xs font-semibold text-zinc-400 uppercase tracking-wider">หมวดหมู่</th>
                <th className="px-6 py-3 text-xs font-semibold text-zinc-400 uppercase tracking-wider">สถานที่</th>
                <th className="px-6 py-3 text-xs font-semibold text-zinc-400 uppercase tracking-wider">สถานะ</th>
                <th className="px-6 py-3 text-xs font-semibold text-zinc-400 uppercase tracking-wider">ราคา</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-zinc-400 uppercase tracking-wider">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {filteredAssets.length === 0 ? (
                <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-zinc-500">
                        ไม่พบข้อมูลครุภัณฑ์ที่ค้นหา
                    </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => (
                    <tr key={asset.id} className="hover:bg-zinc-800/50 transition-colors group">
                    <td className="px-6 py-4">
                        <div className="flex flex-col">
                        <span className="font-medium text-zinc-200">{asset.name}</span>
                        <span className="text-xs text-zinc-500">S/N: {asset.serialNumber}</span>
                        </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-400">{asset.category}</td>
                    <td className="px-6 py-4 text-sm text-zinc-400">{asset.location}</td>
                    <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(asset.status)}`}>
                        {asset.status}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-400">฿{asset.price.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                        <button onClick={() => setSelectedQR(asset)} title="ดู QR" className="p-1.5 text-zinc-400 hover:text-emerald-400 hover:bg-emerald-500/10 rounded transition-colors">
                            <QrCode className="w-4 h-4" />
                        </button>
                        <button onClick={() => onView(asset)} title="ดูรายละเอียด" className="p-1.5 text-zinc-400 hover:text-teal-400 hover:bg-teal-500/10 rounded transition-colors">
                            <Eye className="w-4 h-4" />
                        </button>
                        
                        {/* Admin Only Actions */}
                        {isAdmin && (
                            <>
                                <button onClick={() => onEdit(asset)} title="แก้ไข" className="p-1.5 text-zinc-400 hover:text-amber-400 hover:bg-amber-500/10 rounded transition-colors">
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => onDelete(asset.id)} title="ลบ" className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </>
                        )}
                    </td>
                    </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Code Modal */}
      {selectedQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={() => setSelectedQR(null)}>
          <div className="bg-zinc-900 p-8 rounded-2xl shadow-2xl flex flex-col items-center max-w-sm w-full animate-scale-in border border-zinc-800" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-zinc-100 mb-1">{selectedQR.name}</h3>
            <p className="text-sm text-zinc-500 mb-6">{selectedQR.serialNumber}</p>
            
            <div className="p-4 bg-white rounded-xl mb-6">
                <QRCodeSVG value={selectedQR.id} size={200} level="H" />
            </div>

            <div className="w-full grid grid-cols-2 gap-2 text-sm">
                <div className="text-zinc-500">รหัส:</div>
                <div className="text-zinc-300 font-mono text-xs truncate">{selectedQR.id}</div>
                <div className="text-zinc-500">หมวดหมู่:</div>
                <div className="text-zinc-300">{selectedQR.category}</div>
            </div>

            <button 
                onClick={() => window.print()} 
                className="mt-6 w-full py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition-colors print:hidden font-medium"
            >
                พิมพ์สติกเกอร์
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssetList;