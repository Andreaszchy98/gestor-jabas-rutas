import React, { useState, useEffect } from 'react';
import { Unit, Driver, Route, Movement } from '../types';
import { Truck, Navigation, User, FileText, ArrowUpRight, ArrowDownLeft, Clock, Check, X } from 'lucide-react';
import { cn } from '../lib/utils';

interface MovementFormProps {
  units: Unit[];
  drivers: Driver[];
  routes: Route[];
  movements?: Movement[]; // Added movements prop
  onSubmit: (data: any) => void;
  onClose?: () => void;
  type: 'exit' | 'entry';
  selectedUnit?: Unit;
  activeMovement?: any;
}

export default function MovementForm({ units, drivers, routes, movements, onSubmit, onClose, type, selectedUnit, activeMovement: initialActiveMovement }: MovementFormProps) {
  const [formData, setFormData] = useState({
    unitId: selectedUnit?.id || initialActiveMovement?.unitId || '',
    driverId: initialActiveMovement?.driverId || '',
    routeId: initialActiveMovement?.routeId || '',
    jvOut: initialActiveMovement?.jvOut || 0,
    jnOut: initialActiveMovement?.jnOut || 0,
    jvIn: initialActiveMovement?.jvIn || initialActiveMovement?.jvOut || 0,
    jnIn: initialActiveMovement?.jnIn || initialActiveMovement?.jnOut || 0,
    folio: initialActiveMovement?.folio || '',
    notes: initialActiveMovement?.notes || '',
  });

  const [activeMovement, setActiveMovement] = useState<any>(initialActiveMovement);

  // Update active movement when unit selection changes
  useEffect(() => {
    if (type === 'entry' && formData.unitId) {
      const move = movements?.find(m => m.unitId === formData.unitId && (m.status === 'Active' || m.status === 'Pantano'));
      if (move) {
        setActiveMovement(move);
        setFormData(prev => ({
          ...prev,
          driverId: move.driverId,
          routeId: move.routeId,
          jvOut: move.jvOut,
          jnOut: move.jnOut,
          jvIn: move.jvOut, // Default to out values
          jnIn: move.jnOut,
          folio: move.folio
        }));
      }
    }
  }, [formData.unitId, type, movements]);

  const [startAsLoading, setStartAsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...formData, startAsLoading: isExit ? startAsLoading : false });
  };

  const isExit = type === 'exit';

  const inputClasses = "w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all placeholder:text-slate-400";
  const labelClasses = "text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5 flex items-center gap-1.5";

  return (
    <form onSubmit={handleSubmit} className="bg-white overflow-hidden flex flex-col max-h-[90vh]">
      <div className="flex items-center justify-between border-b border-slate-100 p-6 lg:p-8">
        <div className="flex items-center gap-3">
          <div className={cn(
            "p-1.5 lg:p-2 rounded-lg",
            isExit ? "bg-slate-100 text-slate-900" : "bg-emerald-50 text-emerald-600"
          )}>
            {isExit ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
          </div>
          <div>
            <h2 className="text-lg lg:text-xl font-bold text-slate-800 tracking-tight">
              {isExit ? (startAsLoading ? 'Iniciar Carga' : 'Nueva Salida') : 'Registro Reingreso'}
            </h2>
            <p className="text-[10px] lg:text-xs text-slate-400">
              {isExit ? (startAsLoading ? 'La unidad entrará en estado FIG (Cargando)' : 'Salida directa a ruta') : 'Complete los datos de la unidad'}
            </p>
          </div>
        </div>
        {onClose && (
          <button 
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all"
          >
            <X size={24} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-6 lg:p-8 pt-4 lg:pt-4 space-y-4 lg:space-y-6">
        {isExit && (
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-center justify-between group cursor-pointer hover:bg-blue-100 transition-colors" onClick={() => setStartAsLoading(!startAsLoading)}>
          <div className="flex items-center gap-3">
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-all", startAsLoading ? "bg-blue-600 text-white" : "bg-white text-blue-400 border border-blue-200")}>
              <Clock size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-blue-900 uppercase tracking-tight">¿Solo iniciar carga?</p>
              <p className="text-[9px] text-blue-700">Permite agregar jabas progresivamente antes de la salida</p>
            </div>
          </div>
          <div className={cn("w-12 h-6 rounded-full relative transition-colors p-1", startAsLoading ? "bg-blue-600" : "bg-slate-200")}>
            <div className={cn("w-4 h-4 rounded-full bg-white transition-transform duration-200", startAsLoading ? "translate-x-6" : "translate-x-0")} />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
        <div className="flex flex-col">
          <label className={labelClasses}>
            <Truck size={12} /> Unidad
          </label>
          <select
            className={inputClasses}
            value={formData.unitId}
            onChange={(e) => setFormData({ ...formData, unitId: e.target.value })}
            required
            disabled={!!selectedUnit}
          >
            <option value="">Seleccionar Unidad...</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                #{u.number} ({u.status})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col">
          <label className={labelClasses}>
            <User size={12} /> Chofer Responsable
          </label>
          <select
            className={inputClasses}
            value={formData.driverId}
            onChange={(e) => setFormData({ ...formData, driverId: e.target.value })}
            required
          >
            <option value="">Seleccionar Chofer...</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col">
          <label className={labelClasses}>
            <Navigation size={12} /> Ruta de Entrega
          </label>
          <select
            className={inputClasses}
            value={formData.routeId}
            onChange={(e) => setFormData({ ...formData, routeId: e.target.value })}
            required
          >
            <option value="">Seleccionar Ruta...</option>
            {routes.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col">
          <label className={labelClasses}>
            <FileText size={12} /> Folio del Vale
          </label>
          <input
            type="text"
            className={inputClasses}
            value={formData.folio}
            onChange={(e) => setFormData({ ...formData, folio: e.target.value })}
            placeholder="Ej. 8821"
            required
          />
        </div>

        {isExit ? (
          <>
            <div className="flex flex-col">
              <label className={cn(labelClasses, "text-emerald-600")}>
                Jabas Verdes (JV) Salida
              </label>
              <input
                type="number"
                className={inputClasses}
                value={formData.jvOut}
                onChange={(e) => setFormData({ ...formData, jvOut: Number(e.target.value) })}
                min="0"
                required
              />
            </div>
            <div className="flex flex-col">
              <label className={cn(labelClasses, "text-slate-900")}>
                Jabas Negras (JN) Salida
              </label>
              <input
                type="number"
                className={inputClasses}
                value={formData.jnOut}
                onChange={(e) => setFormData({ ...formData, jnOut: Number(e.target.value) })}
                min="0"
                required
              />
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-col">
              <label className={cn(labelClasses, "text-emerald-600")}>
                Jabas Verdes (JV) Recibidas
              </label>
              <div className="relative">
                <input
                  type="number"
                  className={inputClasses}
                  value={formData.jvIn}
                  onChange={(e) => setFormData({ ...formData, jvIn: Number(e.target.value) })}
                  min="0"
                  required
                />
              </div>
            </div>
            <div className="flex flex-col">
              <label className={cn(labelClasses, "text-slate-900")}>
                Jabas Negras (JN) Recibidas
              </label>
              <input
                type="number"
                className={inputClasses}
                value={formData.jnIn}
                onChange={(e) => setFormData({ ...formData, jnIn: Number(e.target.value) })}
                min="0"
                required
              />
            </div>
            <div className="md:col-span-2">
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-tight">¿Retorno sin novedad?</p>
                  <p className="text-[9px] text-emerald-600">Marque para igualar cantidades de salida</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (activeMovement) {
                      setFormData(prev => ({
                        ...prev,
                        jvIn: activeMovement.jvOut,
                        jnIn: activeMovement.jnOut
                      }));
                    }
                  }}
                  id="quick-check-btn"
                  className="p-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all shadow-sm flex items-center justify-center gap-1 min-w-[40px]"
                >
                  <Check size={16} />
                </button>
              </div>
            </div>
          </>
        )}

        <div className="flex flex-col md:col-span-2">
          <label className={labelClasses}>
             Observaciones / Notas
          </label>
          <textarea
            className={cn(inputClasses, "min-h-[80px] resize-none")}
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            placeholder="Introduce cualquier observación relevante..."
          />
        </div>
      </div>
      </div>
      
      <div className="p-6 lg:p-8 pt-0 lg:pt-0">
        <button
          type="submit"
          className={cn(
            "flex-1 p-3.5 rounded-xl font-bold uppercase tracking-wider text-xs transition-all shadow-sm",
            isExit ? "bg-slate-900 text-white hover:bg-slate-800" : "bg-emerald-600 text-white hover:bg-emerald-700"
          )}
        >
          {isExit ? 'Guardar Salida' : 'Completar Reingreso'}
        </button>
      </div>
    </form>
  );
}
