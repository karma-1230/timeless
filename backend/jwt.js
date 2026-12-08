// import jwt from "jsonwebtoken";
// import multer from "multer";

// export const verifyUser = (req, res, next) => {
//     const authHeader = req.headers.authorization;
//     const token = authHeader && authHeader.split(" ")[1];
//     if (!token) return res.status(401).json({ message: "Unauthorized" });

//     try {
//         const decoded = jwt.verify(token, process.env.JWT_SECRET);
//         req.user = decoded;
//         next();
//     } catch (err) {
//         res.status(401).json({ message: "Invalid or expired token" });
//     }
// };

// export const verifyAdmin = (req, res, next) => {
//     try {
//         console.log("here")
//         const token = req.headers.authorization?.split(" ")[1];

//         if (!token) return res.status(401).json({ message: "No token provided" });

//         const decoded = jwt.verify(token, process.env.JWT_SECRET);

//         if (decoded.role !== "admin") {
//             return res.status(403).json({ message: "Access denied — Admin only" });
//         }

//         req.user = decoded;
//         next();
//     } catch (error) {
//         return res.status(401).json({ message: "Invalid token" });
//     }
// };


// // Storage engine
// const storage = multer.diskStorage({
//     destination: (req, file, cb) => {
//         cb(null, "uploads/");  // /uploads folder
//     },
//     filename: (req, file, cb) => {
//         cb(null, Date.now() + "-" + file.originalname);
//     }
// });

// // File filter (optional)
// const fileFilter = (req, file, cb) => {
//     if (file.mimetype.startsWith("image/")) cb(null, true);
//     else cb(new Error("Only images allowed"), false);
// };

// export const upload = multer({
//     storage,
//     fileFilter,
// });

import jwt from "jsonwebtoken";
import multer from "multer";

// Verify logged-in user
export const verifyUser = (req, res, next) => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;
        next();

    } catch (err) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

// Verify admin
export const verifyAdmin = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "No token provided"
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        if (decoded.role !== "admin") {
            return res.status(403).json({
                message: "Access denied — Admin only"
            });
        }

        req.user = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid token"
        });
    }
};

// Store uploaded images in memory instead of local disk
const storage = multer.memoryStorage();

// Only allow image files
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only images allowed"), false);
    }
};

// Multer upload middleware
export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 4 * 1024 * 1024 // 4 MB maximum
    }
});
