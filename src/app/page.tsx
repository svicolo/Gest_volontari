import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export default async function Home() {
  const inCorso = await prisma.intervento.findMany({
    where: { stato: 'IN_CORSO' },
    include: {
      assistito: true,
      autista: true,
      automezzo: true
    }
  });

  return (
    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
      <h1 style={{ fontSize: '3rem', marginBottom: '10px', color: 'var(--primary-color)' }}>
        Gestionale Trasporti
      </h1>
      <p style={{ fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto 40px' }}>
        Benvenuto nel sistema di gestione dell'Associazione Volontariato. Scegli l'area a cui vuoi accedere.
      </p>
      
      <div className="grid grid-2" style={{ maxWidth: '800px', margin: '0 auto 40px' }}>
        <div className="card" style={{ padding: '40px 20px', transition: 'transform 0.2s', cursor: 'pointer' }}>
          <h2 style={{ fontSize: '24px' }}>🏢 Backoffice / Ufficio</h2>
          <p>Gestisci le richieste di trasporto, anagrafiche e report.</p>
          <Link href="/ufficio" className="btn btn-primary btn-block" style={{ marginTop: '20px' }}>
            Accedi all'Ufficio
          </Link>
        </div>

        <div className="card" style={{ padding: '40px 20px', transition: 'transform 0.2s', cursor: 'pointer' }}>
          <h2 style={{ fontSize: '24px' }}>🚘 Area Autisti</h2>
          <p>Visualizza i viaggi a te assegnati, inserisci i KM di partenza e di arrivo.</p>
          <Link href="/autista" className="btn btn-success btn-block" style={{ marginTop: '20px' }}>
            Accedi come Autista
          </Link>
        </div>
      </div>

      <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'left' }}>
        <h2 style={{ marginBottom: '20px', paddingBottom: '10px', borderBottom: '2px solid var(--border-color)' }}>
          📍 Trasporti in Corso (Live)
        </h2>
        
        {inCorso.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ margin: 0 }}>Nessun trasporto in corso al momento.</p>
          </div>
        ) : (
          <div className="grid grid-2">
            {inCorso.map(t => (
              <div key={t.id} className="card" style={{ borderLeft: '4px solid var(--warning-color)', marginBottom: 0 }}>
                <span className="badge badge-warning">IN CORSO</span>
                <h3 style={{ marginTop: '10px' }}>{t.assistito.cognome} {t.assistito.nome}</h3>
                <p style={{ margin: '5px 0' }}><strong>Destinazione:</strong> {t.localitaIstituto}</p>
                <div style={{ background: 'var(--bg-color)', padding: '10px', borderRadius: '8px', marginTop: '10px' }}>
                  <p style={{ margin: 0, fontSize: '14px' }}><strong>Autista:</strong> {t.autista?.cognome} {t.autista?.nome}</p>
                  <p style={{ margin: 0, fontSize: '14px' }}><strong>Mezzo:</strong> {t.automezzo?.targa}</p>
                  <p style={{ margin: 0, fontSize: '14px' }}><strong>Partito alle:</strong> {t.orarioInizio ? new Date(t.orarioInizio).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) : '?'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
