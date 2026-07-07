import { User, Bell, Settings, Ticket, ShoppingBag, CreditCard, Shield, Info, LogOut, Trash2, ChevronRight, Edit2 } from "lucide-react";
import { BottomNav } from "./components/BottomNav";
import { useNavigate } from "react-router";

// Theme tokens
const TOKENS = {
  accent: {
    activeGreen: '#00E676',
    red: '#FF453A',
  },
  border: {
    glass: 'rgba(255, 255, 255, 0.1)',
  },
  radius: {
    widget: '22px',
    pill: '999px',
  },
};

export default function Profile() {
  const navigate = useNavigate();

  const glassStyle = {
    background: 'rgba(255, 255, 255, 0.04)',
    border: `1px solid ${TOKENS.border.glass}`,
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderRadius: TOKENS.radius.widget,
  };

  return (
    <div className="relative min-h-screen w-full bg-[#050505] text-white font-sans selection:bg-[#00E676]/30 pb-28">
      {/* Background Ambience - Centered behind avatar */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
        <div className="absolute top-[5%] left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-white/[0.03] rounded-full blur-[100px]" />
      </div>

      {/* Main Content */}
      <main className="relative flex-1 overflow-y-auto overflow-x-hidden z-10" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        <style>{`::-webkit-scrollbar { display: none; }`}</style>

        <div className="px-6 pt-6">

          {/* Top Navigation Row */}
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-white text-[17px] tracking-tight font-semibold hidden">
              Profile
            </h1>
            <div className="flex-1"></div> {/* Spacer to push settings right if needed, or just right align */}
          </div>

          {/* V3 Identity Block (Centered iOS Contacts Style) */}
          <section className="mb-10 flex flex-col items-center text-center">
            {/* Avatar */}
            <div className="relative mb-5 group">
              <div
                className="w-[140px] h-[140px] rounded-full flex items-center justify-center overflow-hidden shadow-2xl"
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 255, 255, 0.08)'
                }}
              >
                <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80" alt="" />
                <User className="text-white/40" size={64} strokeWidth={1.5} />
              </div>
              {/* Edit Icon Floating */}
              <div className="absolute bottom-0 right-0 w-8 h-8 bg-[#181818] rounded-full flex items-center justify-center border border-white/10 shadow-lg cursor-pointer hover:bg-[#202020] transition-colors">
                <Edit2 size={12} className="text-white/70" />
              </div>
            </div>

            {/* Name */}
            <h2 className="text-[26px] font-bold text-white tracking-tight leading-tight mb-3">Marko Marković</h2>

            {/* Status Pill */}
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full mb-3"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)'
              }}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-[#00E676] shadow-[0_0_8px_rgba(0,230,118,0.6)]" />
              <span className="text-[#00E676] text-[12px] font-bold tracking-wide uppercase">Fitnes + Cardio (30 Dana)</span>
            </div>

            <p className="text-white/30 text-[14px]">Member since Sep 2023</p>
          </section>

          {/* ACTIVITY Section */}
          <section className="mb-8">
            <h3 className="text-[12px] font-bold text-white/30 uppercase tracking-widest px-1 mb-3">Activity</h3>
            <div className="flex flex-col gap-3">
              {[
                { icon: Ticket, label: 'Memberships', sub: 'Premium Active', onClick: () => navigate('/memberships') },
                { icon: ShoppingBag, label: 'Purchase History', sub: '12 Orders' },
              ].map((item, i) => (
                <button
                  key={i}
                  onClick={item.onClick}
                  className="w-full flex items-center justify-between p-4 px-5 transition-transform active:scale-[0.98] group"
                  style={glassStyle}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/50 group-hover:text-white transition-colors border border-white/5">
                      <item.icon size={18} />
                    </div>
                    <div className="text-left">
                      <div className="text-[15px] font-medium text-white/90 group-hover:text-white transition-colors">{item.label}</div>
                      {item.sub && <div className="text-[13px] text-white/40 group-hover:text-white/60 transition-colors">{item.sub}</div>}
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-white/10 group-hover:text-white/30 transition-colors" />
                </button>
              ))}
            </div>
          </section>

          {/* ACCOUNT Section */}
          <section className="mb-8">
            <h3 className="text-[12px] font-bold text-white/30 uppercase tracking-widest px-1 mb-3">Account</h3>
            <div className="flex flex-col gap-3">
              {[
                { icon: CreditCard, label: 'Payment Methods', sub: 'Visa •••• 4242' },
                { icon: Bell, label: 'Notifications', sub: 'On' },
                { icon: Settings, label: 'Profile Settings' },
              ].map((item, i) => (
                <button
                  key={i}
                  className="w-full flex items-center justify-between p-4 px-5 transition-transform active:scale-[0.98] group"
                  style={glassStyle}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/50 group-hover:text-white transition-colors border border-white/5">
                      <item.icon size={18} />
                    </div>
                    <div className="text-left">
                      <div className="text-[15px] font-medium text-white/90 group-hover:text-white transition-colors">{item.label}</div>
                      {item.sub && <div className="text-[13px] text-white/40 group-hover:text-white/60 transition-colors">{item.sub}</div>}
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-white/10 group-hover:text-white/30 transition-colors" />
                </button>
              ))}
            </div>
          </section>

          {/* SUPPORT Section */}
          <section className="mb-10">
            <h3 className="text-[12px] font-bold text-white/30 uppercase tracking-widest px-1 mb-3">Support</h3>
            <div className="flex flex-col gap-3">
              {[
                { icon: Shield, label: 'Privacy & Security' },
                { icon: Info, label: 'Legal Information' },
              ].map((item, i) => (
                <button
                  key={i}
                  className="w-full flex items-center justify-between p-4 px-5 transition-transform active:scale-[0.98] group"
                  style={glassStyle}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/50 group-hover:text-white transition-colors border border-white/5">
                      <item.icon size={18} />
                    </div>
                    <span className="text-[15px] font-medium text-white/90 group-hover:text-white transition-colors">{item.label}</span>
                  </div>
                  <ChevronRight size={16} className="text-white/10 group-hover:text-white/30 transition-colors" />
                </button>
              ))}
            </div>
          </section>

          {/* DANGER ZONE (Bottom) */}
          <section className="space-y-4 mb-8 pt-4 border-t border-white/5">
            <button
              className="w-full flex items-center justify-between p-4 px-5 transition-transform active:scale-[0.98] group"
              style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                borderRadius: TOKENS.radius.widget,
              }}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 group-hover:text-white transition-colors border border-white/5">
                  <LogOut size={18} />
                </div>
                <span className="text-[15px] font-medium text-white/60 group-hover:text-white transition-colors">Log Out</span>
              </div>
            </button>

            <button
              className="w-full flex items-center justify-between p-4 px-5 transition-transform active:scale-[0.98] group"
              style={{
                background: 'rgba(255, 69, 58, 0.04)',
                border: '1px solid rgba(255, 69, 58, 0.08)',
                backdropFilter: 'blur(10px)',
                WebkitBackdropFilter: 'blur(10px)',
                borderRadius: TOKENS.radius.widget,
              }}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-500/70 group-hover:text-red-500 transition-colors border border-red-500/10">
                  <Trash2 size={18} />
                </div>
                <span className="text-[15px] font-medium text-red-500/80 group-hover:text-red-500 transition-colors">Delete Account</span>
              </div>
            </button>
          </section>

        </div>
      </main>

      <BottomNav />
    </div>
  );
}
