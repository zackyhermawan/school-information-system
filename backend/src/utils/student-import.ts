import ExcelJS from "exceljs";

export const parseStudentExcel = async (buffer: Buffer) => {
    const workbook = new ExcelJS.Workbook();

    await workbook.xlsx.load(buffer);

    const worksheet = workbook.getWorksheet(1);

    if (!worksheet) {
        throw new Error("Sheet tidak ditemukan");
    }

    const headers: string[] = [];

    worksheet.getRow(1).eachCell((cell, colNumber) => {
        headers[colNumber] = String(cell.value ?? "").trim();
    });

    const rows: Record<string, unknown>[] = [];

    worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;

        const data: Record<string, unknown> = {};

        headers.forEach((header, colNumber) => {
            if (!header) return;

            const value = row.getCell(colNumber).value;

            if (value instanceof Date) {
                data[header] = value;
            } else if (
                typeof value === "object" &&
                value !== null &&
                "text" in value
            ) {
                data[header] = value.text;
            } else {
                data[header] = value;
            }
        });

        if (Object.values(data).some(
            value => value !== null && value !== undefined && value !== "",
        )) {
            rows.push(data);
        }
    });

    return rows;
};