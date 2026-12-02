'use client';

import { useState } from 'react';
import { createSoggetto, updateSoggetto, deleteSoggetto, createAutomezzo, updateAutomezzo, deleteAutomezzo } from '../actions';

export default function ClientAnagrafiche({ soggetti, automezzi = [] }: { soggetti: any[], automezzi?: any[] }) {
  const [activeTab, setActiveTab] = useState<'soggetti' | 'automezzi'>('soggetti');
  
  // State for Soggetti
  const [showForm, setShowForm] = useState(false);
  const [editingSoggetto, setEditingSoggetto] = useState<any>(null);
  const [filterRuolo, setFilterRuolo] = useState('Tutti');
  const [searchQuery, setSearchQuery] = useState('');

  // State for Automezzi
  const [showAutoForm, setShowAutoForm] = useState(false);
  const [editingAuto, setEditingAuto] = useState<any>(null);

  // Filter Soggetti
  const filtered = soggetti.filter(s => {
    if (filterRuolo !== 'Tutti' && s.ruolo !== filterRuolo) return false;
    if (searchQuery) {
      const full = `${s.nome} ${s.cognome}`.toLowerCase();
      if (!full.includes(searchQuery.toLowerCase())) return false;
    }
    return true;
  });

  // Handlers per Soggetti
  const handleDelete = async (id: number, nome: string) => {
    if (confirm(`Sei sicuro di voler eliminare ${nome}? L'operazione è irreversibile.`)) {
      await deleteSoggetto(id);
    }
  };

  const handleEdit = (s: any) => {
    setEditingSoggetto(s);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handlers per Automezzi
  const handleAutoDelete = async (id: number, targa: string) => {
    if (confirm(`Sei sicuro di voler eliminare l'automezzo targato ${targa}?`)) {
      await deleteAutomezzo(id);
    }
  };

  const handleAutoEdit = (a: any) => {
    setEditingAuto(a);
    setShowAutoForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      {/* TABS */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '2px solid var(--border-color)', paddingBottom: '10px' }}>
        <button 
          className={`btn ${activeTab === 'soggetti' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('soggetti')}
        >
          Persone ({soggetti.length})
        </button>
        <button 
          className={`btn ${activeTab === 'automezzi' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('automezzi')}
        >
          Automezzi ({automezzi.length})
        </button>
      </div>

      {activeTab === 'soggetti' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '10px', flex: 1 }}>
              <input 
                type="text" 
                placeholder="Cerca per nome o cognome..." 
                className="form-control" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ maxWidth: '300px' }}
              />
              <select 
                className="form-control" 
                value={filterRuolo} 
                onChange={(e) => setFilterRuolo(e.target.value)}
                style={{ maxWidth: '200px' }}
              >
                <option value="Tutti">Tutti i Ruoli</option>
                <option value="Assistito">Solo Assistiti</option>
                <option value="Autista">Solo Autisti</option>
                <option value="Backoffice">Solo Backoffice</option>
              </select>
            </div>
            <button className="btn btn-primary" onClick={() => { setEditingSoggetto(null); setShowForm(!showForm); }}>
              {showForm ? 'Annulla Inserimento' : '+ Nuova Persona'}
            </button>
          </div>

          {showForm && (
            <div className="card" style={{ borderTop: '4px solid var(--primary-color)' }}>
              <h3>{editingSoggetto ? 'Modifica Persona' : 'Aggiungi Nuova Persona'}</h3>
              <form action={async (formData) => {
                if (editingSoggetto) {
                  await updateSoggetto(editingSoggetto.id, formData);
                } else {
                  await createSoggetto(formData);
                }
                setShowForm(false);
                setEditingSoggetto(null);
              }}>
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Nome</label>
                    <input type="text" name="nome" className="form-control" required defaultValue={editingSoggetto?.nome || ''} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Cognome</label>
                    <input type="text" name="cognome" className="form-control" required defaultValue={editingSoggetto?.cognome || ''} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Ruolo</label>
                    <select name="ruolo" className="form-control" defaultValue={editingSoggetto?.ruolo || 'Assistito'}>
                      <option value="Assistito">Assistito</option>
                      <option value="Autista">Autista</option>
                      <option value="Backoffice">Backoffice / Ufficio</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Telefono / Cellulare</label>
                    <input type="text" name="telefono" className="form-control" defaultValue={editingSoggetto?.telefono || editingSoggetto?.cellulare || ''} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Indirizzo (Via)</label>
                    <input type="text" name="via" className="form-control" defaultValue={editingSoggetto?.via || ''} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Comune di Residenza</label>
                    <input type="text" name="comuneResidenza" className="form-control" defaultValue={editingSoggetto?.comuneResidenza || ''} />
                  </div>
                  
                  <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input type="checkbox" name="tesserato" id="tesserato-anag" style={{ width: '20px', height: '20px' }} defaultChecked={editingSoggetto?.tesserato || false} />
                    <label htmlFor="tesserato-anag" className="form-label" style={{ margin: 0 }}>Tesseramento Attivo</label>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Data Tesseramento</label>
                    <input type="date" name="dataTesseramento" className="form-control" defaultValue={editingSoggetto?.dataTesseramento || ''} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">N. Tessera</label>
                    <input type="text" name="numeroTessera" className="form-control" defaultValue={editingSoggetto?.numeroTessera || ''} placeholder="es. 12345" />
                  </div>

                  <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                    <label className="form-label">Note</label>
                    <textarea name="note" className="form-control" rows={2} placeholder="Aggiungi annotazioni libere, patologie o esigenze particolari..." defaultValue={editingSoggetto?.note || ''}></textarea>
                  </div>
                  <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input type="checkbox" name="carrozzina" id="carrozzina-anag" style={{ width: '20px', height: '20px' }} defaultChecked={editingSoggetto?.carrozzina || false} />
                    <label htmlFor="carrozzina-anag" className="form-label" style={{ margin: 0 }}>Usa la Carrozzina (per Assistiti)</label>
                  </div>
                </div>
                <button type="submit" className="btn btn-success">{editingSoggetto ? 'Salva Modifiche' : 'Salva Anagrafica'}</button>
              </form>
            </div>
          )}

          <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'var(--bg-color)', borderBottom: '2px solid var(--border-color)' }}>
                  <th style={{ padding: '15px' }}>Cognome e Nome</th>
                  <th style={{ padding: '15px' }}>Ruolo</th>
                  <th style={{ padding: '15px' }}>Indirizzo</th>
                  <th style={{ padding: '15px' }}>Telefono</th>
                  <th style={{ padding: '15px' }}>Tesserato (N. Tessera)</th>
                  <th style={{ padding: '15px' }}>Azioni</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '15px', fontWeight: 'bold' }}>{s.cognome} {s.nome}</td>
                    <td style={{ padding: '15px' }}>
                      <span className={`badge badge-${s.ruolo === 'Autista' ? 'info' : s.ruolo === 'Backoffice' ? 'warning' : 'gray'}`}>
                        {s.ruolo}
                      </span>
                    </td>
                    <td style={{ padding: '15px', fontSize: '0.9em' }}>
                      {s.via ? `${s.via}, ${s.comuneResidenza || ''}` : '-'}
                    </td>
                    <td style={{ padding: '15px' }}>{s.telefono || s.cellulare || '-'}</td>
                    <td style={{ padding: '15px' }}>
                      {s.tesserato ? 'Sì' : 'No'}
                      {s.numeroTessera ? ` (N. ${s.numeroTessera})` : ''}
                      {s.dataTesseramento ? ` - ${new Date(s.dataTesseramento).toLocaleDateString()}` : s.rinnovoTessera ? ` - ${s.rinnovoTessera}` : ''}
                    </td>
                    <td style={{ padding: '15px', display: 'flex', gap: '5px' }}>
                      <button 
                        onClick={() => handleEdit(s)}
                        className="btn btn-outline"
                        style={{ padding: '6px 12px', fontSize: '14px', color: 'var(--primary-color)' }}
                        title="Modifica"
                      >
                        ✏️
                      </button>
                      <button 
                        onClick={() => handleDelete(s.id, `${s.cognome} ${s.nome}`)}
                        className="btn btn-outline"
                        style={{ padding: '6px 12px', fontSize: '14px', color: 'var(--danger-color)' }}
                        title="Elimina"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ padding: '30px', textAlign: 'center' }}>Nessuna persona trovata.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'automezzi' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
            <button className="btn btn-primary" onClick={() => { setEditingAuto(null); setShowAutoForm(!showAutoForm); }}>
              {showAutoForm ? 'Annulla Inserimento' : '+ Nuovo Automezzo'}
            </button>
          </div>

          {showAutoForm && (
            <div className="card" style={{ borderTop: '4px solid var(--primary-color)' }}>
              <h3>{editingAuto ? 'Modifica Automezzo' : 'Aggiungi Nuovo Automezzo'}</h3>
              <form action={async (formData) => {
                if (editingAuto) {
                  await updateAutomezzo(editingAuto.id, formData);
                } else {
                  await createAutomezzo(formData);
                }
                setShowAutoForm(false);
                setEditingAuto(null);
              }}>
                <div className="grid grid-2">
                  <div className="form-group">
                    <label className="form-label">Targa</label>
                    <input type="text" name="targa" className="form-control" required defaultValue={editingAuto?.targa || ''} placeholder="es. AB123CD" style={{ textTransform: 'uppercase' }} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Modello</label>
                    <input type="text" name="modello" className="form-control" required defaultValue={editingAuto?.modello || ''} placeholder="es. Fiat Doblò" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Chilometri Attuali Reali</label>
                    <input type="number" name="kmAttuali" className="form-control" required defaultValue={editingAuto?.kmAttuali || 0} min="0" />
                  </div>
                  <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '30px' }}>
                    <input type="checkbox" name="carrozzina" id="carrozzina-auto" style={{ width: '20px', height: '20px' }} defaultChecked={editingAuto?.carrozzina || false} />
                    <label htmlFor="carrozzina-auto" className="form-label" style={{ margin: 0 }}>Attrezzato per Carrozzina ♿</label>
                  </div>
                </div>
                <button type="submit" className="btn btn-success">{editingAuto ? 'Salva Modifiche' : 'Salva Automezzo'}</button>
              </form>
            </div>
          )}

          <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: 'var(--bg-color)', borderBottom: '2px solid var(--border-color)' }}>
                  <th style={{ padding: '15px' }}>Targa</th>
                  <th style={{ padding: '15px' }}>Modello</th>
                  <th style={{ padding: '15px' }}>KM Reali</th>
                  <th style={{ padding: '15px' }}>Carrozzina ♿</th>
                  <th style={{ padding: '15px' }}>Azioni</th>
                </tr>
              </thead>
              <tbody>
                {automezzi.map(a => (
                  <tr key={a.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '15px', fontWeight: 'bold' }}>{a.targa}</td>
                    <td style={{ padding: '15px' }}>{a.modello}</td>
                    <td style={{ padding: '15px' }}>{a.kmAttuali.toLocaleString('it-IT')} KM</td>
                    <td style={{ padding: '15px' }}>{a.carrozzina ? 'Sì' : 'No'}</td>
                    <td style={{ padding: '15px', display: 'flex', gap: '5px' }}>
                      <button 
                        onClick={() => handleAutoEdit(a)}
                        className="btn btn-outline"
                        style={{ padding: '6px 12px', fontSize: '14px', color: 'var(--primary-color)' }}
                        title="Modifica"
                      >
                        ✏️
                      </button>
                      <button 
                        onClick={() => handleAutoDelete(a.id, a.targa)}
                        className="btn btn-outline"
                        style={{ padding: '6px 12px', fontSize: '14px', color: 'var(--danger-color)' }}
                        title="Elimina"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
                {automezzi.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ padding: '30px', textAlign: 'center' }}>Nessun automezzo trovato.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
