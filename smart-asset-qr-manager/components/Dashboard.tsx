import React from 'react';
import { Asset, AssetStatus } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Package, DollarSign, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

interface DashboardProps {
  assets: Asset[];
}

// Adjusted colors: Green, Amber, Orange (Broken), Slate (Retired), Red (Lost)
const COLORS = ['#10b981', '#f59e0b', '#f97316', '#64748b', '#ef4444'];

const Dashboard: React.FC<DashboardProps> = ({ assets }) => {
  // Calculate Stats
  const totalAssets = assets.length;
  const totalValue = assets.reduce((sum, asset) => sum + (asset.price || 0), 0);
  const activeAssets = assets.filter(a => a.status === AssetStatus.ACTIVE).length;
  const maintenanceAssets = assets.filter(a => a.status === AssetStatus.MAINTENANCE).length;
  const brokenAssets = assets.filter(a => a.status === AssetStatus.BROKEN).length;

  // Prepare Chart Data
  const statusData = [
    { name: 'ใช้งานปกติ', value: activeAssets },
    { name: 'ส่งซ่อม', value: maintenanceAssets },
    { name: 'ชำรุด', value: brokenAssets },
    { name: 'จำหน่ายออก', value: assets.filter(a => a.status === AssetStatus.RETIRED).length },
    { name: 'สูญหาย', value: assets.filter(a => a.status === AssetStatus.LOST).length },
  ].filter(d => d.value > 0);

  const StatCard = ({ title, value, icon: Icon, color, subValue }: any) => (
    <div className="bg-zinc-900 p-6 rounded-xl shadow-md border border-zinc-800">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-zinc-400 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-zinc-100">{value}</h3>
          {subValue && <p className="text-xs text-zinc-500 mt-1">{subValue}</p>}
        </div>
        <div className={`p-3 rounded-lg ${color} bg-opacity-20`}>
          <Icon className={`w-6 h-6 text-${color.replace('bg-', '')}`} style={{ color: 'inherit' }} />
        </div>
      </div>
    </div>
  );

  const getIconColorClass = (colorClass: string) => {
      if (colorClass.includes('teal')) return 'text-teal-400 bg-teal-500/10 border border-teal-500/20';
      if (colorClass.includes('emerald')) return 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20';
      if (colorClass.includes('amber')) return 'text-amber-400 bg-amber-500/10 border border-amber-500/20';
      if (colorClass.includes('orange')) return 'text-orange-400 bg-orange-500/10 border border-orange-500/20';
      return 'text-zinc-400 bg-zinc-500/10 border border-zinc-500/20';
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="ครุภัณฑ์ทั้งหมด" 
          value={totalAssets} 
          icon={Package} 
          color={getIconColorClass('bg-teal-500')}
          subValue="รายการที่ติดตามทั้งหมด"
        />
        <StatCard 
          title="ใช้งานปกติ" 
          value={activeAssets} 
          icon={CheckCircle} 
          color={getIconColorClass('bg-emerald-600')}
          subValue={`${totalAssets > 0 ? ((activeAssets/totalAssets)*100).toFixed(1) : 0}% อัตราการใช้งาน`}
        />
        <StatCard 
          title="กำลังซ่อมบำรุง" 
          value={maintenanceAssets} 
          icon={AlertTriangle} 
          color={getIconColorClass('bg-amber-500')}
          subValue="ต้องดำเนินการ"
        />
         <StatCard 
          title="ชำรุด / เสียหาย" 
          value={brokenAssets} 
          icon={XCircle} 
          color={getIconColorClass('bg-orange-500')}
          subValue="รอจำหน่าย/ซ่อม"
        />
      </div>

      <div className="w-full">
        {/* Status Distribution */}
        <div className="bg-zinc-900 p-6 rounded-xl shadow-md border border-zinc-800 h-[450px]">
          <h3 className="text-lg font-semibold text-zinc-200 mb-4">สัดส่วนสถานะครุภัณฑ์</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={100}
                outerRadius={150}
                fill="#8884d8"
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#f4f4f5' }}
                itemStyle={{ color: '#f4f4f5' }}
                formatter={(value: number) => [value, 'รายการ']} 
              />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;