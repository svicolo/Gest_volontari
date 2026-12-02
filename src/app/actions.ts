'use server'

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function createIntervento(formData: FormData) {
  const assistitoId = Number(formData.get('assistitoId'));
  const dataIntervento = new Date(formData.get('dataIntervento') as string);
  const localitaIstituto = formData.get('localitaIstituto') as string;
  const motivazioneTrasporto = formData.get('motivazioneTrasporto') as string;
  const accompagnatore = formData.get('accompagnatore') as string;
  const necessitaCarrozzina = formData.get('necessitaCarrozzina') === 'on';

  await prisma.intervento.create({
    data: {
      assistitoId,
      dataIntervento,
      localitaIstituto,
      motivazioneTrasporto,
      accompagnatore,
      necessitaCarrozzina,
      stato: 'RICHIESTO'
    }
  });

  revalidatePath('/ufficio');
}

export async function updateIntervento(id: number, formData: FormData) {
  const assistitoId = Number(formData.get('assistitoId'));
  const dataIntervento = new Date(formData.get('dataIntervento') as string);
  const localitaIstituto = formData.get('localitaIstituto') as string;
  const motivazioneTrasporto = formData.get('motivazioneTrasporto') as string;
  const accompagnatore = formData.get('accompagnatore') as string;
  const necessitaCarrozzina = formData.get('necessitaCarrozzina') === 'on';

  await prisma.intervento.update({
    where: { id },
    data: {
      assistitoId,
      dataIntervento,
      localitaIstituto,
      motivazioneTrasporto,
      accompagnatore,
      necessitaCarrozzina
    }
  });

  revalidatePath('/ufficio');
}

export async function assignIntervento(id: number, autistaId: number, automezzoId: number) {
  await prisma.intervento.update({
    where: { id },
    data: {
      autistaId,
      automezzoId,
      stato: 'ASSEGNATO'
    }
  });
  
  revalidatePath('/ufficio');
}

export async function annullaIntervento(id: number) {
  await prisma.intervento.update({
    where: { id },
    data: { stato: 'ANNULLATO' }
  });
  revalidatePath('/ufficio');
}

export async function iniziaTrasporto(id: number, kmPartenza: number) {
  await prisma.intervento.update({
    where: { id },
    data: {
      stato: 'IN_CORSO',
      orarioInizio: new Date(),
      kmPartenza
    }
  });
  revalidatePath('/autista');
}

export async function completaTrasporto(id: number, kmArrivo: number) {
  const intervento = await prisma.intervento.findUnique({ where: { id } });
  
  await prisma.intervento.update({
    where: { id },
    data: {
      kmArrivo,
      orarioFine: new Date(),
      stato: 'COMPLETATO'
    }
  });

  // Aggiorna anche i kmAttuali dell'automezzo utilizzato
  if (intervento?.automezzoId) {
    await prisma.automezzo.update({
      where: { id: intervento.automezzoId },
      data: { kmAttuali: kmArrivo }
    });
  }

  revalidatePath('/autista');
  revalidatePath('/ufficio');
  revalidatePath('/report');
  revalidatePath('/anagrafiche');
}

export async function accettaTrasporto(id: number) {
  await prisma.intervento.update({
    where: { id },
    data: { stato: 'ACCETTATO' }
  });
  revalidatePath('/autista');
  revalidatePath('/ufficio');
}

export async function createSoggetto(formData: FormData) {
  const nome = formData.get('nome') as string;
  const cognome = formData.get('cognome') as string;
  const ruolo = formData.get('ruolo') as string;
  const telefono = formData.get('telefono') as string;
  const note = formData.get('note') as string;
  const carrozzina = formData.get('carrozzina') === 'on';
  const tesserato = formData.get('tesserato') === 'on';
  const dataTesseramento = formData.get('dataTesseramento') as string || null;
  const via = formData.get('via') as string || null;
  const comuneResidenza = formData.get('comuneResidenza') as string || null;
  const numeroTessera = formData.get('numeroTessera') as string || null;

  await prisma.soggetto.create({
    data: {
      nome,
      cognome,
      ruolo,
      telefono,
      note,
      carrozzina,
      tesserato,
      dataTesseramento,
      via,
      comuneResidenza,
      numeroTessera
    }
  });

  revalidatePath('/anagrafiche');
}

export async function updateSoggetto(id: number, formData: FormData) {
  const nome = formData.get('nome') as string;
  const cognome = formData.get('cognome') as string;
  const ruolo = formData.get('ruolo') as string;
  const telefono = formData.get('telefono') as string;
  const note = formData.get('note') as string;
  const carrozzina = formData.get('carrozzina') === 'on';
  const tesserato = formData.get('tesserato') === 'on';
  const dataTesseramento = formData.get('dataTesseramento') as string || null;
  const via = formData.get('via') as string || null;
  const comuneResidenza = formData.get('comuneResidenza') as string || null;
  const numeroTessera = formData.get('numeroTessera') as string || null;

  await prisma.soggetto.update({
    where: { id },
    data: {
      nome,
      cognome,
      ruolo,
      telefono,
      note,
      carrozzina,
      tesserato,
      dataTesseramento,
      via,
      comuneResidenza,
      numeroTessera
    }
  });

  revalidatePath('/anagrafiche');
}

export async function deleteSoggetto(id: number) {
  await prisma.soggetto.delete({
    where: { id }
  });
  revalidatePath('/anagrafiche');
}

export async function createAutomezzo(formData: FormData) {
  const targa = formData.get('targa') as string;
  const modello = formData.get('modello') as string;
  const kmAttuali = Number(formData.get('kmAttuali') || 0);
  const carrozzina = formData.get('carrozzina') === 'on';

  await prisma.automezzo.create({
    data: { targa, modello, kmAttuali, carrozzina }
  });

  revalidatePath('/anagrafiche');
}

export async function updateAutomezzo(id: number, formData: FormData) {
  const targa = formData.get('targa') as string;
  const modello = formData.get('modello') as string;
  const kmAttuali = Number(formData.get('kmAttuali') || 0);
  const carrozzina = formData.get('carrozzina') === 'on';

  await prisma.automezzo.update({
    where: { id },
    data: { targa, modello, kmAttuali, carrozzina }
  });

  revalidatePath('/anagrafiche');
}

export async function deleteAutomezzo(id: number) {
  await prisma.automezzo.delete({ where: { id } });
  revalidatePath('/anagrafiche');
}
