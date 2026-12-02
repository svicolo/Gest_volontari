'use client';

import { useState } from 'react';
import { updateIntervento, createIntervento, assignIntervento, annullaIntervento } from '../actions';

export default function ClientUfficio({ interventi, pazienti, autisti, automezzi }: any) {
  const [showForm, setShowForm] = useState(false);
  const [editingIntervento, setEditingIntervento] = useState<any>(null);

  const handleEdit = (int: any) => {
    setEditingIntervento(int);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleForm = () => {
    if (showForm) {
      setShowForm(false);
      setEditingIntervento(null);
    } else {
      setShowForm(true);
      setEditingIntervento(null);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <button className="btn btn-primary" onClick={handleToggleForm}>
          {showForm ? 'Annulla Inserimento' : '+ Nuovo Trasporto'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ borderTop: '4px solid var(--primary-color)' }}>
          <h3>{editingIntervento ? 'Modifica Trasporto' : 'Nuova Richiesta Trasporto'}</h3>
          <form action={async (formData) => {
            if (editingIntervento) {
              await updateIntervento(editingIntervento.id, formData);
            } else {
              await createIntervento(formData);
            }
            setShowForm(false);
            setEditingIntervento(null);
          }}>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Paziente (Assistito)</label>
                <select name="assistitoId" className="form-control" defaultValue={editingIntervento?.assistitoId || ''} required>
                  <option value="">Seleziona paziente...</option>
                  {pazienti.map((p: any) => (
                    <option key={p.id} value={p.id}>{p.cognome} {p.nome}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Data e Ora Trasporto</label>
                <input 
                  type="datetime-local" 
                  name="dataIntervento" 
                  className="form-control" 
                  defaultValue={editingIntervento?.dataIntervento ? new Date(new Date(editingIntervento.dataIntervento).getTime() - new Date(editingIntervento.dataIntervento).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                  required 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Località Istituto / Destinazione</label>
                <input type="text" name="localitaIstituto" className="form-control" defaultValue={editingIntervento?.localitaIstituto || ''} required />
              </div>
              <div className="form-group">
                <label className="form-label">Motivazione</label>
                <input type="text" name="motivazioneTrasporto" className="form-control" defaultValue={editingIntervento?.motivazioneTrasporto || ''} placeholder="es. Visita Fisiatrica" />
              </div>
              <div className="form-group">
                <label className="form-label">Accompagnatore</label>
                <input type="text" name="accompagnatore" className="form-control" defaultValue={editingIntervento?.accompagnatore || ''} placeholder="Nome o lasciare vuoto" />
              </div>
              <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '30px' }}>
                <input type="checkbox" name="necessitaCarrozzina" id="carrozzina" style={{ width: '20px', height: '20px' }} defaultChecked={editingIntervento?.necessitaCarrozzina || false} />
                <label htmlFor="carrozzina" className="form-label" style={{ margin: 0 }}>Necessita Carrozzina</label>
              </div>
            </div>
            <button type="submit" className="btn btn-success">Salva Richiesta</button>
          </form>
        </div>
      )}

      <div className="list-group">
        {interventi.map((int: any) => {
          const isAnnullato = int.stato === 'ANNULLATO';
          return (
          <div key={int.id} className="card" style={{ marginBottom: 0, opacity: isAnnullato ? 0.6 : 1, filter: isAnnullato ? 'grayscale(50%)' : 'none' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span className={`badge badge-${int.stato === 'RICHIESTO' ? 'warning' : int.stato === 'COMPLETATO' ? 'success' : isAnnullato ? 'danger' : int.stato === 'ACCETTATO' ? 'primary' : 'info'}`}>
                  {int.stato}
                </span>
                <h3 style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ textDecoration: isAnnullato ? 'line-through' : 'none' }}>
                    {int.assistito.cognome} {int.assistito.nome}
                  </span>
                  {int.necessitaCarrozzina && ' ♿'}
                  {!isAnnullato && (
                    <>
                      <button onClick={() => handleEdit(int)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', padding: '0 5px' }} title="Modifica Trasporto">✏️</button>
                      <button onClick={async () => {
                        if (confirm(`Sei sicuro di voler annullare questo trasporto per ${int.assistito.nome}?`)) {
                          await annullaIntervento(int.id);
                        }
                      }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', padding: '0 5px' }} title="Annulla Trasporto">🚫</button>
                    </>
                  )}
                </h3>
                <p style={{ margin: '5px 0' }}>
                  <strong>Data:</strong> <span style={{ textDecoration: isAnnullato ? 'line-through' : 'none' }}>{new Date(int.dataIntervento).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}</span><br/>
                  <strong>Destinazione:</strong> <span style={{ textDecoration: isAnnullato ? 'line-through' : 'none' }}>{int.localitaIstituto}</span>
                </p>
                
                {int.stato === 'COMPLETATO' && (
                  <p style={{ color: 'var(--success-color)', fontWeight: 'bold' }}>
                    Viaggio completato. KM Totali: {int.kmArrivo && int.kmPartenza ? int.kmArrivo - int.kmPartenza : '?'}
                  </p>
                )}
              </div>
              
              {int.stato === 'RICHIESTO' && (
                <div style={{ background: 'var(--bg-color)', padding: '15px', borderRadius: '8px', minWidth: '300px' }}>
                  <h4 style={{ fontSize: '14px', marginBottom: '10px' }}>Assegna Autista</h4>
                  <form action={async (formData) => {
                    await assignIntervento(int.id, Number(formData.get('autistaId')), Number(formData.get('automezzoId')));
                  }}>
                    <select name="autistaId" className="form-control" style={{ marginBottom: '10px', padding: '8px' }} required>
                      <option value="">Seleziona Autista...</option>
                      {autisti.map((a: any) => <option key={a.id} value={a.id}>{a.cognome} {a.nome}</option>)}
                    </select>
                    <select name="automezzoId" className="form-control" style={{ marginBottom: '10px', padding: '8px' }} required>
                      <option value="">Seleziona Auto...</option>
                      {automezzi.map((a: any) => <option key={a.id} value={a.id}>{a.modello} ({a.targa}) {a.carrozzina ? '♿' : ''}</option>)}
                    </select>
                    <button type="submit" className="btn btn-primary btn-block" style={{ padding: '8px' }}>Assegna</button>
                  </form>
                  <button onClick={() => annullaIntervento(int.id)} className="btn btn-outline btn-block" style={{ marginTop: '10px', padding: '8px', color: 'var(--danger-color)' }}>
                    Annulla Viaggio
                  </button>
                </div>
              )}

              {int.stato !== 'RICHIESTO' && int.autista && (
                <div style={{ textAlign: 'right' }}>
                  <p><strong>Autista:</strong> {int.autista.cognome} {int.autista.nome}</p>
                  {int.automezzo && <p><strong>Auto:</strong> {int.automezzo.targa}</p>}
                </div>
              )}
            </div>
          </div>
          );
        })}
        {interventi.length === 0 && (
          <p style={{ textAlign: 'center', padding: '40px' }}>Nessun intervento registrato.</p>
        )}
      </div>
    </div>
  );
}
