import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Movement, Unit, Driver, Route } from '../types';
import { formatDate } from '../lib/utils';
import { FileDown } from 'lucide-react';

interface ReportGeneratorProps {
  movements: Movement[];
  units: Unit[];
  drivers: Driver[];
  routes: Route[];
}

export default function ReportGenerator({ movements, units, drivers, routes }: ReportGeneratorProps) {
  const generatePDF = () => {
    const doc = new jsPDF();
    const now = new Date();

    // Title
    doc.setFontSize(20);
    doc.text('REPORTE DE MOVIMIENTOS Y JABAS', 14, 22);
    
    doc.setFontSize(10);
    doc.text(`Generado: ${formatDate(now)}`, 14, 30);

    // Filter Active and Pantano movements
    const activeMovements = movements.filter(m => m.status === 'Active' || m.status === 'Pantano');
    
    const tableData = activeMovements.map(m => {
      const unit = units.find(u => u.id === m.unitId);
      const driver = drivers.find(d => d.id === m.driverId);
      const route = routes.find(r => r.id === m.routeId);
      
      return [
        unit?.number || 'N/A',
        route?.name || 'N/A',
        driver?.name || 'N/A',
        formatDate(m.exitTime),
        m.jvOut,
        m.jnOut,
        m.status === 'Pantano' ? 'PANTANO' : 'EN RUTA'
      ];
    });

    autoTable(doc, {
      startY: 40,
      head: [['Unidad', 'Ruta', 'Chofer', 'Salida', 'JV', 'JN', 'Estado']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [20, 20, 20] },
      styles: { fontSize: 8 }
    });

    // Summary
    const totalJV = activeMovements.reduce((acc, m) => acc + m.jvOut, 0);
    const totalJN = activeMovements.reduce((acc, m) => acc + m.jnOut, 0);
    const pantanoUnits = activeMovements.filter(m => m.status === 'Pantano').length;
    const routeUnits = activeMovements.filter(m => m.status === 'Active').length;

    // @ts-ignore
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    
    doc.setFontSize(12);
    doc.text('RESUMEN GENERAL', 14, finalY);
    doc.setFontSize(10);
    doc.text(`Total Unidades en Pantano: ${pantanoUnits}`, 14, finalY + 8);
    doc.text(`Total Unidades en Ruta: ${routeUnits}`, 14, finalY + 14);
    doc.text(`Total Jabas Verdes Pendientes: ${totalJV}`, 14, finalY + 20);
    doc.text(`Total Jabas Negras Pendientes: ${totalJN}`, 14, finalY + 26);

    doc.save(`Reporte_Jabas_${now.toISOString().split('T')[0]}.pdf`);
  };

  return (
    <button
      onClick={generatePDF}
      className="flex items-center gap-2 bg-white text-slate-600 px-4 py-2 text-[10px] font-bold uppercase tracking-widest border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-emerald-600 hover:border-emerald-200 transition-all shadow-sm"
    >
      <FileDown size={14} className="text-slate-400" /> Reporte PDF
    </button>
  );
}
