import * as XLSX from 'xlsx';

export const generateExcel = (data) => {
    if (!data || data.length === 0) return;

    // 1. Prepare Header Row
    const headers = [
        'Código del Artículo', // Column A
        'Precio Stock (Formula)', // Column B
        'Descripción Ventas (Formula)', // Column C
        'Precio Ventas (Formula)', // Column D
        'Fecha', // Column E
        'Descripción Imagen (Comparación)' // Column F
    ];

    // 2. Prepare Data Rows
    // We start data at row 2 (index 1), so row number = index + 2
    const rows = data.map((item, index) => {
        const rowNum = index + 2;

        // Format date to MM/DD/YYYY
        let dateStr = item.date;
        try {
            // Try to parse if it's a valid date string, or ensure it follows specific format
            // If item.date comes as YYYY-MM-DD or similar, we want MM/DD/YYYY
            // Assuming item.date is standard string or Date object
            const d = new Date(item.date);
            if (!isNaN(d.getTime())) {
                const mm = String(d.getMonth() + 1).padStart(2, '0');
                const dd = String(d.getDate()).padStart(2, '0');
                const yyyy = d.getFullYear();
                dateStr = `${mm}/${dd}/${yyyy}`;
            }
        } catch (e) {
            console.warn("Date parsing error", e);
        }

        // Return array of cell objects
        return [
            { v: item.code, t: 's' }, // A
            { f: `IFERROR(VLOOKUP(VALUE(A${rowNum}),'https://d.docs.live.net/1AB7B71488C8E3CA/[Stock.xlsx]Precios'!$D$1:$E$10496,2,0),A${rowNum})` }, // B
            { f: `VLOOKUP(VALUE(B${rowNum}),'https://d.docs.live.net/1AB7B71488C8E3CA/[Stock.xlsx]Ventas'!$A$3:$B$12370,2,0)` }, // C
            { f: `VLOOKUP(VALUE(B${rowNum}),'https://d.docs.live.net/1AB7B71488C8E3CA/[Stock.xlsx]Ventas'!$A$3:$E$12367,5,0)` }, // D
            { v: dateStr, t: 's' }, // E
            { v: item.description || '', t: 's' } // F
        ];
    });

    // 3. Create worksheet
    const worksheetData = [headers, ...rows];

    // We need to construct the sheet manually to ensure formulas are preserved if we use simple array of arrays with objects
    // XLSX.utils.aoa_to_sheet handles simple values well, but for objects with 'f' keys, it should work if we pass the object directly.
    // However, aoa_to_sheet expects values, let's verify if it handles cell objects in the array.
    // Documentation says: "If the cell is an object, it is used as the cell object."

    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

    // 4. Auto-adjust column widths
    const colWidths = [
        { wch: 15 }, // Code
        { wch: 20 }, // Formula 1
        { wch: 40 }, // Formula 2 (Desc)
        { wch: 15 }, // Formula 3 (Price)
        { wch: 15 }, // Date
        { wch: 40 }  // Desc Imagen
    ];
    worksheet['!cols'] = colWidths;

    // 5. Create workbook and add sheet
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Ventas");

    // 6. Generate descriptive filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `Ventas_Motolandia_${timestamp}.xlsx`;

    // 7. Write file
    XLSX.writeFile(workbook, filename);
};
