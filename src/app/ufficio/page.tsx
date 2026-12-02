import { prisma } from '@/lib/prisma';
import ClientUfficio from './ClientUfficio';

export const dynamic = 'force-dynamic';

export default async function UfficioPage() {
  const interventi = await prisma.intervento.findMany({
    orderBy: { dataIntervento: 'desc' },
    include: {
      assistito: true,
      autista: true,
      automezzo: true
    }
  });

  const pazienti = await prisma.soggetto.findMany({
    where: { ruolo: 'Assistito' },
    orderBy: { cognome: 'asc' }
  });

  const autisti = await prisma.soggetto.findMany({
    where: { ruolo: 'Autista' },
    orderBy: { cognome: 'asc' }
  });

  const automezzi = await prisma.automezzo.findMany();

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Dashboard Ufficio</h1>
      </div>
      
      <ClientUfficio 
        interventi={interventi} 
        pazienti={pazienti} 
        autisti={autisti} 
        automezzi={automezzi} 
      />
    </div>
  );
}
