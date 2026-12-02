'use client';

import { useState, useEffect } from 'react';
import { iniziaTrasporto, completaTrasporto, accettaTrasporto } from '../actions';

export default function ClientAutista({ autisti, interventi }: any) {
  const [autistaId, setAutistaId] = useState<number | null>(null);

  // Per mantenere l'autista loggato nel localStorage in modo rudimentale
  useEffect(() => {
    const saved = localStorage.getItem('autistaId');
    if (saved) setAutistaId(Number(saved));
  }, []);

  const handleLogin = (id: number) => {
    setAutistaId(id);
    localStorage.setItem('autistaId', String(id));
  };

  const handleLogout = () => {
    setAutistaId(null);
    localStorage.removeItem('autistaId');
  };

  if (!autistaId) {
    return (
      <div className="card" style={{ maxWidth: '500px', margin: '40px auto', textAlign: 'center' }}>
        <h2>Chi sei?</h2>
        <p>Seleziona il tuo nome per vedere i viaggi assegnati a te.</p>
        <div className="list-group" style={{ marginTop: '20px' }}>
          {autisti.map((a: any) => (
            <button 
              key={a.id} 
              className="btn btn-outline btn-block" 
              onClick={() => handleLogin(a.id)}
            >
              {a.cognome} {a.nome}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const autistaCorrente = autisti.find((a: any) => a.id === autistaId);
  const mieiInterventi = interventi.filter((i: any) => i.autistaId === autistaId);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3>Ciao, {autistaCorrente?.nome}!</h3>
        <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '8px 16px' }}>Esci</button>
      </div>

      <div className="list-group">
        {mieiInterventi.map((int: any) => (
          <div key={int.id} className="card" style={{ borderLeft: int.stato === 'IN_CORSO' ? '4px solid var(--warning-color)' : int.stato === 'ACCETTATO' ? '4px solid var(--primary-color)' : '1px solid var(--border-color)' }}>
            <span className={`badge badge-${int.stato === 'ASSEGNATO' ? 'info' : int.stato === 'ACCETTATO' ? 'primary' : int.stato === 'IN_CORSO' ? 'warning' : 'success'}`}>
              {int.stato}
            </span>
            
            <h3 style={{ marginTop: '10px' }}>
              {int.assistito.cognome} {int.assistito.nome}
            </h3>
            
            <div style={{ background: 'var(--bg-color)', padding: '10px', borderRadius: '8px', margin: '10px 0' }}>
              <p style={{ margin: 0 }}><strong>Da prelevare in:</strong> {int.assistito.via ? `${int.assistito.via}, ${int.assistito.comuneResidenza || ''}` : 'Indirizzo non inserito'}</p>
              <p style={{ margin: 0 }}><strong>Destinazione:</strong> {int.localitaIstituto}</p>
              <p style={{ margin: 0 }}><strong>Auto:</strong> {int.automezzo?.targa} - {int.automezzo?.modello}</p>
              <p style={{ margin: 0 }}><strong>Data:</strong> {new Date(int.dataIntervento).toLocaleString('it-IT')}</p>
              {int.necessitaCarrozzina && <p style={{ color: 'var(--danger-color)', fontWeight: 'bold', margin: '5px 0 0 0' }}>♿ Necessita Carrozzina</p>}
            </div>

            {int.stato === 'ASSEGNATO' && (
              <form action={async () => {
                await accettaTrasporto(int.id);
              }} style={{ marginTop: '15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px', background: 'rgba(59, 130, 246, 0.1)', padding: '15px', borderRadius: '8px', border: '1px dashed #3b82f6' }}>
                  <input type="checkbox" id={`accetta-${int.id}`} required style={{ width: '24px', height: '24px', cursor: 'pointer' }} />
                  <label htmlFor={`accetta-${int.id}`} style={{ margin: 0, fontWeight: 'bold', cursor: 'pointer', color: '#1e40af' }}>Ho preso visione e accetto il viaggio assegnato</label>
                </div>
                <button type="submit" className="btn btn-primary btn-block">Conferma Accettazione</button>
              </form>
            )}

            {int.stato === 'ACCETTATO' && (
              <form action={async (formData) => {
                await iniziaTrasporto(int.id, Number(formData.get('kmPartenza')));
              }} style={{ marginTop: '15px' }}>
                <label className="form-label">KM Attuali dell'Auto:</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input type="number" name="kmPartenza" className="form-control" required defaultValue={int.automezzo?.kmAttuali || ''} placeholder="es. 150200" />
                  <button type="submit" className="btn btn-primary" style={{ whiteSpace: 'nowrap' }}>🚗 Inizia Viaggio</button>
                </div>
              </form>
            )}

            {int.stato === 'IN_CORSO' && (
              <form action={async (formData) => {
                await completaTrasporto(int.id, Number(formData.get('kmArrivo')));
              }} style={{ marginTop: '15px' }}>
                <label className="form-label">KM di Arrivo:</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <input type="number" name="kmArrivo" className="form-control" required min={int.kmPartenza || 0} placeholder="es. 150250" />
                  <button type="submit" className="btn btn-success" style={{ whiteSpace: 'nowrap' }}>✅ Termina Viaggio</button>
                </div>
                <p style={{ fontSize: '12px', marginTop: '5px' }}>Partito da: {int.kmPartenza} KM</p>
              </form>
            )}
            
            {int.stato === 'COMPLETATO' && (
              <div style={{ marginTop: '15px', color: 'var(--success-color)', fontWeight: 'bold' }}>
                Viaggio completato (Totale: {int.kmArrivo && int.kmPartenza ? int.kmArrivo - int.kmPartenza : 0} KM).
              </div>
            )}
          </div>
        ))}

        {mieiInterventi.length === 0 && (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p>Non hai nessun viaggio assegnato per oggi.</p>
          </div>
        )}
      </div>
    </div>
  );
}
