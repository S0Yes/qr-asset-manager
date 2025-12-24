import React, { useState, useEffect } from 'react';
import { Asset, AssetStatus, DEFAULT_CATEGORIES } from '../types';
import { analyzeAssetImage } from '../services/geminiService';
import { Save, Loader2, Wand2, Image as ImageIcon } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface AssetFormProps {
  initialData?: Asset;
  onSave: (asset: Asset) => void;
  onCancel: () => void;
}

const AssetForm: React.FC<AssetFormProps> = ({ initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Asset>({
    id: initialData?.id || uuidv4(),
    name: initialData?.name || '',
    serialNumber: initialData?.serialNumber || '',
    model: initialData?.model || '',
    category: initialData?.category || DEFAULT_CATEGORIES[0],
    status: initialData?.status || AssetStatus.ACTIVE,
    purchaseDate: initialData?.purchaseDate || new Date().toISOString().split('T')[0],
    price: initialData?.price || 0,
    location: initialData?.location || '',
    description: initialData?.description || '',
    lastUpdated: new Date().toISOString()
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' ? parseFloat(value) || 0 : value
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setIsAnalyzing(true);
      setError(null);
      
      try {
        const aiData = await analyzeAssetImage(file);
        
        setFormData(prev => ({
          ...prev,
          name: aiData.name || prev.name,
          model: aiData.model || prev.model,
          serialNumber: aiData.serialNumber || prev.serialNumber,
          category: aiData.category || prev.category,
          description: aiData.description || prev.description,
          price: aiData.estimatedPrice || prev.price,
        }));
      } catch (err) {
        setError("การวิเคราะห์รูปภาพล้มเหลว กรุณาลองใหม่อีกครั้งหรือกรอกข้อมูลด้วยตนเอง");
      } finally {
        setIsAnalyzing(false);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, lastUpdated: new Date().toISOString() });
  };

  return (
    <div className="bg-zinc-900 rounded-xl shadow-md border border-zinc-800 p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-zinc-100">
          {initialData ? 'แก้ไขข้อมูลครุภัณฑ์' : 'เพิ่มครุภัณฑ์ใหม่'}
        </h2>
        {!initialData && (
          <div className="relative">
            <input
              type="file"
              accept="image/*"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              onChange={handleImageUpload}
              disabled={isAnalyzing}
            />
            <button 
              type="button"
              disabled={isAnalyzing}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                isAnalyzing 
                  ? 'bg-zinc-800 text-zinc-500 cursor-wait' 
                  : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-900/20'
              }`}
            >
              {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
              {isAnalyzing ? 'กำลังวิเคราะห์...' : 'เติมข้อมูลด้วย AI'}
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-900/20 text-red-400 rounded-lg text-sm flex items-center gap-2 border border-red-900/30">
            <Loader2 className="w-4 h-4" />
            {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">ชื่อครุภัณฑ์</label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 outline-none text-zinc-100 transition-all placeholder-zinc-600"
              placeholder="เช่น MacBook Pro 16"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">หมวดหมู่</label>
            <div className="relative">
                <input
                    list="categories"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500/50 outline-none text-zinc-100 placeholder-zinc-600"
                    placeholder="เลือกหรือพิมพ์หมวดหมู่ใหม่..."
                />
                <datalist id="categories">
                    {DEFAULT_CATEGORIES.map(cat => (
                        <option key={cat} value={cat} />
                    ))}
                </datalist>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">สถานะ</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500/50 outline-none text-zinc-100"
            >
              {Object.values(AssetStatus).map(stat => (
                <option key={stat} value={stat}>{stat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">หมายเลขซีเรียล (S/N)</label>
            <input
              type="text"
              name="serialNumber"
              value={formData.serialNumber}
              onChange={handleInputChange}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500/50 outline-none text-zinc-100 placeholder-zinc-600"
              placeholder="เช่น SN12345678"
            />
          </div>
          
           <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">รุ่น / โมเดล</label>
            <input
              type="text"
              name="model"
              value={formData.model}
              onChange={handleInputChange}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500/50 outline-none text-zinc-100 placeholder-zinc-600"
              placeholder="เช่น A2141"
            />
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">วันที่จัดซื้อ</label>
            <input
              type="date"
              name="purchaseDate"
              value={formData.purchaseDate}
              onChange={handleInputChange}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500/50 outline-none text-zinc-100 placeholder-zinc-600 [color-scheme:dark]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">ราคา (บาท)</label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-zinc-500">฿</span>
              <input
                type="number"
                name="price"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={handleInputChange}
                className="w-full pl-8 pr-3 py-2 bg-zinc-950 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500/50 outline-none text-zinc-100 placeholder-zinc-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">สถานที่ตั้ง</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500/50 outline-none text-zinc-100 placeholder-zinc-600"
              placeholder="เช่น ห้องทำงาน 304, โกดัง A"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-400 mb-1">รายละเอียดเพิ่มเติม</label>
            <textarea
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleInputChange}
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-700 rounded-lg focus:ring-2 focus:ring-emerald-500/50 outline-none text-zinc-100 placeholder-zinc-600 resize-none"
              placeholder="รายละเอียด..."
            />
          </div>
        </div>

        <div className="col-span-1 md:col-span-2 flex justify-end gap-3 mt-4 pt-4 border-t border-zinc-800">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 rounded-lg text-zinc-400 hover:bg-zinc-800 font-medium transition-colors"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 shadow-md font-medium transition-all"
          >
            <Save className="w-4 h-4" />
            บันทึกข้อมูล
          </button>
        </div>
      </form>
    </div>
  );
};

export default AssetForm;