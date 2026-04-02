
const { PrismaClient } = require('@prisma/client');

async function checkSync() {
  const prisma = new PrismaClient();
  
  // Encontrar paciente por CI (31200200)
  const allPatients = await prisma.patient.findMany({ select: { id: true, cedula: true } });
  // Nota: tendríamos que desencriptar si no lo hiciéramos manual, pero como es un script de prueba...
  // Vamos a buscar los que tengan algo parecido o simplemente ver los últimos dispensados.
  
  const dispensations = await prisma.dispensation.findMany({
    take: 10,
    orderBy: { createdAt: 'desc' },
    include: { medication: { select: { name: true, currentStock: true } } }
  });
  
  console.log('--- Last 10 Dispensations ---');
  dispensations.forEach(d => {
    console.log(`ID: ${d.id} | Status: ${d.status} | PatientID: ${d.patientId} | Medication: ${d.medication.name} | Stock: ${d.medication.currentStock}`);
  });

  await prisma.$disconnect();
}

checkSync();
