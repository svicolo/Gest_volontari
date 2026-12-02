import { prisma } from '@/lib/prisma';
import ClientReport from './ClientReport';

export const dynamic = 'force-dynamic';

export default async function ReportPage() {
  const completati = await prisma.intervento.findMany({
    where: { stato: 'COMPLETATO' },
    orderBy: { dataIntervento: 'desc' },
    include: {
      assistito: true,
      autista: true,
      automezzo: true
    }
  });

  return (
    <div>
      <ClientReport completati={completati} />
    </div>
  );
}
