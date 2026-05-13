import React from 'react';
import { Movement, Driver } from '../types';
import { Wallet, ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { cn } from '../lib/utils';

interface DriverBalancesProps {
  movements: Movement[];
  drivers: Driver[];
}

export default function DriverBalances({ movements, drivers }: DriverBalancesProps) {
  const driverBalances = drivers.map(driver => {
    const driverMoves = movements.filter(m => m.driverId === driver.id && m.status === 'Completed');
    const totalJvOut = driverMoves.reduce((acc, m) => acc + m.jvOut, 0);
    const totalJnOut = driverMoves.reduce((acc, m) => acc + m.jnOut, 0);
    const totalJvIn = driverMoves.reduce((acc, m) => acc + (m.jvIn || 0), 0);
    const totalJnIn = driverMoves.reduce((acc, m) => acc + (m.jnIn || 0), 0);

    const balanceJv = totalJvIn - totalJvOut;
    const balanceJn = totalJnIn - totalJnOut;

    return {
      ...driver,
      balanceJv,
      balanceJn,
      totalTrips: driverMoves.length
    };
  }).sort((a, b) => (Math.abs(b.balanceJv) + Math.abs(b.balanceJn)) - (Math.abs(a.balanceJv) + Math.abs(a.balanceJn)));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between px-4 sm:px-0">
        <div>
          <h2 className="text-xl font-bold text-slate-800 uppercase tracking-tight italic">Balances por Chofer</h2>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest">Jabas pendientes o a favor</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {driverBalances.map(db => (
          <div key={db.id} className="bg-white p-6 border border-slate-200 rounded-2xl hover:shadow-lg transition-all">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-slate-50 flex items-center justify-center rounded-xl text-slate-400">
                <Wallet size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 tracking-tight">{db.name}</h3>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">{db.totalTrips} viajes completados</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className={cn(
                "p-4 rounded-xl border flex flex-col items-center gap-2",
                db.balanceJv === 0 ? "bg-slate-50 border-slate-100" :
                db.balanceJv > 0 ? "bg-emerald-50 border-emerald-100" : "bg-rose-50 border-rose-100"
              )}>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Jabas Verdes</span>
                <div className="flex items-center gap-1.5">
                  {db.balanceJv > 0 ? <ArrowUp size={14} className="text-emerald-600" /> : 
                   db.balanceJv < 0 ? <ArrowDown size={14} className="text-rose-600" /> : 
                   <Minus size={14} className="text-slate-300" />}
                  <span className={cn(
                    "text-2xl font-black italic",
                    db.balanceJv === 0 ? "text-slate-300" :
                    db.balanceJv > 0 ? "text-emerald-700" : "text-rose-700"
                  )}>
                    {db.balanceJv > 0 ? `+${db.balanceJv}` : db.balanceJv}
                  </span>
                </div>
                <span className="text-[9px] font-bold uppercase opacity-60">
                  {db.balanceJv > 0 ? 'A favor' : db.balanceJv < 0 ? 'Pendientes' : 'Al día'}
                </span>
              </div>

              <div className={cn(
                "p-4 rounded-xl border flex flex-col items-center gap-2",
                db.balanceJn === 0 ? "bg-slate-50 border-slate-100" :
                db.balanceJn > 0 ? "bg-emerald-50 border-emerald-100" : "bg-rose-50 border-rose-100"
              )}>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Jabas Negras</span>
                <div className="flex items-center gap-1.5">
                  {db.balanceJn > 0 ? <ArrowUp size={14} className="text-emerald-600" /> : 
                   db.balanceJn < 0 ? <ArrowDown size={14} className="text-rose-600" /> : 
                   <Minus size={14} className="text-slate-300" />}
                  <span className={cn(
                    "text-2xl font-black italic",
                    db.balanceJn === 0 ? "text-slate-300" :
                    db.balanceJn > 0 ? "text-slate-800" : "text-rose-700"
                  )}>
                    {db.balanceJn > 0 ? `+${db.balanceJn}` : db.balanceJn}
                  </span>
                </div>
                <span className="text-[9px] font-bold uppercase opacity-60">
                  {db.balanceJn > 0 ? 'A favor' : db.balanceJn < 0 ? 'Pendientes' : 'Al día'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
