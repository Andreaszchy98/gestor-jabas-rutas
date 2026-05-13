import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import MovementForm from './components/MovementForm';
import UnitHistory from './components/UnitHistory';
import ReportGenerator from './components/ReportGenerator';
import DriverBalances from './components/DriverBalances';
import MonitoringTable from './components/MonitoringTable';
import { Unit, Movement, Driver, Route } from './types';
import { Plus, Check, AlertCircle, LogIn, Edit2, X, Trash2, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { 
  subscribeToUnits, 
  subscribeToMovements, 
  subscribeToDrivers, 
  subscribeToRoutes, 
  registerExit, 
  registerEntry,
  startLoading,
  addJabasToMovement,
  dispatchMovement,
  updateMovementRecord,
  updateUnit,
  checkIsAdmin,
  registerAsAdmin,
  createEntity,
  updateEntity,
  deleteEntity,
  seedInitialData,
  transferCargo
} from './services/dataService';
import CargoTransferForm from './components/CargoTransferForm';
import AddJabasModal from './components/AddJabasModal';
import EditMovementModal from './components/EditMovementModal';
import EditBalanceModal from './components/EditBalanceModal';
import { auth, signInWithGoogle } from './services/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

interface ManagementListProps {
  title: string;
  items: any[];
  onAdd: () => void;
  onEdit: (item: any) => void;
  onDelete: (id: string) => void;
  fields: string[];
  isAdmin: boolean;
  color?: string;
}

const ManagementList = ({ title, items, onAdd, onEdit, onDelete, fields, isAdmin, color = 'emerald' }: ManagementListProps) => (
  <div className="space-y-6">
    <div className="flex justify-between items-center px-4 sm:px-0">
      <h2 className="text-xl font-bold text-slate-800 uppercase tracking-tight italic">{title}</h2>
      {isAdmin && (
        <button 
          onClick={onAdd}
          className={`px-4 py-2 ${color === 'emerald' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-600 hover:bg-slate-700'} text-white text-[10px] font-bold uppercase rounded-lg shadow-sm transition-all`}
        >
          + Añadir Nuevo
        </button>
      )}
    </div>
    <div className="card overflow-hidden mx-[-1rem] sm:mx-0 rounded-none sm:rounded-xl shadow-md border-slate-100">
      <table className="w-full text-left">
        <thead className="bg-slate-50 border-b border-slate-100">
          <tr>
            {fields.map(f => <th key={f} className="col-header p-4 font-bold text-slate-500 uppercase tracking-[0.1em] text-[9px]">{f}</th>)}
            <th className="col-header text-right pr-6 font-bold text-slate-500 uppercase tracking-[0.1em] text-[9px]">Gestión</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {items.length === 0 ? (
            <tr><td colSpan={fields.length + 1} className="p-12 text-center text-slate-400 italic">No hay registros</td></tr>
          ) : (
            items.map(item => (
              <tr key={item.id} className="data-row hover:bg-slate-50/50">
                {fields.map(f => (
                  <td key={f} className="px-6 py-4 text-sm font-medium text-slate-700">
                    {String(item[f.toLowerCase()] || '---')}
                  </td>
                ))}
                <td className="px-6 py-4 text-right pr-6 space-x-2">
                  {isAdmin && (
                    <>
                      <button 
                        onClick={() => onEdit(item)}
                        className="text-emerald-600 hover:text-emerald-700 font-bold uppercase text-[9px] tracking-widest bg-emerald-50 px-2.5 py-1.5 rounded-lg transition-colors border border-emerald-100"
                      >
                        Editar
                      </button>
                      <button 
                        onClick={() => onDelete(item.id)}
                        className="text-rose-600 hover:text-rose-700 font-bold uppercase text-[9px] tracking-widest bg-rose-50 px-2.5 py-1.5 rounded-lg transition-colors border border-rose-100"
                      >
                        Eliminar
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  </div>
);

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [units, setUnits] = useState<Unit[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [editingUnitId, setEditingUnitId] = useState<string | null>(null);
  const [editNumber, setEditNumber] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isAddUnitModalOpen, setIsAddUnitModalOpen] = useState(false);
  const [isAddDriverModalOpen, setIsAddDriverModalOpen] = useState(false);
  const [isAddRouteModalOpen, setIsAddRouteModalOpen] = useState(false);
  const [isEditRouteModalOpen, setIsEditRouteModalOpen] = useState(false);
  const [isEditMovementModalOpen, setIsEditMovementModalOpen] = useState(false);
  const [isEditBalanceModalOpen, setIsEditBalanceModalOpen] = useState(false);
  const [movementToEdit, setMovementToEdit] = useState<Movement | null>(null);
  const [unitToEditBalance, setUnitToEditBalance] = useState<Unit | null>(null);
  const [routeToEdit, setRouteToEdit] = useState<Route | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAddJabasModalOpen, setIsAddJabasModalOpen] = useState(false);
  const [unitForJabas, setUnitForJabas] = useState<{unit: Unit, movement: Movement} | null>(null);
  const [entityToDelete, setEntityToDelete] = useState<{col: string, id: string, name?: string} | null>(null);
  const [newUnitNumber, setNewUnitNumber] = useState('');
  const [newDriverName, setNewDriverName] = useState('');
  const [newRouteName, setNewRouteName] = useState('');
  const [newRouteDescription, setNewRouteDescription] = useState('');
  const [formType, setFormType] = useState<'exit' | 'entry'>('exit');
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'alert'} | null>(null);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isDispatchConfirmOpen, setIsDispatchConfirmOpen] = useState(false);
  const [unitToDispatch, setUnitToDispatch] = useState<Unit | null>(null);
  const [transferSource, setTransferSource] = useState<any>(null);
  const [selectedHistoryDate, setSelectedHistoryDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const adminStatus = await checkIsAdmin(u.uid);
        if (adminStatus) {
          setIsAdmin(true);
        } else if (u.email === "jorgeandres980706@gmail.com") {
          // Auto-bootstrap this specific user as admin if they request it and are not one yet
          const result = await registerAsAdmin(u.uid, u.email);
          if (result?.success) {
            setIsAdmin(true);
            showNotification('Has sido promovido a Administrador', 'success');
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    // Seed data if empty (only for first time)
    seedInitialData();

    const unsubUnits = subscribeToUnits(setUnits);
    const unsubMovements = subscribeToMovements(setMovements);
    const unsubDrivers = subscribeToDrivers(setDrivers);
    const unsubRoutes = subscribeToRoutes(setRoutes);

    return () => {
      unsubUnits();
      unsubMovements();
      unsubDrivers();
      unsubRoutes();
    };
  }, [user]);

  const handleRegisterMovement = async (data: any) => {
    try {
      if (formType === 'exit') {
        if (data.startAsLoading) {
           const result = await startLoading(data);
           if (result?.success) {
             showNotification('Carga iniciada. Unidad en estado Cargando.', 'success');
           }
        } else {
          const result = await registerExit(data, units, movements);
          if (result?.success) {
            if (result.wasPantano) {
              showNotification('Aviso: Unidad previa marcada en PANTANO. Salida registrada.', 'alert');
            } else {
              showNotification('Salida registrada correctamente', 'success');
            }
          }
        }
      } else {
        const movement = movements.find(m => m.unitId === data.unitId && (m.status === 'Active' || m.status === 'Pantano' || m.status === 'Loading'));
        if (movement) {
          const result = await registerEntry(
            movement.id, 
            data.unitId, 
            { jvIn: data.jvIn, jnIn: data.jnIn, notes: data.notes }, 
            movement.jvOut, 
            movement.jnOut
          );
          if (result?.success) {
            if (result.jvPending > 0 || result.jnPending > 0) {
              showNotification(`Pendientes registrados - Verdes: ${result.jvPending}, Negras: ${result.jnPending}`, 'alert');
            } else {
              showNotification('Reingreso completado sin pendientes', 'success');
            }
          }
        }
      }
      setIsFormOpen(false);
    } catch (error) {
      showNotification('Error al procesar el registro', 'alert');
    }
  };

  const handleAddJabasToUnit = async (jv: number, jn: number) => {
    if (!unitForJabas) return;
    try {
      const result = await addJabasToMovement(unitForJabas.movement.id, unitForJabas.unit.id, jv, jn);
      if (result?.success) {
        showNotification(`Se agregaron ${jv} verdes y ${jn} negras`, 'success');
        setIsAddJabasModalOpen(false);
        setUnitForJabas(null);
      }
    } catch (error) {
      showNotification('Error al agregar jabas', 'alert');
    }
  };

  const handleDispatchUnit = (unit: Unit) => {
    if (!unit.currentMovementId) return;
    setUnitToDispatch(unit);
    setIsDispatchConfirmOpen(true);
  };

  const confirmDispatch = async () => {
    if (!unitToDispatch || !unitToDispatch.currentMovementId) return;
    
    try {
      const result = await dispatchMovement(unitToDispatch.currentMovementId, unitToDispatch.id);
      if (result?.success) {
        showNotification(`Unidad #${unitToDispatch.number} enviada a ruta`, 'success');
      }
    } catch (error) {
      showNotification('Error al despachar la unidad', 'alert');
    } finally {
      setIsDispatchConfirmOpen(false);
      setUnitToDispatch(null);
    }
  };

  const showNotification = (message: string, type: 'success' | 'alert') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleUpdateUnitNumber = async (unitId: string) => {
    if (!editNumber.trim()) return;
    try {
      const result = await updateUnit(unitId, { number: editNumber });
      if (result?.success) {
        showNotification('Identificador de unidad actualizado', 'success');
        setEditingUnitId(null);
      } else {
        throw new Error('Update failed');
      }
    } catch (error) {
      showNotification('Error al actualizar la unidad. Verifique permisos.', 'alert');
    }
  };

  const handleDeleteEntity = (col: string, id: string, name?: string) => {
    setEntityToDelete({ col, id, name });
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!entityToDelete) return;
    try {
      await deleteEntity(entityToDelete.col, entityToDelete.id);
      showNotification('Registro eliminado correctamente', 'success');
      setIsDeleteModalOpen(false);
      setEntityToDelete(null);
    } catch (error) {
      console.error(error);
      showNotification('Error al eliminar. Verifique sus permisos.', 'alert');
    }
  };

  const handleCreateNewUnit = async () => {
    if (!newUnitNumber.trim()) return;
    try {
      console.log('Creating entity units with number:', newUnitNumber);
      await createEntity('units', { 
        number: newUnitNumber, 
        status: 'Available', 
        jvPending: 0, 
        jnPending: 0, 
        updatedAt: new Date().toISOString() 
      });
      showNotification('Unidad creada exitosamente', 'success');
      setIsAddUnitModalOpen(false);
      setNewUnitNumber('');
    } catch (error) {
      console.error('Error creating unit:', error);
      showNotification('No se pudo crear la unidad.', 'alert');
    }
  };

  const handleCreateDriver = () => {
    setNewDriverName('');
    setIsAddDriverModalOpen(true);
  };

  const handleSaveDriver = async () => {
    if (!newDriverName.trim()) return;
    try {
      await createEntity('drivers', { name: newDriverName.trim(), isActive: true });
      showNotification('Chofer registrado exitosamente', 'success');
      setIsAddDriverModalOpen(false);
      setNewDriverName('');
    } catch (error) {
      showNotification('Error al registrar chofer', 'alert');
    }
  };

  const handleCreateRoute = () => {
    setNewRouteName('');
    setNewRouteDescription('');
    setIsAddRouteModalOpen(true);
  };

  const handleSaveRoute = async () => {
    if (!newRouteName.trim()) return;
    try {
      await createEntity('routes', { 
        name: newRouteName.trim(), 
        description: newRouteDescription.trim() || '', 
        createdAt: new Date().toISOString() 
      });
      showNotification('Ruta registrada exitosamente', 'success');
      setIsAddRouteModalOpen(false);
    } catch (error) {
      showNotification('Error al registrar ruta', 'alert');
    }
  };

  const handleEditRoute = (route: Route) => {
    setRouteToEdit(route);
    setNewRouteName(route.name);
    setNewRouteDescription(route.description || '');
    setIsEditRouteModalOpen(true);
  };

  const handleUpdateRoute = async () => {
    if (!routeToEdit || !newRouteName.trim()) return;
    try {
      await updateEntity('routes', routeToEdit.id, { 
        name: newRouteName.trim(), 
        description: newRouteDescription.trim() 
      });
      showNotification('Ruta actualizada con éxito', 'success');
      setIsEditRouteModalOpen(false);
      setRouteToEdit(null);
    } catch (error) {
      showNotification('Error al actualizar la ruta', 'alert');
    }
  };

  const handleEditMovement = (movement: Movement) => {
    setMovementToEdit(movement);
    setIsEditMovementModalOpen(true);
  };

  const handleUpdateMovement = async (updatedData: Partial<Movement>) => {
    if (!movementToEdit) return;
    try {
      await updateMovementRecord(movementToEdit.id, updatedData, movementToEdit);
      showNotification('Registro actualizado con éxito', 'success');
      setIsEditMovementModalOpen(false);
      setMovementToEdit(null);
    } catch (error) {
      showNotification('Error al actualizar el registro', 'alert');
    }
  };

  const handleUpdateUnitBalance = async (unitId: string, jv: number, jn: number) => {
    try {
      await updateUnit(unitId, { jvPending: jv, jnPending: jn });
      showNotification('Saldo de la unidad actualizado', 'success');
      setIsEditBalanceModalOpen(false);
      setUnitToEditBalance(null);
    } catch (error) {
      showNotification('Error al actualizar el saldo', 'alert');
    }
  };

  const handleUnitSelect = (unit: any) => {
    if (unit.mode === 'transfer') {
      setTransferSource({ unit, movement: unit.movement });
      setIsTransferModalOpen(true);
    } else {
      setSelectedUnit(unit);
    }
  };

  const handleCargoTransfer = async (data: { destUnitId: string, jv: number, jn: number, notes: string }) => {
    if (!transferSource) return;
    
    const result = await transferCargo(
      transferSource.movement, 
      data.destUnitId, 
      data
    );
    if (result?.success) {
      showNotification('Traspaso realizado con éxito', 'success');
      setIsTransferModalOpen(false);
      setTransferSource(null);
    } else {
      showNotification('Error al realizar el traspaso', 'alert');
    }
  };

  if (!authReady) {
    return <div className="min-h-screen bg-bg flex items-center justify-center font-mono">Cargando sistema...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-100/30 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-3xl" />

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-10 sm:p-14 max-w-md w-full rounded-[2.5rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.1)] text-center relative z-10 border border-slate-100"
        >
          <div className="w-20 h-20 bg-slate-900 rounded-3xl mx-auto mb-8 flex items-center justify-center text-white shadow-xl -rotate-6">
             <div className="w-12 h-12 border-4 border-emerald-500 rounded-lg flex items-center justify-center rotate-12">
               <span className="text-2xl font-black italic">J</span>
             </div>
          </div>
          
          <h1 className="text-3xl sm:text-4xl font-black italic uppercase mb-3 text-slate-900 tracking-tight leading-none">Gestor Jabas</h1>
          <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-12">Logistics Control System</p>
          
          <div className="space-y-6">
            <button 
              onClick={signInWithGoogle}
              className="group w-full bg-slate-900 text-white py-4 px-6 rounded-2xl font-bold uppercase text-[10px] tracking-widest flex items-center justify-center gap-4 hover:bg-slate-800 transition-all hover:shadow-2xl hover:shadow-slate-200 active:scale-95"
            >
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-4 h-4" alt="G" />
              </div>
              <span>Iniciar Sesión con Google</span>
            </button>
            <div className="pt-6 border-t border-slate-50">
              <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest leading-loose">
                Acceso exclusivo para personal <br/> administrativo y operativo
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  const renderContent = () => {
    if (selectedUnit) {
      return (
        <UnitHistory 
          unit={selectedUnit} 
          movements={movements} 
          drivers={drivers} 
          routes={routes} 
          onBack={() => setSelectedUnit(null)} 
        />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <Dashboard 
              units={units} 
              movements={movements} 
              drivers={drivers} 
              routes={routes} 
              onSelectUnit={handleUnitSelect}
            />
            <div className="space-y-4">
              <div className="flex justify-between items-center px-1">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Actividad Reciente</h3>
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Ultimas 20 Operaciones</span>
              </div>
              <MonitoringTable 
                movements={movements.slice(0, 20)}
                units={units}
                drivers={drivers}
                routes={routes}
                onAddJabas={(unit, movement) => {
                  setUnitForJabas({ unit, movement });
                  setIsAddJabasModalOpen(true);
                }}
                onDispatch={handleDispatchUnit}
                onEdit={handleEditMovement}
              />
            </div>
          </div>
        );
      case 'units':
        return (
          <div className="space-y-6">
             <div className="flex justify-between items-center px-4 sm:px-0">
              <h2 className="text-xl font-bold text-slate-800 uppercase tracking-tight italic">Gestión de Flota</h2>
              {isAdmin && (
                <button 
                  onClick={() => setIsAddUnitModalOpen(true)}
                  className="px-4 py-2 bg-emerald-600 text-white text-[10px] font-bold uppercase rounded-lg shadow-sm"
                >
                  + Nueva Unidad
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {units.map(unit => (
                <div 
                  key={unit.id}
                  className="bg-white p-6 border border-slate-200 rounded-xl hover:shadow-lg transition-all relative group"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2">
                      {editingUnitId === unit.id ? (
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <input 
                            type="text"
                            value={editNumber}
                            onChange={(e) => setEditNumber(e.target.value)}
                            className="w-24 border border-emerald-500 rounded px-2 py-1 text-xl font-bold font-mono outline-none bg-emerald-50"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleUpdateUnitNumber(unit.id);
                              if (e.key === 'Escape') setEditingUnitId(null);
                            }}
                          />
                          <button 
                            onClick={() => handleUpdateUnitNumber(unit.id)}
                            className="p-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                          >
                            <Check size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <h3 
                            className="text-3xl font-black italic text-slate-800 cursor-pointer"
                            onClick={() => handleUnitSelect(unit)}
                          >
                            #{unit.number}
                          </h3>
                          {isAdmin && (
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingUnitId(unit.id);
                                setEditNumber(unit.number);
                              }}
                              className="p-1.5 text-slate-400 hover:text-emerald-600 transition-all lg:opacity-0 lg:group-hover:opacity-100"
                            >
                              <Edit2 size={14} />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      unit.status === 'Available' ? 'bg-emerald-100 text-emerald-700' :
                      unit.status === 'Loading' ? 'bg-blue-100 text-blue-700' :
                      unit.status === 'In Route' ? 'bg-slate-100 text-slate-500 border border-slate-200' :
                      unit.status === 'In Pantano' ? 'bg-amber-100 text-amber-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {unit.status === 'Loading' ? 'Cargando' : unit.status}
                    </span>
                  </div>
                  <div 
                    className="space-y-3 border-t border-slate-100 pt-4 cursor-pointer"
                    onClick={() => handleUnitSelect(unit)}
                  >
                    <div className="flex justify-between text-sm">
                      <span className="font-bold text-slate-400 uppercase text-[10px] tracking-widest">Jabas Verdes Pendientes</span>
                      <span className={`font-mono font-bold ${unit.jvPending > 0 ? 'text-rose-500' : 'text-slate-600'}`}>{unit.jvPending}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-bold text-slate-400 uppercase text-[10px] tracking-widest">Jabas Negras Pendientes</span>
                      <span className={`font-mono font-bold ${unit.jnPending > 0 ? 'text-rose-500' : 'text-slate-600'}`}>{unit.jnPending}</span>
                    </div>
                  </div>

                  {unit.status === 'Loading' && (
                    <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2">
                       <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          const movement = movements.find(m => m.id === unit.currentMovementId);
                          if (movement) {
                            setUnitForJabas({ unit, movement });
                            setIsAddJabasModalOpen(true);
                          }
                        }}
                        className="py-2.5 bg-blue-50 text-blue-600 rounded-xl text-[10px] font-bold uppercase tracking-wider hover:bg-blue-100 border border-blue-100 transition-all"
                      >
                        + Jabas
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDispatchUnit(unit);
                        }}
                        className="py-2.5 bg-blue-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider hover:bg-blue-700 shadow-md transition-all"
                      >
                        Despachar
                      </button>
                    </div>
                  )}

                  {isAdmin && (
                    <div className="mt-4 pt-4 border-t border-slate-50 flex gap-2">
                      <button 
                         onClick={() => {
                          setEditingUnitId(unit.id);
                          setEditNumber(unit.number);
                        }}
                        className="flex-1 text-center text-[10px] font-bold uppercase tracking-widest py-2.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-all border border-transparent hover:border-emerald-100"
                      >
                        Modificar
                      </button>
                      <button 
                         onClick={() => {
                          setUnitToEditBalance(unit);
                          setIsEditBalanceModalOpen(true);
                        }}
                        className="flex-1 text-center text-[10px] font-bold uppercase tracking-widest py-2.5 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all border border-emerald-100"
                      >
                        Saldo
                      </button>
                      <button 
                         onClick={() => handleDeleteEntity('units', unit.id, `#${unit.number}`)}
                        className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-100"
                        title="Eliminar Unidad"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      case 'drivers':
        return <ManagementList 
          title="Directorio de Choferes" 
          items={drivers} 
          fields={['Name']} 
          isAdmin={isAdmin}
          onAdd={handleCreateDriver} 
          onDelete={(id) => {
            const driver = drivers.find(d => d.id === id);
            handleDeleteEntity('drivers', id, driver?.name);
          }}
          onEdit={(driver) => {
            const name = prompt('Modificar nombre:', driver.name);
            if (name && name !== driver.name) {
              updateEntity('drivers', driver.id, { name })
                .then(() => showNotification('Chofer actualizado', 'success'))
                .catch(() => showNotification('Error al actualizar', 'alert'));
            }
          }}
        />;
      case 'routes':
        return <ManagementList 
          title="Catálogo de Rutas" 
          items={routes} 
          fields={['Name', 'Description']} 
          isAdmin={isAdmin}
          onAdd={handleCreateRoute} 
          onDelete={(id) => {
            const route = routes.find(r => r.id === id);
            handleDeleteEntity('routes', id, route?.name);
          }}
          onEdit={handleEditRoute}
        />;
      case 'balances':
        return <DriverBalances movements={movements} drivers={drivers} />;
      case 'history':
        const filteredMovements = movements.filter(m => 
          new Date(m.exitTime).toISOString().split('T')[0] === selectedHistoryDate
        ).sort((a, b) => new Date(b.exitTime).getTime() - new Date(a.exitTime).getTime());

        const dayTotals = filteredMovements.reduce((acc, current) => ({
          jvOut: acc.jvOut + current.jvOut,
          jnOut: acc.jnOut + current.jnOut,
          jvIn: acc.jvIn + (current.jvIn || 0),
          jnIn: acc.jnIn + (current.jnIn || 0),
        }), { jvOut: 0, jnOut: 0, jvIn: 0, jnIn: 0 });

        return (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-800 uppercase tracking-tight italic">Monitoreo por Fecha</h2>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Seguimiento detallado de operaciones diarias</p>
              </div>
              <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-slate-200">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest pl-2">Filtrar Fecha:</span>
                <input 
                  type="date"
                  value={selectedHistoryDate}
                  onChange={(e) => setSelectedHistoryDate(e.target.value)}
                  className="bg-slate-50 border-none rounded-xl px-4 py-2 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Jabas Verdes (Salida)', value: dayTotals.jvOut, color: 'text-slate-800' },
                { label: 'Jabas Negras (Salida)', value: dayTotals.jnOut, color: 'text-slate-800' },
                { label: 'Jabas Verdes (Retorno)', value: dayTotals.jvIn, color: 'text-emerald-600' },
                { label: 'Jabas Negras (Retorno)', value: dayTotals.jnIn, color: 'text-emerald-600' },
              ].map((stat, idx) => (
                <div key={idx} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                  <p className={cn("text-xl font-black italic", stat.color)}>{stat.value}</p>
                </div>
              ))}
            </div>

            <MonitoringTable 
              movements={filteredMovements}
              units={units}
              drivers={drivers}
              routes={routes}
              onAddJabas={(unit, movement) => {
                setUnitForJabas({ unit, movement });
                setIsAddJabasModalOpen(true);
              }}
              onDispatch={handleDispatchUnit}
              onEdit={handleEditMovement}
            />
          </div>
        );
      case 'settings':
        return (
          <div className="max-w-4xl space-y-12">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 uppercase tracking-tight italic mb-2">Configuración del Sistema</h2>
              <p className="text-slate-500 text-sm">Administración avanzada y mantenimiento de registros.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600">
                  <Settings size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight mb-2">Información del Sistema</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    Versión 2.1.0 - Producción <br />
                    Estado: Conectado a base de datos <br />
                    Usuario: {user?.email}
                  </p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                    <span>Unidades Registradas</span>
                    <span className="text-slate-700">{units.length}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span>Movimientos Totales</span>
                    <span className="text-slate-700">{movements.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar 
        activeTab={activeTab} 
        isAdmin={isAdmin}
        onTabChange={(tab) => { setActiveTab(tab); setSelectedUnit(null); }} 
      />
      
      <main className="flex-1 overflow-x-hidden flex flex-col min-w-0">
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-6 lg:px-10 py-6 lg:py-8 bg-white border-b border-slate-200 gap-4">
          <div className="pl-12 lg:pl-0">
            <div className="flex items-center gap-3">
              <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-slate-800 uppercase italic">
                {selectedUnit ? `Unidad #${selectedUnit.number}` : activeTab === 'dashboard' ? 'Monitor de Flota' : activeTab}
              </h1>
              {isAdmin && (
                <span className="bg-emerald-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-tighter shadow-sm flex items-center gap-1.5">
                  <span className="w-1 h-1 bg-white rounded-full animate-pulse"></span>
                  Admin
                </span>
              )}
              {user?.email === "jorgeandres980706@gmail.com" && !isAdmin && (
                <button 
                  onClick={async () => {
                    const result = await registerAsAdmin(user.uid, user.email || '');
                    if (result?.success) {
                      setIsAdmin(true);
                      showNotification('Privilegios de Administrador Activados', 'success');
                    }
                  }}
                  className="bg-slate-900 text-white text-[8px] font-bold px-2 py-0.5 rounded-full uppercase hover:bg-slate-800 transition-colors"
                >
                  Activar Admin
                </button>
              )}
            </div>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mt-1">Gestión de Almacén</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:gap-4 w-full sm:w-auto">
            {activeTab === 'dashboard' && (
              <ReportGenerator 
                movements={movements} 
                units={units} 
                drivers={drivers} 
                routes={routes} 
              />
            )}
            {activeTab === 'dashboard' && <div className="hidden sm:block h-8 w-[1px] bg-slate-200 mx-2"></div>}
            <div className="flex gap-2 w-full sm:w-auto">
              {activeTab === 'units' && isAdmin && (
                <button 
                   onClick={() => setIsAddUnitModalOpen(true)}
                  className="flex-1 sm:flex-none px-4 lg:px-5 py-2 lg:py-2.5 rounded-lg bg-emerald-600 text-white text-[10px] lg:text-xs font-bold uppercase tracking-wide hover:bg-emerald-700 transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  <Plus size={14} /> <span className="hidden xs:inline">Nueva Unidad</span>
                </button>
              )}
              {activeTab === 'dashboard' && (
                <>
                  <button 
                    onClick={() => { setFormType('exit'); setIsFormOpen(true); }}
                    className="flex-1 sm:flex-none px-4 lg:px-5 py-2 lg:py-2.5 rounded-lg bg-slate-900 text-white text-[10px] lg:text-xs font-bold uppercase tracking-wide hover:bg-slate-800 transition-all shadow-sm flex items-center justify-center gap-2"
                  >
                    <Plus size={14} /> <span className="hidden xs:inline">Salida</span>
                  </button>
                  <button 
                    onClick={() => { setFormType('entry'); setIsFormOpen(true); }}
                    className="flex-1 sm:flex-none px-4 lg:px-5 py-2 lg:py-2.5 rounded-lg bg-white border border-slate-200 text-slate-600 text-[10px] lg:text-xs font-bold uppercase tracking-wide hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center gap-2"
                  >
                    <Check size={14} /> <span className="hidden xs:inline">Reingreso</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 lg:p-10">
          <AnimatePresence>
            {notification && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={cn(
                  "mb-8 p-4 rounded-xl border flex items-center justify-between shadow-sm",
                  notification.type === 'alert' ? "bg-rose-50 border-rose-100 text-rose-700" : "bg-emerald-50 border-emerald-100 text-emerald-700"
                )}
              >
                <div className="flex items-center gap-3">
                  {notification.type === 'alert' ? <AlertCircle size={18} /> : <Check size={18} />}
                  <span className="font-bold uppercase text-[10px] tracking-wider">{notification.message}</span>
                </div>
                <button onClick={() => setNotification(null)} className="opacity-40 hover:opacity-100 italic text-[10px]">Cerrar</button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab + (selectedUnit?.id || '')}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {isTransferModalOpen && transferSource && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[60] overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="w-full max-w-lg"
                >
                  <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100">
                    <CargoTransferForm 
                      sourceMovement={transferSource.movement}
                      units={units}
                      onClose={() => {
                          setIsTransferModalOpen(false);
                          setTransferSource(null);
                      }}
                      onSubmit={handleCargoTransfer}
                    />
                  </div>
                </motion.div>
              </div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isDispatchConfirmOpen && unitToDispatch && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[70] overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="w-full max-w-sm"
                >
                <div className="bg-white rounded-3xl p-8 shadow-2xl border border-slate-100 overflow-hidden relative">
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-blue-600"></div>
                  <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 text-blue-600">
                    <LogIn className="rotate-180" size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 uppercase italic mb-2 tracking-tight">Confirmar Despacho</h3>
                  <p className="text-sm text-slate-500 mb-8 font-medium leading-relaxed">
                    ¿Estás seguro de que deseas <span className="text-blue-600 font-bold">despachar</span> la unidad <span className="text-slate-900 font-bold">#{unitToDispatch.number}</span>? Esta acción marcará la unidad como "En Ruta".
                  </p>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => {
                        setIsDispatchConfirmOpen(false);
                        setUnitToDispatch(null);
                      }}
                      className="flex-1 px-4 py-3.5 rounded-2xl border border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-widest hover:bg-slate-50 transition-all"
                    >
                      Cancelar
                    </button>
                    <button 
                      onClick={confirmDispatch}
                      className="flex-1 px-4 py-3.5 rounded-2xl bg-blue-600 text-white font-bold uppercase text-[10px] tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-200/50"
                    >
                      Confirmar
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isDeleteModalOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[70] overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="w-full max-w-sm"
                >
                <div className="bg-white rounded-3xl p-8 shadow-2xl border border-slate-100 overflow-hidden relative">
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-rose-500"></div>
                  <div className="w-16 h-16 bg-rose-50 rounded-2xl flex items-center justify-center mb-6 text-rose-500">
                    <Trash2 size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 uppercase italic mb-2 tracking-tight">Confirmar Eliminación</h3>
                  <p className="text-sm text-slate-500 mb-8 font-medium">
                    ¿Estás seguro de que deseas eliminar <span className="text-slate-900 font-bold">{entityToDelete?.name || 'este registro'}</span>? Esta acción no se puede deshacer.
                  </p>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setIsDeleteModalOpen(false)}
                      className="flex-1 px-4 py-3.5 rounded-2xl border border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-widest hover:bg-slate-50 transition-all"
                    >
                      Cancelar
                    </button>
                    <button 
                      onClick={confirmDelete}
                      className="flex-1 px-4 py-3.5 rounded-2xl bg-rose-600 text-white font-bold uppercase text-[10px] tracking-widest hover:bg-rose-700 transition-all shadow-lg shadow-rose-200/50"
                    >
                      Sí, Eliminar
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
          )}
        </AnimatePresence>

        {/* Modal Form */}
        <AnimatePresence>
          {isEditRouteModalOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[60] overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="w-full max-w-sm"
                >
                <div className="bg-white rounded-2xl p-8 shadow-2xl border border-slate-100">
                  <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mb-6 text-emerald-600">
                    <Edit2 size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 uppercase italic mb-6">Editar Ruta</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Nombre de Ruta</label>
                      <input 
                        type="text"
                        placeholder="Ej. Madrid - Barcelona"
                        value={newRouteName}
                        onChange={(e) => setNewRouteName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                        autoFocus
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Descripción</label>
                      <input 
                        type="text"
                        placeholder="Ej. Ruta nacional principal"
                        value={newRouteDescription}
                        onChange={(e) => setNewRouteDescription(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <button 
                        onClick={() => {
                          setIsEditRouteModalOpen(false);
                          setRouteToEdit(null);
                        }}
                        className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-widest hover:bg-slate-50 transition-all"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={handleUpdateRoute}
                        disabled={!newRouteName.trim()}
                        className="flex-1 px-4 py-3 rounded-xl bg-slate-900 text-white font-bold uppercase text-[10px] tracking-widest hover:bg-slate-800 transition-all shadow-lg disabled:opacity-50"
                      >
                        Guardar
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
          )}
        </AnimatePresence>
        
        <AnimatePresence>
          {isEditBalanceModalOpen && unitToEditBalance && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[60] overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="w-full max-w-sm"
                >
                <EditBalanceModal 
                  unit={unitToEditBalance}
                  onClose={() => {
                    setIsEditBalanceModalOpen(false);
                    setUnitToEditBalance(null);
                  }}
                  onSubmit={(jv, jn) => handleUpdateUnitBalance(unitToEditBalance.id, jv, jn)}
                />
              </motion.div>
            </div>
          </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isEditMovementModalOpen && movementToEdit && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[60] overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="w-full max-w-lg"
                >
                <EditMovementModal 
                  movement={movementToEdit}
                  unitNumber={units.find(u => u.id === movementToEdit.unitId)?.number || '---'}
                  drivers={drivers}
                  routes={routes}
                  onClose={() => {
                    setIsEditMovementModalOpen(false);
                    setMovementToEdit(null);
                  }}
                  onSubmit={handleUpdateMovement}
                />
              </motion.div>
            </div>
          </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isAddJabasModalOpen && unitForJabas && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[60] overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="w-full max-w-sm"
                >
                <AddJabasModal 
                  unit={unitForJabas.unit}
                  movement={unitForJabas.movement}
                  onClose={() => {
                    setIsAddJabasModalOpen(false);
                    setUnitForJabas(null);
                  }}
                  onSubmit={handleAddJabasToUnit}
                />
              </motion.div>
            </div>
          </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isAddRouteModalOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[60] overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="w-full max-w-sm"
                >
                <div className="bg-white rounded-2xl p-8 shadow-2xl border border-slate-100">
                  <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center mb-6 text-emerald-600">
                    <Plus size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 uppercase italic mb-6">Registrar Nueva Ruta</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Nombre de Ruta</label>
                      <input 
                        type="text"
                        placeholder="Ej. Madrid - Barcelona"
                        value={newRouteName}
                        onChange={(e) => setNewRouteName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                        autoFocus
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Descripción (Opcional)</label>
                      <input 
                        type="text"
                        placeholder="Ej. Ruta nacional principal"
                        value={newRouteDescription}
                        onChange={(e) => setNewRouteDescription(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-medium focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                      />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <button 
                        onClick={() => setIsAddRouteModalOpen(false)}
                        className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-widest hover:bg-slate-50 transition-all"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={handleSaveRoute}
                        disabled={!newRouteName.trim()}
                        className="flex-1 px-4 py-3 rounded-xl bg-slate-900 text-white font-bold uppercase text-[10px] tracking-widest hover:bg-slate-800 transition-all shadow-lg disabled:opacity-50"
                      >
                        Guardar
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isAddDriverModalOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[60] overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="w-full max-w-sm"
                >
                <div className="bg-white rounded-2xl p-8 shadow-2xl border border-slate-100">
                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-6 text-blue-600">
                    <Plus size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 uppercase italic mb-6">Registrar Nuevo Chofer</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Nombre Completo</label>
                      <input 
                        type="text"
                        placeholder="Ej. Juan Pérez"
                        value={newDriverName}
                        onChange={(e) => setNewDriverName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-700 font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                        autoFocus
                        onKeyDown={(e) => { if (e.key === 'Enter') handleSaveDriver(); }}
                      />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <button 
                        onClick={() => setIsAddDriverModalOpen(false)}
                        className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-widest hover:bg-slate-50 transition-all"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={handleSaveDriver}
                        disabled={!newDriverName.trim()}
                        className="flex-1 px-4 py-3 rounded-xl bg-slate-900 text-white font-bold uppercase text-[10px] tracking-widest hover:bg-slate-800 transition-all shadow-lg disabled:opacity-50"
                      >
                        Guardar
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isAddUnitModalOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[60] overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="w-full max-w-sm"
                >
                <div className="bg-white rounded-2xl p-8 shadow-2xl border border-slate-100">
                  <h3 className="text-xl font-bold text-slate-800 uppercase italic mb-6">Registrar Nueva Unidad</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Número de Unidad</label>
                      <input 
                        type="text"
                        placeholder="Ej. 101"
                        value={newUnitNumber}
                        onChange={(e) => setNewUnitNumber(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-mono text-lg font-bold focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                        autoFocus
                      />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <button 
                        onClick={() => setIsAddUnitModalOpen(false)}
                        className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-widest hover:bg-slate-50 transition-all"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={handleCreateNewUnit}
                        disabled={!newUnitNumber.trim()}
                        className="flex-1 px-4 py-3 rounded-xl bg-emerald-600 text-white font-bold uppercase text-[10px] tracking-widest hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-200/50 disabled:opacity-50 disabled:shadow-none"
                      >
                        Guardar
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isFormOpen && (
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-[60] overflow-y-auto">
              <div className="flex min-h-full items-center justify-center p-4">
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="w-full max-w-2xl relative"
                >
                <div className="card shadow-2xl">
                  <MovementForm 
                    units={units.filter(u => formType === 'exit' ? u.status === 'Available' : u.status !== 'Available')}
                    drivers={drivers}
                    routes={routes}
                    movements={movements}
                    type={formType}
                    onClose={() => setIsFormOpen(false)}
                    onSubmit={handleRegisterMovement}
                  />
                </div>
              </motion.div>
            </div>
          </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
