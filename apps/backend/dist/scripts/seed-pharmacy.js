"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("@hospital-insitez/database");
const prisma = new database_1.PrismaClient();
async function main() {
    const medications = [
        { code: 'PED-001', name: 'Ibuprofeno Jarabe', genericName: 'Ibuprofeno', presentation: 'Frasco', concentration: '100mg/5ml', area: database_1.MedicationArea.PEDIATRIA, currentStock: 45, minimumStock: 10 },
        { code: 'PED-002', name: 'Paracetamol Gotas', genericName: 'Paracetamol', presentation: 'Gotero', concentration: '100mg/ml', area: database_1.MedicationArea.PEDIATRIA, currentStock: 30, minimumStock: 15 },
        { code: 'PED-003', name: 'Amoxicilina Suspensión', genericName: 'Amoxicilina', presentation: 'Frasco', concentration: '250mg/5ml', area: database_1.MedicationArea.PEDIATRIA, currentStock: 20, minimumStock: 5 },
        { code: 'MED-001', name: 'Losartán Potásico', genericName: 'Losartán', presentation: 'Tableta', concentration: '50mg', area: database_1.MedicationArea.MEDICINA, currentStock: 120, minimumStock: 50 },
        { code: 'MED-002', name: 'Metformina', genericName: 'Metformina', presentation: 'Tableta', concentration: '850mg', area: database_1.MedicationArea.MEDICINA, currentStock: 80, minimumStock: 30 },
        { code: 'MED-003', name: 'Atorvastatina', genericName: 'Atorvastatina', presentation: 'Tableta', concentration: '20mg', area: database_1.MedicationArea.MEDICINA, currentStock: 65, minimumStock: 20 },
        { code: 'GIN-001', name: 'Ácido Fólico', genericName: 'Ácido Fólico', presentation: 'Tableta', concentration: '5mg', area: database_1.MedicationArea.GINECOLOGIA, currentStock: 200, minimumStock: 100 },
        { code: 'GIN-002', name: 'Sulfato Ferroso', genericName: 'Hierro', presentation: 'Tableta', concentration: '200mg', area: database_1.MedicationArea.GINECOLOGIA, currentStock: 150, minimumStock: 50 },
        { code: 'CIR-001', name: 'Ketoprofeno Ampollas', genericName: 'Ketoprofeno', presentation: 'Ampolla', concentration: '100mg/2ml', area: database_1.MedicationArea.CIRUGIA, currentStock: 40, minimumStock: 10 },
        { code: 'CIR-002', name: 'Ceftriaxona Inyectable', genericName: 'Ceftriaxona', presentation: 'Vial', concentration: '1g', area: database_1.MedicationArea.CIRUGIA, currentStock: 25, minimumStock: 10 },
        { code: 'GEN-001', name: 'Diclofenac Sódico', genericName: 'Diclofenac', presentation: 'Tableta', concentration: '50mg', area: database_1.MedicationArea.GENERAL, currentStock: 300, minimumStock: 100 },
        { code: 'GEN-002', name: 'Omeprazol', genericName: 'Omeprazol', presentation: 'Cápsula', concentration: '20mg', area: database_1.MedicationArea.GENERAL, currentStock: 180, minimumStock: 60 },
        { code: 'GEN-003', name: 'Loratadina', genericName: 'Loratadina', presentation: 'Tableta', concentration: '10mg', area: database_1.MedicationArea.GENERAL, currentStock: 90, minimumStock: 30 },
    ];
    console.log('--- Iniciando Siembra de Farmacia ---');
    for (const med of medications) {
        await prisma.medication.upsert({
            where: { code: med.code },
            update: med,
            create: med,
        });
        console.log(`✅ Medicamento: ${med.name} listo.`);
    }
    console.log('--- Siembra Completada con Éxito ---');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed-pharmacy.js.map