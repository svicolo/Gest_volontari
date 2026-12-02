import { prisma } from '@/lib/prisma';
import ClientAutista from './ClientAutista';

export const dynamic = 'force-dynamic';

export default async function AutistaPage() {
  const autisti = await prisma.soggetto.findMany({
    where: { ruolo: 'Autista' },
    orderBy: { cognome: 'asc' }
  });

  const interventi = await prisma.intervento.findMany({
    where: { 
      stato: { in: ['ASSEGNATO', 'ACCETTATO', 'IN_CORSO', 'COMPLETATO'] },
      autistaId: { not: null }
    },
    orderBy: { dataIntervento: 'asc' },
    include: {
      assistito: true,
      automezzo: true
    }
  });

  return (
    <div>
      <h1 style={{ marginBottom: '20px' }}>Area Autisti</h1>
      <ClientAutista autisti={autisti} interventi={interventi} />
    </div>
  );
}
