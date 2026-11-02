import multer from "multer";

const uploadExcel = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
    },
    fileFilter: (_req, file, callback) => {
        const allowedMimeType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

        if (file.mimetype !== allowedMimeType) {
            return callback(new Error("File harus berformat .xlsx"));
        }

        callback(null, true);
    },
});

export default uploadExcel;