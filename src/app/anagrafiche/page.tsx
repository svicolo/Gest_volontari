import { prisma } from '@/lib/prisma';
import ClientAnagrafiche from './ClientAnagrafiche';

export const dynamic = 'force-dynamic';

export default async function AnagrafichePage() {
  const soggetti = await prisma.soggetto.findMany({
    orderBy: [{ ruolo: 'asc' }, { cognome: 'asc' }]
  });

  const automezzi = await prisma.automezzo.findMany({
    orderBy: { id: 'asc' }
  });

  return (
    <div>
      <h1 style={{ marginBottom: '20px' }}>Gestione Anagrafiche e Automezzi</h1>
      <ClientAnagrafiche soggetti={soggetti} automezzi={automezzi} />
    </div>
  );
}
