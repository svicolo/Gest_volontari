'use client';

import { useState } from 'react';

export default function ClientReport({ completati }: { completati: any[] }) {
  const [weekOffset, setWeekOffset] = useState(0); // 0 = settimana corrente, -1 = scorsa, ecc.

  // Funzioni helper per la settimana
  const getStartOfWeek = (offset: number) => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    d.setDate(diff + (offset * 7));
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const startOfWeek = getStartOfWeek(weekOffset);
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  // Filtra per settimana
  const filtered = completati.filter(c => {
    const d = new Date(c.dataIntervento);
    return d >= startOfWeek && d <= endOfWeek;
  });

  const totaleKm = filtered.reduce((acc, curr) => {
    const km = curr.kmArrivo && curr.kmPartenza ? curr.kmArrivo - curr.kmPartenza : 0;
    return acc + km;
  }, 0);

  return (
    <div>
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '15px' }}>
        <h1 style={{ margin: 0 }}>Report Trasporti</h1>
        
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button className="btn btn-outline" onClick={() => setWeekOffset(weekOffset - 1)}>
            &larr; Precedente
          </button>
          <strong style={{ minWidth: '220px', textAlign: 'center' }}>
            {startOfWeek.toLocaleDateString('it-IT')} - {endOfWeek.toLocaleDateString('it-IT')}
          </strong>
          <button className="btn btn-outline" onClick={() => setWeekOffset(weekOffset + 1)} disabled={weekOffset >= 0}>
            Successiva &rarr;
          </button>
          
          <button className="btn btn-primary" onClick={() => window.print()} style={{ marginLeft: '10px' }}>
            🖨️ Stampa Report
          </button>
        </div>
      </div>

      <div style={{ display: 'none' }} className="print-only">
        <h1 style={{ textAlign: 'center', marginBottom: '20px' }}>
          Report Trasporti: {startOfWeek.toLocaleDateString('it-IT')} - {endOfWeek.toLocaleDateString('it-IT')}
        </h1>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          .print-only { display: block !important; }
        }
      `}} />

      <div className="grid grid-2" style={{ marginBottom: '30px' }}>
        <div className="card" style={{ textAlign: 'center', background: 'var(--success-color)', color: 'white' }}>
          <h2 style={{ fontSize: '3rem', margin: 0 }}>{filtered.length}</h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>Viaggi Completati</p>
        </div>
        <div className="card" style={{ textAlign: 'center', background: 'var(--primary-color)', color: 'white' }}>
          <h2 style={{ fontSize: '3rem', margin: 0 }}>{totaleKm}</h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>Chilometri Percorsi (KM)</p>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'var(--bg-color)', borderBottom: '2px solid var(--border-color)' }}>
              <th style={{ padding: '15px' }}>Data</th>
              <th style={{ padding: '15px' }}>Paziente</th>
              <th style={{ padding: '15px' }}>Destinazione</th>
              <th style={{ padding: '15px' }}>Autista</th>
              <th style={{ padding: '15px' }}>Auto</th>
              <th style={{ padding: '15px', textAlign: 'right' }}>KM Percorsi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(int => {
              const km = int.kmArrivo && int.kmPartenza ? int.kmArrivo - int.kmPartenza : 0;
              return (
                <tr key={int.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '15px' }}>{new Date(int.dataIntervento).toLocaleDateString('it-IT')}</td>
                  <td style={{ padding: '15px', fontWeight: 'bold' }}>{int.assistito.cognome} {int.assistito.nome}</td>
                  <td style={{ padding: '15px' }}>{int.localitaIstituto}</td>
                  <td style={{ padding: '15px' }}>{int.autista?.cognome} {int.autista?.nome}</td>
                  <td style={{ padding: '15px' }}>{int.automezzo?.targa}</td>
                  <td style={{ padding: '15px', textAlign: 'right', fontWeight: 'bold' }}>{km}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} style={{ padding: '30px', textAlign: 'center' }}>Nessun viaggio completato in questa settimana.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
