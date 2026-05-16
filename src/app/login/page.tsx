"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Eye, EyeOff, Target } from "lucide-react";
import { apiClient } from "@/lib/utils/api-client";
import { useAuthStore } from "@/store/auth.store";
import type { SessionUser } from "@/types";

const DEMO_ACCOUNTS = [
  { role: "Employee", email: "employee@goalportal.com", password: "Employee@123", color: "#7BA98B", initial: "E" },
  { role: "Manager",  email: "manager@goalportal.com",  password: "Manager@123",  color: "#8A9BB8", initial: "M" },
  { role: "Admin",    email: "admin@goalportal.com",    password: "Admin@123",    color: "#C96443", initial: "A" },
];

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error("Enter email and password"); return; }
    setLoading(true);
    try {
      const data = await apiClient.post<{ user: SessionUser; token: string }>("/auth/login", { email, password });
      setUser(data.user);
      toast.success(`Welcome, ${data.user.name.split(" ")[0]}!`);
      const dest = data.user.role === "ADMIN" ? "/admin/dashboard" : data.user.role === "MANAGER" ? "/manager/dashboard" : "/employee/dashboard";
      router.push(dest);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] flex overflow-hidden">
      {/* Left panel */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="hidden lg:flex flex-col justify-between w-[52%] p-14 relative overflow-hidden"
      >
        <div className="absolute inset-0 opacity-5" style={{ background: "radial-gradient(ellipse at 20% 80%, #E8FF47 0%, transparent 60%)" }} />
        
        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-[#E8FF47] rounded-xl flex items-center justify-center">
            <Target size={20} className="text-[#0D0D0D]" />
          </div>
          <span className="text-white font-bold text-xl tracking-tight">Objective</span>
        </div>

        {/* Hero */}
        <div className="relative z-10 space-y-6">
          <p className="text-[#E8FF47] text-xs font-semibold tracking-[0.2em] uppercase">Goal Setting & Tracking Portal</p>
          <h1 className="text-white text-5xl font-bold leading-[1.08] tracking-tight">
            Every great<br/>result starts<br/>with a goal.
          </h1>
          <p className="text-gray-400 text-base max-w-sm leading-relaxed">
            Set objectives, track progress quarterly, and drive real outcomes — all in one system.
          </p>
          <div className="flex gap-10 pt-2">
            {[["100%", "Weightage enforced"], ["4", "Quarterly windows"], ["3", "Role-based access"]].map(([n, l]) => (
              <div key={l}>
                <p className="text-[#E8FF47] text-2xl font-bold">{n}</p>
                <p className="text-gray-500 text-xs mt-0.5">{l}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="relative z-10 text-gray-600 text-xs">© {new Date().getFullYear()} Objective Portal</p>
      </motion.div>

      {/* Right panel */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="flex-1 flex items-center justify-center bg-gray-50 p-8"
      >
        <div className="w-full max-w-[400px]">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-10">
            <div className="w-9 h-9 bg-[#0D0D0D] rounded-xl flex items-center justify-center">
              <Target size={18} className="text-[#E8FF47]" />
            </div>
            <span className="font-bold text-gray-900 text-lg">Objective</span>
          </div>

          <h2 className="text-3xl font-bold text-gray-900 mb-1 tracking-tight">Sign in</h2>
          <p className="text-gray-500 text-sm mb-8">Enter your credentials to continue</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-gray-400 focus:ring-2 focus:ring-gray-900/5 bg-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
                  className="w-full px-4 py-3 pr-11 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-gray-400 focus:ring-2 focus:ring-gray-900/5 bg-white" />
                <button type="button" onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full mt-2 bg-[#0D0D0D] text-[#E8FF47] py-3.5 rounded-xl font-semibold text-sm hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? (
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity=".3" strokeWidth="3"/>
                  <path d="M12 2a10 10 0 0110 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/>
                </svg>
              ) : null}
              {loading ? "Signing in…" : "Sign in →"}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-3">Demo accounts — click to fill</p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button key={acc.role} onClick={() => { setEmail(acc.email); setPassword(acc.password); toast.success(`${acc.role} filled`); }}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-200 bg-white hover:border-gray-400 hover:shadow-sm transition-all active:scale-95">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: acc.color }}>
                    {acc.initial}
                  </div>
                  <span className="text-xs font-medium text-gray-700">{acc.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}