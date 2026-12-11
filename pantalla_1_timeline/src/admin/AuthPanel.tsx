import React, { useState } from 'react';
import { api, setToken, setUser } from './api';
import { ShieldCheck, Lock, LogIn, UserCheck, AlertCircle, WifiOff, Wifi } from 'lucide-react';

interface AuthPanelProps {
  onSuccess: () => void;
  defaultScreenId?: string;
}

const SCREEN_LABELS: Record<string, string> = {
  timeline: 'Pantalla 1 • Línea del Tiempo',
  armas: 'Pantalla 2 • Armas y Servicios',
  terrorismo: 'Pantalla 3 • Terrorismo y Pacificación',
  divisiones: 'Pantalla 4 • Divisiones del Ejército',
};

export const AuthPanel: React.FC<AuthPanelProps> = ({ onSuccess, defaultScreenId = 'armas' }) => {
  const [user, setUserInput] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);

  const screenId = defaultScreenId || 'armas';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanUser = user.trim().toLowerCase();
    const cleanPass = pass.trim();

    if (!cleanUser || !cleanPass) {
      setError('Por favor complete los campos de usuario y contraseña.');
      return;
    }

    setLoading(true);

    try {
      // api.login detecta automáticamente si el servidor está disponible.
      // Si no, usa SHA-256 local (funciona en Web Vercel y APK sin servidor).
      const res = await api.login(cleanUser, cleanPass, screenId);

      setToken(res.token);
      setUser({
        user: res.user,
        nombre: res.nombre,
        rol: res.rol,
        sessionId: res.sessionId,
        pantalla: res.pantalla,
        fecha_inicio: res.fecha_inicio,
        hora_inicio: res.hora_inicio,
      });

      // Mostrar indicador de modo offline si aplica
      if (res.offline) {
        setOfflineMode(true);
      }

      onSuccess();
    } catch (err) {
      const errorMsg = (err as Error).message || '';
      setError(errorMsg || 'Credenciales incorrectas. Verifique usuario y contraseña.');
    } finally {
      setLoading(false);
    }
  };

  const setCredentials = (u: string, p: string) => {
    setUserInput(u);
    setPass(p);
    setError('');
  };

  return (
    <div className="min-h-screen bg-[#030A06] text-slate-100 flex items-center justify-center p-6 select-none font-sans">
      <div className="w-full max-w-md">
        {/* Cabecera con escudo militar verde */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-b from-green-950 to-emerald-600 p-1 shadow-2xl mb-4">
            <div className="w-full h-full rounded-full bg-[#040D07] flex items-center justify-center border border-emerald-500/40">
              <ShieldCheck className="w-10 h-10 text-emerald-400" />
            </div>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">Panel de Administración</h1>
          <p className="text-slate-400 text-sm mt-1">Ejército del Perú • CMS de Contenido</p>
          <span className="inline-block mt-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold tracking-wide">
            {SCREEN_LABELS[screenId] || screenId}
          </span>
        </div>

        {/* Tarjeta de Login */}
        <form
          onSubmit={handleLogin}
          className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-5 backdrop-blur-md"
        >
          {/* Campo Usuario */}
          <div>
            <label className="text-xs font-black uppercase tracking-widest text-slate-400 block mb-2">
              Usuario
            </label>
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-2xl px-4 focus-within:border-emerald-500/50 transition-colors">
              <Lock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <input
                type="text"
                value={user}
                onChange={(e) => setUserInput(e.target.value)}
                autoFocus
                className="flex-1 bg-transparent py-3 text-white text-sm outline-none placeholder-slate-600 font-medium"
                placeholder="admin o admin_principal"
              />
            </div>
          </div>

          {/* Campo Contraseña */}
          <div>
            <label className="text-xs font-black uppercase tracking-widest text-slate-400 block mb-2">
              Contraseña
            </label>
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-2xl px-4 focus-within:border-emerald-500/50 transition-colors">
              <Lock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <input
                type="password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                className="flex-1 bg-transparent py-3 text-white text-sm outline-none placeholder-slate-600 font-medium"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Mensaje de Error */}
          {error && (
            <div className="flex items-start gap-2.5 text-red-400 text-xs font-bold bg-red-950/40 border border-red-500/30 rounded-xl px-4 py-2.5">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400 mt-0.5" />
              <p className="leading-tight">{error}</p>
            </div>
          )}

          {/* Botón Ingresar */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-green-900 to-emerald-700 hover:from-green-800 hover:to-emerald-600 active:scale-[0.99] text-white font-black text-sm uppercase tracking-wider transition-all disabled:opacity-50 shadow-xl min-h-[52px] cursor-pointer"
          >
            <LogIn className="w-5 h-5" />
            {loading ? 'Verificando...' : '→ INGRESAR'}
          </button>

          {/* Accesos rápidos */}
          <div className="pt-2 border-t border-slate-800/80">
            <span className="text-[10px] uppercase font-bold text-slate-500 block mb-2 tracking-wider text-center">
              Credenciales preconfiguradas:
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCredentials('admin_principal', 'admin123')}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-emerald-500/40 text-[11px] text-slate-300 hover:text-emerald-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                title="Rol: Administrador Principal (Con módulo de auditoría)"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-semibold">Admin Principal</span>
              </button>

              <button
                type="button"
                onClick={() => setCredentials('admin', 'admin123')}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800 hover:border-slate-700 text-[11px] text-slate-300 hover:text-white flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                title="Rol: Administrador (Solo edición de contenido)"
              >
                <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                <span className="font-semibold">Admin Normal</span>
              </button>
            </div>
          </div>

          {/* Indicador de modo de operación */}
          <div className="flex items-center justify-center gap-2 pt-1">
            {offlineMode ? (
              <span className="inline-flex items-center gap-1.5 text-[10px] text-amber-400 font-semibold">
                <WifiOff className="w-3 h-3" />
                Modo Web / APK — Autenticación local (SHA-256)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500 font-semibold">
                <Wifi className="w-3 h-3" />
                Roles: Admin (Edición) • Admin Principal (Edición + Auditoría)
              </span>
            )}
          </div>
        </form>

        <p className="text-center text-[11px] text-slate-600 mt-6 tracking-wide">
          Acceso restringido. Solo personal autorizado.
        </p>
      </div>
    </div>
  );
};
