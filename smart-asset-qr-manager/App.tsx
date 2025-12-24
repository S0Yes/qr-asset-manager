import React, { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, useNavigate, useParams, Navigate } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, List, ScanLine, Settings, Menu, X, LogOut, User as UserIcon, Shield } from 'lucide-react';
import { Asset } from './types';
import * as storageService from './services/storageService';
import Dashboard from './components/Dashboard';
import AssetList from './components/AssetList';
import AssetForm from './components/AssetForm';
import Scanner from './components/Scanner';
import LoginScreen from './components/LoginScreen';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Helper for navigation highlighting
const NavLink = ({ to, icon: Icon, label, active }: any) => (
  <Link
    to={to}
    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
      active 
        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_-3px_rgba(16,185,129,0.2)]' 
        : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100'
    }`}
  >
    <Icon className={`w-5 h-5 ${active ? 'text-emerald-400' : ''}`} />
    <span className="font-medium">{label}</span>
  </Link>
);

const MainApp: React.FC = () => {
  const { user, isAdmin, logout } = useAuth();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [showScanner, setShowScanner] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Load data on mount with cloud sync
  useEffect(() => {
    const syncData = async () => {
      try {
        // โหลดข้อมูลจากเครื่องก่อน (กันจอดำ)
        storageService.seedData();
        refreshAssets();

        // 2. ลองดึงข้อมูลจาก Cloud
        console.log("กำลังดึงข้อมูล...");
        if (typeof storageService.fetchAssets === 'function') {
           const cloudData = await storageService.fetchAssets();
           if (cloudData && cloudData.length > 0) {
             setAssets(cloudData);
           }
        } else {
           console.log("ไม่พบฟังก์ชัน fetchAssets ใน storageService");
        }
        
      } catch (error) {
        console.error("เกิดข้อผิดพลาดแต่ไม่ให้จอดับ:", error);
      }
    };

    syncData();
  }, []);

  const refreshAssets = () => {
    setAssets(storageService.getAssets());
  };

  const handleSaveAsset = async (asset: Asset) => {
    if (!isAdmin) return;
    const success = await storageService.saveAsset(asset);
    refreshAssets();
    navigate('/list');
  };

  const handleDeleteAsset = (id: string) => {
    if (!isAdmin) return;
    if (window.confirm('คุณแน่ใจหรือไม่ที่จะลบข้อมูลครุภัณฑ์นี้?')) {
      storageService.deleteAsset(id);
      refreshAssets();
    }
  };

  const handleScanResult = (decodedText: string) => {
    setShowScanner(false);
    const asset = storageService.getAssetById(decodedText);
    if (asset) {
      if (isAdmin) {
          navigate(`/edit/${asset.id}`);
      } else {
          alert(`ข้อมูล: ${asset.name} (${asset.id})`);
      }
    } else {
      alert(`ไม่พบรหัสครุภัณฑ์ ${decodedText} ในระบบ`);
    }
  };

  if (!user) {
    return <LoginScreen />;
  }

  const currentPath = location.pathname;

  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden text-zinc-100">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-72 flex-col bg-zinc-900 border-r border-zinc-800 h-full shadow-xl z-10">
        <div className="p-6 border-b border-zinc-800">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-lg shadow-emerald-900/50 shrink-0 border-2 border-emerald-700/30 p-1.5">
                <img 
                   src="https://web.idt.psru.ac.th/2023/wp-content/uploads/2023/02/IDT-Logo-2023.png" 
                   alt="IDT Logo"
                   className="w-full h-full object-contain" 
                />
              </div>
              <div className="flex flex-col justify-center">
                 <h1 className="text-lg font-bold text-zinc-100 leading-tight">ระบบจัดการครุภัณฑ์</h1>
                 <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-900/30 px-2 py-0.5 rounded-full w-fit mt-1 border border-emerald-800/50">Smart Asset</span>
              </div>
            </div>
            
            <div className="flex flex-col gap-1 pt-3 border-t border-zinc-800/50">
               <span className="text-xs font-semibold text-zinc-400 leading-relaxed">
                 โครงการจัดตั้งสถาบันเทคโนโลยีดิจิทัล
               </span>
               <span className="text-[10px] text-zinc-600 font-light">
                 มหาวิทยาลัยราชภัฏพิบูลสงคราม
               </span>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <NavLink to="/" icon={LayoutDashboard} label="แดชบอร์ด" active={currentPath === '/'} />
          <NavLink to="/list" icon={List} label="รายการครุภัณฑ์" active={currentPath === '/list'} />
          {isAdmin && (
            <NavLink to="/add" icon={PlusCircle} label="เพิ่มครุภัณฑ์" active={currentPath === '/add'} />
          )}
        </nav>

        {/* User Info & Logout */}
        <div className="p-4 bg-zinc-950/50 border-t border-zinc-800">
            <div className="flex items-center justify-between mb-4 px-2">
                <div className="flex items-center gap-2">
                    <div className={`p-1.5 rounded-lg ${isAdmin ? 'bg-emerald-500/10 text-emerald-500' : 'bg-teal-500/10 text-teal-500'}`}>
                        {isAdmin ? <Shield className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
                    </div>
                    <div className="flex flex-col">
                        <span className="text-sm font-medium text-zinc-200">{user.name}</span>
                        <span className="text-[10px] text-zinc-500 uppercase">{user.role}</span>
                    </div>
                </div>
                <button onClick={logout} className="p-2 hover:bg-zinc-800 rounded-full text-zinc-500 hover:text-red-400 transition-colors" title="ออกจากระบบ">
                    <LogOut className="w-4 h-4" />
                </button>
            </div>

            {isAdmin && (
                <button 
                    onClick={() => setShowScanner(true)}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-500 hover:shadow-[0_0_20px_-5px_rgba(16,185,129,0.4)] transition-all duration-200 border border-emerald-500"
                >
                    <ScanLine className="w-5 h-5" />
                    สแกน QR Code
                </button>
            )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-zinc-950">
        {/* Mobile Header */}
        <header className="md:hidden bg-zinc-900 border-b border-zinc-800 p-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shrink-0 shadow-md border-2 border-emerald-700/30 p-1">
                <img 
                   src="https://web.idt.psru.ac.th/2023/wp-content/uploads/2023/02/IDT-Logo-2023.png" 
                   alt="IDT Logo"
                   className="w-full h-full object-contain" 
                />
            </div>
            <div className="flex flex-col">
              <h1 className="text-sm font-bold text-zinc-100 leading-tight">ระบบจัดการครุภัณฑ์</h1>
              <span className="text-[10px] text-zinc-500 font-medium truncate max-w-[220px]">
                โครงการจัดตั้งสถาบันเทคโนโลยีดิจิทัล
              </span>
            </div>
          </div>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-1 hover:bg-zinc-800 rounded-lg transition-colors">
            {mobileMenuOpen ? <X className="w-6 h-6 text-zinc-400" /> : <Menu className="w-6 h-6 text-zinc-400" />}
          </button>
        </header>

        {/* Mobile Menu Overlay */}
        {mobileMenuOpen && (
          <div className="absolute inset-0 z-40 bg-zinc-900 md:hidden pt-20 px-4 space-y-2 animate-fade-in border-b border-zinc-800 flex flex-col">
             <div className="pb-4 mb-4 border-b border-zinc-800">
                <p className="text-xs font-semibold text-zinc-400 px-4">
                    โครงการจัดตั้งสถาบันเทคโนโลยีดิจิทัล<br/>
                    <span className="text-zinc-600 font-light">มหาวิทยาลัยราชภัฏพิบูลสงคราม</span>
                </p>
             </div>
            <NavLink to="/" icon={LayoutDashboard} label="แดชบอร์ด" active={currentPath === '/'} />
            <NavLink to="/list" icon={List} label="รายการครุภัณฑ์" active={currentPath === '/list'} />
            {isAdmin && (
                <NavLink to="/add" icon={PlusCircle} label="เพิ่มครุภัณฑ์" active={currentPath === '/add'} />
            )}
            <div className="mt-auto border-t border-zinc-800 pt-4 pb-8 space-y-4">
                {isAdmin && (
                    <button 
                        onClick={() => {
                            setMobileMenuOpen(false);
                            setShowScanner(true);
                        }}
                        className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg text-emerald-400 bg-emerald-900/20 border border-emerald-800"
                    >
                        <ScanLine className="w-5 h-5" />
                        <span className="font-medium">สแกน QR Code</span>
                    </button>
                )}
                <div className="flex items-center justify-between px-2">
                    <span className="text-sm text-zinc-400">เข้าใช้งานโดย: <span className="text-zinc-200">{user.name}</span></span>
                    <button onClick={logout} className="text-sm text-red-400 flex items-center gap-1">
                        <LogOut className="w-4 h-4" /> ออกจากระบบ
                    </button>
                </div>
            </div>
          </div>
        )}

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
            <div className="max-w-6xl mx-auto">
                <Routes>
                    <Route path="/" element={<Dashboard assets={assets} />} />
                    <Route 
                        path="/list" 
                        element={
                            <AssetList 
                                assets={assets} 
                                onEdit={(a) => navigate(`/edit/${a.id}`)} 
                                onDelete={handleDeleteAsset}
                                onView={(a) => navigate(`/edit/${a.id}`)}
                            />
                        } 
                    />
                    <Route 
                        path="/add" 
                        element={
                            isAdmin ? (
                                <AssetForm onSave={handleSaveAsset} onCancel={() => navigate('/list')} />
                            ) : (
                                <Navigate to="/" replace />
                            )
                        } 
                    />
                    <Route 
                        path="/edit/:id" 
                        element={
                            <AssetEditWrapper 
                                assets={assets} 
                                onSave={handleSaveAsset} 
                                onCancel={() => navigate('/list')}
                                isAdmin={isAdmin}
                            />
                        } 
                    />
                </Routes>
            </div>
        </main>
      </div>

      {showScanner && isAdmin && (
        <Scanner 
            onScan={handleScanResult} 
            onClose={() => setShowScanner(false)} 
        />
      )}
    </div>
  );
};

const AssetEditWrapper = ({ assets, onSave, onCancel, isAdmin }: { assets: Asset[], onSave: any, onCancel: any, isAdmin: boolean }) => {
    const { id } = useParams();
    const asset = assets.find(a => a.id === id);

    if (!asset) {
        return <div className="p-8 text-center text-zinc-500">ไม่พบข้อมูลครุภัณฑ์</div>;
    }

    return (
        <div className={isAdmin ? '' : 'pointer-events-none opacity-80'}>
            {!isAdmin && <div className="mb-4 p-2 bg-amber-500/10 text-amber-500 rounded border border-amber-500/20 text-center text-sm">โหมดดูข้อมูลเท่านั้น (Viewer Mode)</div>}
            <AssetForm initialData={asset} onSave={onSave} onCancel={onCancel} />
        </div>
    );
}

const App: React.FC = () => {
  return (
    <HashRouter>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </HashRouter>
  );
};

export default App;