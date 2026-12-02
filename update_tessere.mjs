import fs from 'fs';
import csv from 'csv-parser';
import pkg from '@prisma/client';
const { PrismaClient } = pkg;

const prisma = new PrismaClient();

function parseDate(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`; // YYYY-MM-DD
  }
  return dateStr;
}

async function main() {
  const results = [];
  fs.createReadStream('../iscritti 2026.csv')
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      console.log(`Trovati ${results.length} record nel CSV. Inizio aggiornamento...`);
      let count = 0;
      for (const row of results) {
        const nome = row['NOME']?.trim();
        const cognome = row['COGNOME']?.trim();
        const nTessera = row['N.TESS']?.trim();
        const rinnovoTessera = row['RINNOVO TESSERA']?.trim();
        
        if (!nome || !cognome) continue;
        if (!nTessera && !rinnovoTessera) continue;

        try {
          const subjects = await prisma.soggetto.findMany({
            where: {
              nome: { equals: nome, mode: 'insensitive' },
              cognome: { equals: cognome, mode: 'insensitive' }
            }
          });

          for (const s of subjects) {
            const dataToUpdate = {
              tesserato: true
            };
            if (nTessera) dataToUpdate.numeroTessera = nTessera;
            if (rinnovoTessera) dataToUpdate.dataTesseramento = parseDate(rinnovoTessera);

            await prisma.soggetto.update({
              where: { id: s.id },
              data: dataToUpdate
            });
            count++;
          }
        } catch (e) {
          console.error(`Errore aggiornamento per ${nome} ${cognome}:`, e);
        }
      }
      console.log(`Aggiornamento completato! Aggiornati ${count} record.`);
      await prisma.$disconnect();
    });
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
