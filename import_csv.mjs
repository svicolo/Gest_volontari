import fs from 'fs';
import csv from 'csv-parser';
import pkg from '@prisma/client';
const { PrismaClient } = pkg;

const prisma = new PrismaClient();

async function main() {
  const results = [];
  fs.createReadStream('../iscritti 2026.csv')
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      console.log(`Trovati ${results.length} record. Inizio importazione...`);
      for (const row of results) {
        const nome = row['NOME']?.trim();
        const cognome = row['COGNOME']?.trim();
        
        if (!nome && !cognome) continue;

        let ruolo = row['ruolo']?.trim() || 'Assistito';
        if (ruolo.toLowerCase().includes('autista')) ruolo = 'Autista';
        else if (ruolo.toLowerCase().includes('backoffice') || ruolo.toLowerCase().includes('ufficio')) ruolo = 'Backoffice';
        else ruolo = 'Assistito';

        const carrozzinaStr = row['carrozzina']?.trim().toLowerCase();
        const carrozzina = carrozzinaStr === 'si' || carrozzinaStr === 'sì' || carrozzinaStr === '1';

        await prisma.soggetto.create({
          data: {
            nome: nome || '',
            cognome: cognome || '',
            luogoNascita: row['LUOGO NASCITA'] || null,
            dataNascita: row['DATA NASCITA'] || null,
            comuneResidenza: row['COMUNE RESIDENZA'] || null,
            via: row['VIA'] || null,
            telefono: row['TELEFONO'] || null,
            cellulare: row['CELL.'] || null,
            numeroTessera: row['N.TESS'] || null,
            rinnovoTessera: row['RINNOVO TESSERA'] || null,
            carrozzina: carrozzina,
            parenteRiferimento: row['parente_riferimento'] || null,
            note: row['note'] || null,
            ruolo: ruolo
          }
        });
      }
      console.log('Importazione soggetti completata con successo!');
      
      // Inseriamo anche due automezzi fittizi per iniziare
      try {
        await prisma.automezzo.createMany({
          data: [
            { targa: 'AA000AA', modello: 'Fiat Doblò', carrozzina: true },
            { targa: 'BB111BB', modello: 'Fiat Panda', carrozzina: false }
          ],
        });
        console.log('Automezzi di base inseriti.');
      } catch (e) {
        // Ignora se esistono già
      }
      
      await prisma.$disconnect();
    });
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
