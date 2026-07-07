import { ArrowLeft, Calendar, Clock, MapPin, User, Check, AlertCircle, TrendingUp, X } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { useState } from "react";
import { motion } from "motion/react";

// Theme tokens (shared)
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
        button: '16px',
    },
};

// Mock Data (In a real app, fetch based on ID)
const CLASS_DATA = {
    id: 1,
    name: "Advanced Yoga Flow",
    trainer: "Sarah K.",
    time: "09:00 - 10:30",
    date: "Today, 12 Dec",
    duration: "90 min",
    intensity: "High",
    location: "Studio A",
    spots: 3,
    full: false,
    image: "https://images.unsplash.com/photo-1651077837628-52b3247550ae?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b2dhJTIwY2xhc3MlMjBzdHVkaW98ZW58MXx8fHwxNzY1NDY0ODU0fDA&ixlib=rb-4.1.0&q=80&w=1080",
    description: "A dynamic Vinyasa flow designed to build heat, endurance, and flexibility. Expect advanced postures and a focus on breath control.",
};

export default function ClassDetails() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [isReserved, setIsReserved] = useState(false);

    // Use mock data for now
    const training = CLASS_DATA;

    const handleReserve = () => {
        setIsReserved(!isReserved);
    };

    return (
        <div className="relative min-h-screen w-full bg-[#050505] text-white font-sans selection:bg-[#00E676]/30">

            {/* Hero Image */}
            <div className="absolute top-0 left-0 w-full h-[65vh] z-0">
                <img
                    src={training.image}
                    alt={training.name}
                    className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/20 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-transparent" />
            </div>

            {/* Navigation Header */}
            <div className="fixed top-0 left-0 w-full z-50 px-6 pt-6 flex items-center justify-between">
                <button
                    onClick={() => navigate(-1)}
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-black/20 backdrop-blur-md border border-white/10 text-white active:scale-95 transition-transform"
                >
                    <ArrowLeft size={20} strokeWidth={2} />
                </button>
            </div>

            {/* Content */}
            <div className="relative z-10 pt-[35vh] px-6 pb-32">

                {/* Title Block */}
                <div className="mb-6">
                    <h1 className="text-[32px] font-bold leading-tight mb-2 text-white shadow-xl drop-shadow-lg">
                        {training.name}
                    </h1>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
                            <User size={14} className="text-white" />
                        </div>
                        <span className="text-white/80 text-[15px] font-medium">{training.trainer}</span>
                    </div>
                </div>

                {/* Info Cards */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <div
                        className="p-4 rounded-[20px] flex flex-col gap-1"
                        style={{
                            background: 'rgba(255, 255, 255, 0.02)',
                            border: `1px solid ${TOKENS.border.glass}`,
                            backdropFilter: 'blur(5px)',
                            WebkitBackdropFilter: 'blur(5px)',
                        }}
                    >
                        <Calendar size={18} className="text-[#00E676] mb-1" />
                        <span className="text-white/40 text-[12px] uppercase tracking-wider">Date</span>
                        <span className="text-white font-medium">{training.date}</span>
                    </div>
                    <div
                        className="p-4 rounded-[20px] flex flex-col gap-1"
                        style={{
                            background: 'rgba(255, 255, 255, 0.02)',
                            border: `1px solid ${TOKENS.border.glass}`,
                            backdropFilter: 'blur(5px)',
                            WebkitBackdropFilter: 'blur(5px)',
                        }}
                    >
                        <Clock size={18} className="text-[#00E676] mb-1" />
                        <span className="text-white/40 text-[12px] uppercase tracking-wider">Time</span>
                        <span className="text-white font-medium">{training.time}</span>
                    </div>
                    <div
                        className="p-4 rounded-[20px] flex flex-col gap-1"
                        style={{
                            background: 'rgba(255, 255, 255, 0.02)',
                            border: `1px solid ${TOKENS.border.glass}`,
                            backdropFilter: 'blur(5px)',
                            WebkitBackdropFilter: 'blur(5px)',
                        }}
                    >
                        <TrendingUp size={18} className="text-[#00E676] mb-1" />
                        <span className="text-white/40 text-[12px] uppercase tracking-wider">Intensity</span>
                        <span className="text-white font-medium">{training.intensity}</span>
                    </div>
                    <div
                        className="p-4 rounded-[20px] flex flex-col gap-1"
                        style={{
                            background: 'rgba(255, 255, 255, 0.02)',
                            border: `1px solid ${TOKENS.border.glass}`,
                            backdropFilter: 'blur(5px)',
                            WebkitBackdropFilter: 'blur(5px)',
                        }}
                    >
                        <MapPin size={18} className="text-[#00E676] mb-1" />
                        <span className="text-white/40 text-[12px] uppercase tracking-wider">Location</span>
                        <span className="text-white font-medium">{training.location}</span>
                    </div>
                </div>

                {/* Description */}
                <div className="mb-8">
                    <h3 className="text-[17px] font-bold mb-2">About this class</h3>
                    <p className="text-white/60 leading-relaxed text-[15px]">
                        {training.description}
                    </p>
                </div>

            </div>

            {/* Floating Action Bar */}
            <div className="fixed bottom-0 left-0 w-full p-6 pt-0 bg-gradient-to-t from-[#050505] via-[#050505] to-transparent z-50">
                <div className="flex items-center justify-between mb-4 px-1">
                    <div className="flex items-center gap-2 text-[#00E676]">
                        <AlertCircle size={16} />
                        <span className="text-[13px] font-medium">{training.spots} spots left</span>
                    </div>
                    <div className="text-white/40 text-[13px]">
                        45 mins
                    </div>
                </div>
                <button
                    onClick={handleReserve}
                    className="w-full h-[64px] rounded-[22px] flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                    style={{
                        background: isReserved
                            ? 'rgba(255, 69, 58, 0.08)'
                            : 'rgba(0, 230, 118, 0.08)',
                        border: isReserved
                            ? '1px solid rgba(255, 69, 58, 0.15)'
                            : '1px solid rgba(0, 230, 118, 0.2)',
                        backdropFilter: 'blur(8px)',
                        WebkitBackdropFilter: 'blur(8px)',
                    }}
                >
                    {isReserved ? (
                        <>
                            <X size={18} style={{ color: TOKENS.accent.red }} strokeWidth={2.5} />
                            <span
                                style={{
                                    fontSize: '17px',
                                    fontWeight: 700,
                                    color: TOKENS.accent.red,
                                    letterSpacing: '-0.02em',
                                }}
                            >
                                Cancel Reservation
                            </span>
                        </>
                    ) : (
                        <>
                            <Check size={18} style={{ color: TOKENS.accent.activeGreen }} strokeWidth={3} />
                            <span
                                style={{
                                    fontSize: '17px',
                                    fontWeight: 700,
                                    color: TOKENS.accent.activeGreen,
                                    letterSpacing: '-0.02em',
                                }}
                            >
                                Confirm Attendance
                            </span>
                        </>
                    )}
                </button>
            </div>

        </div>
    );
}