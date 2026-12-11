import React, { useEffect, useState, useCallback } from 'react';
import {
  api,
  getUser,
  isOfflineSession,
  type AuditRecord,
  type AuditSummary,
} from './api';
import {
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Search,
  Filter,
  Download,
  Clock,
  Monitor,
  Activity,
  CheckCircle2,
  AlertTriangle,
  History,
  Lock,
  WifiOff,
  Wifi,
  FileSpreadsheet,
  Printer,
} from 'lucide-react';

export const AuditReportView: React.FC = () => {
  const currentUser = getUser();
  const isPrincipal = currentUser?.rol === 'administrador principal';
  const isOffline = isOfflineSession();

  const [records, setRecords] = useState<AuditRecord[]>([]);
  const [summary, setSummary] = useState<AuditSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filtros
  const [userFilter, setUserFilter] = useState('');
  const [screenFilter, setScreenFilter] = useState('todas');
  const [statusFilter, setStatusFilter] = useState('todos');

  const fetchAuditData = useCallback(async () => {
    if (!isPrincipal) return;

    setLoading(true);
    setError(null);
    try {
      const res = await api.getAuditReport({
        usuario: userFilter.trim() || undefined,
        pantalla: screenFilter !== 'todas' ? screenFilter : undefined,
        estado: statusFilter !== 'todos' ? statusFilter : undefined,
      });
      setRecords(res.registros || []);
      setSummary(res.resumen || null);
    } catch (err) {
      setError((err as Error).message || 'Error al obtener el reporte de auditoría');
    } finally {
      setLoading(false);
    }
  }, [isPrincipal, userFilter, screenFilter, statusFilter]);

  useEffect(() => {
    fetchAuditData();
    const timer = setInterval(fetchAuditData, 15000);
    return () => clearInterval(timer);
  }, [fetchAuditData]);

  // Pantalla de acceso restringido (admin normal)
  if (!isPrincipal) {
    return (
      <div className="h-full flex items-center justify-center p-8 select-none">
        <div className="max-w-md w-full bg-slate-900/90 border border-red-500/30 rounded-3xl p-8 text-center shadow-2xl backdrop-blur-xl">
          <div className="w-16 h-16 mx-auto rounded-full bg-red-950/60 border border-red-500/40 flex items-center justify-center mb-4">
            <Lock className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-xl font-black text-white mb-2">Acceso Restringido</h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            El <strong>Módulo de Auditoría y Trazabilidad</strong> es accesible únicamente para el{' '}
            <span className="text-emerald-400 font-bold">Administrador Principal</span>.
          </p>
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 text-xs text-slate-400 text-left">
            <p className="font-semibold text-slate-300 mb-1">Su usuario actual:</p>
            <p>• Usuario: <span className="text-white font-mono">{currentUser?.user || 'admin'}</span></p>
            <p>• Rol: <span className="text-amber-400 capitalize">{currentUser?.rol || 'administrador'}</span></p>
          </div>
        </div>
      </div>
    );
  }

  const escapeHtml = (val: unknown) =>
    String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const getScreenName = (sc: string) => {
    const map: Record<string, string> = {
      armas: 'Pantalla 2 • Armas y Servicios',
      timeline: 'Pantalla 1 • Línea del Tiempo',
      terrorismo: 'Pantalla 3 • Terrorismo',
      divisiones: 'Pantalla 4 • Divisiones',
    };
    return map[sc] || sc;
  };

  // Generar tabla HTML limpia (para Excel .xls e Impresión/PDF)
  const buildHtmlTableDocument = () => {
    const fechaGen = new Date().toLocaleString('es-PE', { timeZone: 'America/Lima' });
    const rowsHtml = records
      .map((r, idx) => {
        const bg = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
        const estadoColor =
          r.estado === 'Activa'
            ? '#047857'
            : r.estado === 'Cerrada'
            ? '#1d4ed8'
            : '#b45309';
        return `
          <tr style="background:${bg};">
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;font-family:monospace;">#${escapeHtml(r.id)}</td>
            <td style="padding:8px;border:1px solid #cbd5e1;font-weight:bold;">${escapeHtml(r.usuario)}</td>
            <td style="padding:8px;border:1px solid #cbd5e1;">${escapeHtml(r.nombre_usuario)}</td>
            <td style="padding:8px;border:1px solid #cbd5e1;">${escapeHtml(r.rol)}</td>
            <td style="padding:8px;border:1px solid #cbd5e1;">${escapeHtml(getScreenName(r.pantalla))}</td>
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;">${escapeHtml(r.fecha_inicio)}</td>
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;font-weight:bold;">${escapeHtml(r.hora_inicio)}</td>
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;">${escapeHtml(r.fecha_fin || '--')}</td>
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;">${escapeHtml(r.hora_fin || '--:--:--')}</td>
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;font-weight:bold;">${escapeHtml(r.duracion || 'En curso')}</td>
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;font-weight:bold;color:${estadoColor};">${escapeHtml(r.estado)}</td>
            <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;">${escapeHtml(r.ip || '')}</td>
          </tr>`;
      })
      .join('');

    return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Reporte de Auditoría - Ejército del Perú</title>
</head>
<body style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;padding:20px;">
  <h2 style="margin:0 0 4px 0;color:#064e3b;">EJÉRCITO DEL PERÚ — REPORTE DE AUDITORÍA Y CONTROL DE ACCESOS</h2>
  <p style="margin:0 0 14px 0;font-size:12px;color:#475569;">Generado: ${escapeHtml(fechaGen)} | Registros mostrados: ${records.length}</p>
  ${
    summary
      ? `<table style="border-collapse:collapse;margin-bottom:16px;font-size:12px;">
          <tr>
            <th style="padding:6px 12px;border:1px solid #cbd5e1;background:#ecfdf5;color:#065f46;">Total Accesos</th>
            <th style="padding:6px 12px;border:1px solid #cbd5e1;background:#ecfdf5;color:#065f46;">Sesiones Activas</th>
            <th style="padding:6px 12px;border:1px solid #cbd5e1;background:#eff6ff;color:#1e40af;">Cierres Manuales</th>
            <th style="padding:6px 12px;border:1px solid #cbd5e1;background:#fffbeb;color:#92400e;">Expiradas (Inact.)</th>
            <th style="padding:6px 12px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;">Duración Promedio</th>
          </tr>
          <tr>
            <td style="padding:6px 12px;border:1px solid #cbd5e1;text-align:center;font-weight:bold;">${summary.totalAccesos}</td>
            <td style="padding:6px 12px;border:1px solid #cbd5e1;text-align:center;font-weight:bold;">${summary.sesionesActivas}</td>
            <td style="padding:6px 12px;border:1px solid #cbd5e1;text-align:center;font-weight:bold;">${summary.sesionesCerradas}</td>
            <td style="padding:6px 12px;border:1px solid #cbd5e1;text-align:center;font-weight:bold;">${summary.sesionesExpiradas}</td>
            <td style="padding:6px 12px;border:1px solid #cbd5e1;text-align:center;font-weight:bold;">${escapeHtml(summary.duracionPromedio)}</td>
          </tr>
        </table>`
      : ''
  }
  <table style="border-collapse:collapse;width:100%;font-size:12px;">
    <thead>
      <tr style="background:#064e3b;color:#ffffff;">
        <th style="padding:10px 8px;border:1px solid #064e3b;">ID</th>
        <th style="padding:10px 8px;border:1px solid #064e3b;">Usuario</th>
        <th style="padding:10px 8px;border:1px solid #064e3b;">Nombre</th>
        <th style="padding:10px 8px;border:1px solid #064e3b;">Rol</th>
        <th style="padding:10px 8px;border:1px solid #064e3b;">Pantalla</th>
        <th style="padding:10px 8px;border:1px solid #064e3b;">Fecha Inicio</th>
        <th style="padding:10px 8px;border:1px solid #064e3b;">Hora Inicio</th>
        <th style="padding:10px 8px;border:1px solid #064e3b;">Fecha Fin</th>
        <th style="padding:10px 8px;border:1px solid #064e3b;">Hora Fin</th>
        <th style="padding:10px 8px;border:1px solid #064e3b;">Duración</th>
        <th style="padding:10px 8px;border:1px solid #064e3b;">Estado</th>
        <th style="padding:10px 8px;border:1px solid #064e3b;">Origen / IP</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
</body>
</html>`;
  };

  // Exportar en Tabla Excel (.xls) para que se vea ordenado y con columnas
  const exportToExcelTable = () => {
    if (!records.length) return;
    const html = '\uFEFF' + buildHtmlTableDocument();
    const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auditoria_ejercito_tabla_${new Date().toISOString().slice(0, 10)}.xls`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Exportar CSV compatible con Excel en español (BOM UTF-8 + sep=;)
  const exportToCsv = () => {
    if (!records.length) return;
    const headers = [
      'ID', 'Usuario', 'Nombre', 'Rol', 'Pantalla',
      'Fecha_Inicio', 'Hora_Inicio', 'Fecha_Fin', 'Hora_Fin',
      'Duracion', 'Duracion_Segundos', 'Estado', 'IP',
    ];
    const rows = records.map((r) => [
      r.id, r.usuario, r.nombre_usuario, r.rol, getScreenName(r.pantalla),
      r.fecha_inicio, r.hora_inicio, r.fecha_fin || '', r.hora_fin || '',
      r.duracion, r.duracion_segundos, r.estado, r.ip || '',
    ]);
    const csvBody = [
      'sep=;',
      headers.join(';'),
      ...rows.map((row) =>
        row.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(';')
      ),
    ].join('\r\n');

    const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auditoria_ejercito_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Imprimir / Guardar como PDF en formato tabla
  const printTableReport = () => {
    if (!records.length) return;
    const win = window.open('', '_blank', 'width=1100,height=750');
    if (!win) return;
    win.document.write(buildHtmlTableDocument());
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
  };

  const getStatusBadge = (estado: string) => {
    if (estado === 'Activa') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-950/60 text-emerald-300 border border-emerald-500/40">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          Activa
        </span>
      );
    }
    if (estado === 'Cerrada') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-blue-950/60 text-blue-300 border border-blue-500/30">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Cerrada
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-950/60 text-amber-300 border border-amber-500/30">
        <AlertTriangle className="w-3.5 h-3.5" />
        {estado}
      </span>
    );
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-[#030A06] text-slate-100 p-5 gap-4">
      {/* Cabecera */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-4 backdrop-blur-md flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-950/60 border border-emerald-500/30">
            <History className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white">Módulo de Auditoría y Control de Accesos</h2>
            <div className="flex items-center gap-2 mt-0.5">
              {isOffline ? (
                <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 font-bold">
                  <WifiOff className="w-3 h-3" />
                  Modo Web / APK — Datos locales compartidos
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                  <Wifi className="w-3 h-3" />
                  Conectado al servidor CMS (SQLite)
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
          <button
            onClick={fetchAuditData}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500/40 text-xs font-bold text-slate-300 hover:text-white transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 text-emerald-400 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>

          <button
            onClick={exportToExcelTable}
            disabled={!records.length}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-green-900 to-emerald-700 border border-emerald-500/50 hover:brightness-110 text-xs font-black text-white transition-all cursor-pointer disabled:opacity-40 shadow-md"
            title="Descargar reporte ordenado en formato tabla para Excel (.xls)"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Exportar Tabla (Excel)
          </button>

          <button
            onClick={exportToCsv}
            disabled={!records.length}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500/40 text-xs font-bold text-slate-300 hover:text-white transition-all cursor-pointer disabled:opacity-40"
            title="Descargar CSV separado por punto y coma para Excel"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            CSV
          </button>

          <button
            onClick={printTableReport}
            disabled={!records.length}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-emerald-500/40 text-xs font-bold text-slate-300 hover:text-white transition-all cursor-pointer disabled:opacity-40"
            title="Imprimir o guardar tabla como PDF"
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            Imprimir / PDF
          </button>
        </div>
      </div>

      {/* KPIs */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 flex-shrink-0">
          {[
            {
              label: 'Total Accesos',
              value: summary.totalAccesos,
              icon: <Activity className="w-5 h-5 text-emerald-400" />,
              color: 'text-white',
              bg: 'bg-slate-950',
            },
            {
              label: 'Sesiones Activas',
              value: summary.sesionesActivas,
              icon: <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse block" />,
              color: 'text-emerald-300',
              bg: 'bg-emerald-950/50',
            },
            {
              label: 'Cierres Manuales',
              value: summary.sesionesCerradas,
              icon: <CheckCircle2 className="w-5 h-5 text-blue-400" />,
              color: 'text-blue-300',
              bg: 'bg-blue-950/40',
            },
            {
              label: 'Expiradas (Inact.)',
              value: summary.sesionesExpiradas,
              icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
              color: 'text-amber-300',
              bg: 'bg-amber-950/40',
            },
            {
              label: 'Duración Promedio',
              value: summary.duracionPromedio,
              icon: <Clock className="w-5 h-5 text-purple-400" />,
              color: 'text-white',
              bg: 'bg-slate-950',
              isText: true,
            },
          ].map((kpi, i) => (
            <div
              key={i}
              className={`bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center gap-3 ${i === 4 ? 'col-span-2 lg:col-span-1' : ''}`}
            >
              <div className={`p-2.5 rounded-xl border border-slate-800 ${kpi.bg}`}>
                {kpi.icon}
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{kpi.label}</p>
                <p className={`${kpi.isText ? 'text-xl' : 'text-2xl'} font-black ${kpi.color}`}>
                  {kpi.value}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filtros */}
      <div className="flex flex-wrap gap-3 bg-slate-900/70 border border-slate-800/80 rounded-2xl p-3 flex-shrink-0">
        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 flex-1 min-w-[160px]">
          <Search className="w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar por usuario..."
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
            className="w-full bg-transparent text-xs text-white outline-none placeholder-slate-600"
          />
        </div>

        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 min-w-[150px]">
          <Monitor className="w-4 h-4 text-emerald-400" />
          <select
            value={screenFilter}
            onChange={(e) => setScreenFilter(e.target.value)}
            className="bg-transparent text-xs text-slate-200 outline-none cursor-pointer w-full"
          >
            <option value="todas" className="bg-slate-950">Todas las Pantallas</option>
            <option value="armas" className="bg-slate-950">Pantalla 2 — Armas</option>
            <option value="timeline" className="bg-slate-950">Pantalla 1 — Timeline</option>
            <option value="terrorismo" className="bg-slate-950">Pantalla 3 — Terrorismo</option>
            <option value="divisiones" className="bg-slate-950">Pantalla 4 — Divisiones</option>
          </select>
        </div>

        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 min-w-[140px]">
          <Filter className="w-4 h-4 text-emerald-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-transparent text-xs text-slate-200 outline-none cursor-pointer w-full"
          >
            <option value="todos" className="bg-slate-950">Todos los Estados</option>
            <option value="Activa" className="bg-slate-950">Activa</option>
            <option value="Cerrada" className="bg-slate-950">Cerrada</option>
            <option value="Expirada (Inactividad)" className="bg-slate-950">Expirada — Inactividad</option>
          </select>
        </div>
      </div>

      {/* Tabla */}
      <div className="flex-1 min-h-0 bg-slate-900/60 border border-slate-800/80 rounded-2xl overflow-hidden flex flex-col shadow-xl">
        {error && (
          <div className="p-3 bg-red-950/40 border-b border-red-500/30 text-red-400 text-xs font-bold flex items-center gap-2 flex-shrink-0">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex-1 overflow-auto">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-slate-950 border-b border-slate-800 text-[11px] font-black uppercase tracking-wider text-slate-400 z-10">
              <tr>
                <th className="py-3 px-3"># ID</th>
                <th className="py-3 px-3">Usuario</th>
                <th className="py-3 px-3">Rol</th>
                <th className="py-3 px-3">Pantalla</th>
                <th className="py-3 px-3">Fecha</th>
                <th className="py-3 px-3">Hora Inicio</th>
                <th className="py-3 px-3">Hora Fin</th>
                <th className="py-3 px-3">Duración</th>
                <th className="py-3 px-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs text-slate-300">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-500">
                    {loading
                      ? 'Cargando registros...'
                      : 'No hay registros para los filtros seleccionados.'}
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-3 font-mono text-slate-500 font-bold">#{r.id}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-emerald-400 uppercase text-[11px] flex-shrink-0">
                          {r.usuario.slice(0, 2)}
                        </div>
                        <div>
                          <p className="font-bold text-white leading-tight">{r.usuario}</p>
                          <p className="text-[10px] text-slate-400">{r.nombre_usuario}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          r.rol === 'administrador principal'
                            ? 'bg-purple-950/60 text-purple-300 border border-purple-500/30'
                            : 'bg-slate-800 text-slate-300 border border-slate-700'
                        }`}
                      >
                        {r.rol === 'administrador principal' && (
                          <ShieldCheck className="w-3 h-3 text-purple-400" />
                        )}
                        {r.rol}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-200 font-semibold">{getScreenName(r.pantalla)}</td>
                    <td className="py-3 px-3 font-mono text-slate-300">{r.fecha_inicio}</td>
                    <td className="py-3 px-3 font-mono text-emerald-400 font-bold">{r.hora_inicio}</td>
                    <td className="py-3 px-3 font-mono text-slate-400">
                      {r.hora_fin || <span className="text-slate-600 italic">--:--:--</span>}
                    </td>
                    <td className="py-3 px-3 font-mono">
                      <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-200 font-bold">
                        {r.duracion || 'En curso'}
                      </span>
                    </td>
                    <td className="py-3 px-3">{getStatusBadge(r.estado)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pie de tabla */}
        <div className="bg-slate-950/90 border-t border-slate-800 px-4 py-2 flex items-center justify-between text-xs text-slate-400 flex-shrink-0">
          <span>{records.length} registro(s) mostrados</span>
          <span className="font-mono text-[10px] text-slate-500">
            {isOffline ? 'localStorage (Web / APK)' : 'SQLite — CMS Server'}
          </span>
        </div>
      </div>
    </div>
  );
};
