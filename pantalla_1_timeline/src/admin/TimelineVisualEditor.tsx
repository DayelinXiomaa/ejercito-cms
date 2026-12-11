import React, { useState, useMemo } from 'react';
import type { TimelineEvent } from '../context/TimelineContext';
import {
  Search,
  Plus,
  Trash2,
  Edit,
  Save,
  Image as ImageIcon,
  Calendar,
  Layers,
  MapPin,
  CheckCircle2,
  X,
  FileText,
  Languages,
} from 'lucide-react';

interface TimelineVisualEditorProps {
  value: unknown;
  onChange: (newValue: unknown) => void;
}

const CATEGORIES = [
  'TODOS',
  'HISTORIA MILITAR',
  'INDEPENDENCIA',
  'REPÚBLICA',
  'CONFLICTOS',
  'MODERNIZACIÓN',
  'ACTUALIDAD',
];

export const TimelineVisualEditor: React.FC<TimelineVisualEditorProps> = ({ value, onChange }) => {
  const events = useMemo<TimelineEvent[]>(() => {
    if (Array.isArray(value)) return value as TimelineEvent[];
    if (value && typeof value === 'object' && Array.isArray((value as { events?: unknown }).events)) {
      return (value as { events: TimelineEvent[] }).events;
    }
    return [];
  }, [value]);

  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('TODOS');
  const [editingEvent, setEditingEvent] = useState<TimelineEvent | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formTab, setFormTab] = useState<'principal' | 'multimedia' | 'idiomas'>('principal');
  const [savedMsg, setSavedMsg] = useState(false);

  const [formData, setFormData] = useState<Omit<TimelineEvent, 'id'>>({
    year: 2026,
    month: '',
    displayDate: '',
    title: '',
    subtitle: '',
    thumbnail: '/assets/timeline/poster_viaje_militar.jpg',
    image: '/assets/timeline/poster_viaje_militar.jpg',
    gallery: [],
    video: '',
    audio: '',
    description: '',
    location: 'Perú',
    category: 'ACTUALIDAD',
    hero: 'Ejército del Perú',
    actionText: 'Ver detalles',
    coordinates: { lat: -12.0464, lng: -77.0428 },
    language: {
      es: { title: '', subtitle: '', description: '', actionText: '' },
      en: { title: '', subtitle: '', description: '', actionText: '' },
      qu: { title: '', subtitle: '', description: '', actionText: '' },
    },
  });

  const filteredEvents = useMemo(() => {
    return events
      .filter((ev) => {
        const matchesCat =
          selectedCat === 'TODOS' ||
          (ev.category && ev.category.toUpperCase().includes(selectedCat.toUpperCase()));
        const q = search.toLowerCase().trim();
        const matchesQuery =
          !q ||
          ev.title.toLowerCase().includes(q) ||
          (ev.subtitle && ev.subtitle.toLowerCase().includes(q)) ||
          String(ev.year).includes(q) ||
          (ev.hero && ev.hero.toLowerCase().includes(q)) ||
          (ev.location && ev.location.toLowerCase().includes(q));
        return matchesCat && matchesQuery;
      })
      .sort((a, b) => a.year - b.year);
  }, [events, selectedCat, search]);

  const openEdit = (ev: TimelineEvent) => {
    setEditingEvent(ev);
    setIsCreating(false);
    setSavedMsg(false);
    setFormData({
      year: ev.year,
      month: ev.month || '',
      displayDate: ev.displayDate || '',
      title: ev.title || '',
      subtitle: ev.subtitle || '',
      thumbnail: ev.thumbnail || '',
      image: ev.image || '',
      gallery: Array.isArray(ev.gallery) ? ev.gallery : [],
      video: ev.video || '',
      audio: ev.audio || '',
      description: ev.description || '',
      location: ev.location || 'Perú',
      category: ev.category || 'ACTUALIDAD',
      hero: ev.hero || 'Ejército del Perú',
      actionText: ev.actionText || '',
      coordinates: ev.coordinates || { lat: -12.0464, lng: -77.0428 },
      language: {
        es: {
          title: ev.language?.es?.title || ev.title || '',
          subtitle: ev.language?.es?.subtitle || ev.subtitle || '',
          description: ev.language?.es?.description || ev.description || '',
          actionText: ev.language?.es?.actionText || ev.actionText || '',
        },
        en: {
          title: ev.language?.en?.title || '',
          subtitle: ev.language?.en?.subtitle || '',
          description: ev.language?.en?.description || '',
          actionText: ev.language?.en?.actionText || '',
        },
        qu: {
          title: ev.language?.qu?.title || '',
          subtitle: ev.language?.qu?.subtitle || '',
          description: ev.language?.qu?.description || '',
          actionText: ev.language?.qu?.actionText || '',
        },
      },
    });
  };

  const openCreate = () => {
    setEditingEvent(null);
    setIsCreating(true);
    setSavedMsg(false);
    setFormData({
      year: 2026,
      month: '',
      displayDate: '',
      title: '',
      subtitle: '',
      thumbnail: '/assets/timeline/poster_viaje_militar.jpg',
      image: '/assets/timeline/poster_viaje_militar.jpg',
      gallery: [],
      video: '',
      audio: '',
      description: '',
      location: 'Perú',
      category: 'ACTUALIDAD',
      hero: 'Ejército del Perú',
      actionText: 'Ver detalles',
      coordinates: { lat: -12.0464, lng: -77.0428 },
      language: {
        es: { title: '', subtitle: '', description: '', actionText: '' },
        en: { title: '', subtitle: '', description: '', actionText: '' },
        qu: { title: '', subtitle: '', description: '', actionText: '' },
      },
    });
  };

  const handleSaveModal = () => {
    let updatedList: TimelineEvent[];
    if (isCreating) {
      const nextId = events.length > 0 ? Math.max(...events.map((e) => e.id)) + 1 : 1;
      const created: TimelineEvent = {
        ...formData,
        id: nextId,
        language: {
          es: {
            title: formData.language.es.title || formData.title,
            subtitle: formData.language.es.subtitle || formData.subtitle,
            description: formData.language.es.description || formData.description,
            actionText: formData.language.es.actionText || formData.actionText,
          },
          en: formData.language.en,
          qu: formData.language.qu,
        },
      };
      updatedList = [...events, created].sort((a, b) => a.year - b.year);
    } else if (editingEvent) {
      const updated: TimelineEvent = {
        ...formData,
        id: editingEvent.id,
        language: {
          es: {
            title: formData.language.es.title || formData.title,
            subtitle: formData.language.es.subtitle || formData.subtitle,
            description: formData.language.es.description || formData.description,
            actionText: formData.language.es.actionText || formData.actionText,
          },
          en: formData.language.en,
          qu: formData.language.qu,
        },
      };
      updatedList = events.map((e) => (e.id === updated.id ? updated : e)).sort((a, b) => a.year - b.year);
    } else {
      return;
    }

    onChange(updatedList);
    setSavedMsg(true);
    setTimeout(() => {
      setSavedMsg(false);
      setEditingEvent(null);
      setIsCreating(false);
    }, 600);
  };

  const handleDelete = (id: number) => {
    if (confirm('¿Está seguro de eliminar este hito histórico?')) {
      const updatedList = events.filter((e) => e.id !== id);
      onChange(updatedList);
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative min-w-[260px] flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar hito por año, título, héroe..."
              className="w-full pl-10 pr-4 py-2 bg-slate-950/80 border border-slate-700/80 rounded-xl text-xs font-semibold text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-slate-400" />
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="bg-slate-950/80 border border-slate-700/80 rounded-xl px-3 py-2 text-xs font-bold text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-xs uppercase tracking-wider hover:opacity-90 shadow-lg shadow-emerald-950/40"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Hito</span>
        </button>
      </div>

      {/* Stats header */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          Mostrando <strong className="text-emerald-400 font-bold">{filteredEvents.length}</strong> de{' '}
          <strong className="text-slate-200">{events.length}</strong> hitos históricos
        </span>
      </div>

      {/* Grid of cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredEvents.map((ev) => (
          <div
            key={ev.id}
            className="group relative bg-slate-900/70 hover:bg-slate-800/80 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-4 transition-all duration-300 flex flex-col justify-between gap-4 shadow-lg"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-black">
                  {ev.displayDate || ev.year}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-950/60 px-2 py-0.5 rounded-md border border-slate-800">
                  {ev.category || 'General'}
                </span>
              </div>

              <div className="flex gap-3 items-start">
                <img
                  src={ev.thumbnail || ev.image || '/assets/timeline/poster_viaje_militar.jpg'}
                  alt={ev.title}
                  className="w-16 h-16 rounded-xl object-cover border border-slate-700/60 flex-shrink-0 bg-slate-950"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/assets/timeline/poster_viaje_militar.jpg';
                  }}
                />
                <div className="min-w-0 flex-1">
                  <h4 className="font-black text-sm text-white line-clamp-1 group-hover:text-emerald-300 transition-colors">
                    {ev.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-0.5">
                    {ev.subtitle || ev.description}
                  </p>
                  {ev.hero && (
                    <p className="text-[10px] font-bold text-amber-400/90 mt-1 flex items-center gap-1">
                      <span>★</span> {ev.hero}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
              <span className="flex items-center gap-1 truncate max-w-[150px]">
                <MapPin className="w-3 h-3 text-slate-500" />
                {ev.location || 'Perú'}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openEdit(ev)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white font-bold transition-all text-[10px] uppercase"
                >
                  <Edit className="w-3 h-3" />
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(ev.id)}
                  className="p-1 rounded-lg bg-slate-800/60 hover:bg-red-950 text-slate-400 hover:text-red-400 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Modal */}
      {(editingEvent || isCreating) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/70">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    {isCreating ? 'Nuevo Hito Histórico' : `Editar: ${editingEvent?.title}`}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Complete la información histórica, imágenes y traducciones del hito
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setEditingEvent(null);
                  setIsCreating(false);
                }}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-800/80 bg-slate-950/30">
              <button
                onClick={() => setFormTab('principal')}
                className={`flex items-center gap-2 px-4 py-2 rounded-t-xl text-xs font-black uppercase tracking-wider transition-all border-b-2 ${
                  formTab === 'principal'
                    ? 'border-emerald-500 text-emerald-400 bg-slate-800/50'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Información Principal
              </button>
              <button
                onClick={() => setFormTab('multimedia')}
                className={`flex items-center gap-2 px-4 py-2 rounded-t-xl text-xs font-black uppercase tracking-wider transition-all border-b-2 ${
                  formTab === 'multimedia'
                    ? 'border-emerald-500 text-emerald-400 bg-slate-800/50'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                Multimedia & Videos
              </button>
              <button
                onClick={() => setFormTab('idiomas')}
                className={`flex items-center gap-2 px-4 py-2 rounded-t-xl text-xs font-black uppercase tracking-wider transition-all border-b-2 ${
                  formTab === 'idiomas'
                    ? 'border-emerald-500 text-emerald-400 bg-slate-800/50'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Languages className="w-3.5 h-3.5" />
                Traducciones (ES / EN / QU)
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              {formTab === 'principal' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Año (Número para ordenar)</label>
                    <input
                      type="number"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Fecha Visible (Ej: 1821 – 1879 o 27 Nov)</label>
                    <input
                      type="text"
                      value={formData.displayDate || ''}
                      onChange={(e) => setFormData({ ...formData, displayDate: e.target.value })}
                      placeholder="Ej: 9 de Diciembre de 1824"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-bold text-slate-300">Título del Hito</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Ej: Batalla de Ayacucho"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-bold text-slate-300">Subtítulo o Resumen Corto</label>
                    <input
                      type="text"
                      value={formData.subtitle}
                      onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Categoría</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                    >
                      {CATEGORIES.filter((c) => c !== 'TODOS').map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Héroe / Personaje Destacado</label>
                    <input
                      type="text"
                      value={formData.hero || ''}
                      onChange={(e) => setFormData({ ...formData, hero: e.target.value })}
                      placeholder="Ej: Mariscal Antonio José de Sucre"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Ubicación</label>
                    <input
                      type="text"
                      value={formData.location || ''}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="Ej: Pampa de la Quinua, Ayacucho"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300">Texto del Botón Acción</label>
                    <input
                      type="text"
                      value={formData.actionText || ''}
                      onChange={(e) => setFormData({ ...formData, actionText: e.target.value })}
                      placeholder="Ej: Ver detalles"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-bold text-slate-300">Descripción Completa</label>
                    <textarea
                      rows={5}
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Escriba la reseña histórica detallada..."
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-medium text-slate-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              )}

              {formTab === 'multimedia' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Ruta de Imagen Principal</label>
                      <input
                        type="text"
                        value={formData.image}
                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                        placeholder="/assets/timeline/..."
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Miniatura (Thumbnail)</label>
                      <input
                        type="text"
                        value={formData.thumbnail}
                        onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                        placeholder="/assets/timeline/..."
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Ruta del Video (MP4)</label>
                      <input
                        type="text"
                        value={formData.video || ''}
                        onChange={(e) => setFormData({ ...formData, video: e.target.value })}
                        placeholder="/assets/timeline/viaje_militar.mp4"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-300">Ruta del Audio (MP3 / OGG)</label>
                      <input
                        type="text"
                        value={formData.audio || ''}
                        onChange={(e) => setFormData({ ...formData, audio: e.target.value })}
                        placeholder="/assets/audio/..."
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>
                  </div>

                  {/* Image Preview */}
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center gap-4">
                    <img
                      src={formData.image || formData.thumbnail}
                      alt="Preview"
                      className="w-24 h-24 rounded-xl object-cover border border-slate-700 bg-slate-900"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/assets/timeline/poster_viaje_militar.jpg';
                      }}
                    />
                    <div>
                      <p className="text-xs font-bold text-white">Vista Previa de Imagen</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Si la imagen está subida en el servidor o en public/assets, se previsualizará correctamente.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {formTab === 'idiomas' && (
                <div className="space-y-6">
                  {/* English */}
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                    <span className="text-xs font-black uppercase text-sky-400 tracking-wider">
                      Traducción al Inglés (English)
                    </span>
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={formData.language.en.title}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            language: {
                              ...formData.language,
                              en: { ...formData.language.en, title: e.target.value },
                            },
                          })
                        }
                        placeholder="Title (English)"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-sky-500"
                      />
                      <input
                        type="text"
                        value={formData.language.en.subtitle}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            language: {
                              ...formData.language,
                              en: { ...formData.language.en, subtitle: e.target.value },
                            },
                          })
                        }
                        placeholder="Subtitle (English)"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-sky-500"
                      />
                      <textarea
                        rows={3}
                        value={formData.language.en.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            language: {
                              ...formData.language,
                              en: { ...formData.language.en, description: e.target.value },
                            },
                          })
                        }
                        placeholder="Detailed historical description (English)..."
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-medium text-white focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  </div>

                  {/* Quechua */}
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                    <span className="text-xs font-black uppercase text-amber-400 tracking-wider">
                      Traducción al Quechua (Runasimi)
                    </span>
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={formData.language.qu.title}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            language: {
                              ...formData.language,
                              qu: { ...formData.language.qu, title: e.target.value },
                            },
                          })
                        }
                        placeholder="Suti (Quechua)"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                      />
                      <input
                        type="text"
                        value={formData.language.qu.subtitle}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            language: {
                              ...formData.language,
                              qu: { ...formData.language.qu, subtitle: e.target.value },
                            },
                          })
                        }
                        placeholder="Uchuy suti (Quechua)"
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-amber-500"
                      />
                      <textarea
                        rows={3}
                        value={formData.language.qu.description}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            language: {
                              ...formData.language,
                              qu: { ...formData.language.qu, description: e.target.value },
                            },
                          })
                        }
                        placeholder="Willakuy (Quechua)..."
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-medium text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/70 flex items-center justify-between">
              <div>
                {savedMsg && (
                  <span className="flex items-center gap-1.5 text-xs font-black text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    Hito guardado correctamente ✔
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setEditingEvent(null);
                    setIsCreating(false);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveModal}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-black text-xs uppercase tracking-wider hover:opacity-90 shadow-lg"
                >
                  <Save className="w-4 h-4" />
                  Guardar Cambios
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};