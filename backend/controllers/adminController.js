// import Admin from "../models/Admin.js";
// import Product from "../models/Product.js";
// import bcrypt from "bcryptjs";
// import jwt from "jsonwebtoken";



// // --------------------
// // Add Item with Images
// // --------------------
// export const addItem = async (req, res) => {
//     try {
//         const { title, category, description, price, quantity } = req.body;

//         const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

//         const product = new Product({
//             title,
//             category,
//             description,
//             price: Number(price),
//             quantity: Number(quantity),
//             image: imagePath,
//         });

//         await product.save();
//         res.status(201).json({ message: "Product added successfully", product });
//     } catch (error) {
//         console.error(error);
//         res.status(400).json({ error: error.message });
//     }
// };




// // --------------------
// // Admin Login
// // --------------------
// export const adminLogin = async (req, res) => {
//     const { username, password } = req.body;
//     const admin = await Admin.findOne({ username });
//     if (!admin) return res.status(400).json({ message: "Invalid credentials" });

//     const isMatch = await bcrypt.compare(password, admin.password);
//     if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

//     // Create JWT
//     const token = jwt.sign(
//         { id: admin._id, username: admin.username },
//         process.env.JWT_SECRET,
//         { expiresIn: "1d" } // token valid for 1 day
//     );

//     res.status(200).json({ message: "Admin logged in", token, admin });
// };


// // --------------------
// // View Items
// // --------------------
// export const getItems = async (req, res) => {
//     try {
//         const products = await Product.find();
//         res.status(200).json(products);
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ message: "Server error" });
//     }
// };

// // --------------------
// // Update Item
// // --------------------
// export const updateItem = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const { title, category, description, price, quantity } = req.body;

//         // Find the product first
//         const product = await Product.findById(id);
//         if (!product) return res.status(404).json({ message: "Item not found" });

//         // Update fields
//         product.title = title;
//         product.category = category;
//         product.description = description;
//         product.price = Number(price);
//         product.quantity = Number(quantity);

//         // If new image uploaded, replace it
//         if (req.file) {
//             product.image = `/uploads/${req.file.filename}`;
//         }

//         await product.save();

//         res.status(200).json({ message: "Item updated successfully", product });
//     } catch (err) {
//         console.error(err);
//         res.status(500).json({ message: "Failed to update item", error: err.message });
//     }
// };

// export const deleteProduct = async (req, res) => {
//     try {
//         const { id } = req.params;
//         console.log(id);

//         const deleted = await Product.findByIdAndDelete(id);
//         console.log("not found");

//         if (!deleted) {
//             return res.status(404).json({ message: "Product not found" });
//         }

//         res.status(200).json({ message: "Product deleted" });

//     } catch (err) {
//         res.status(500).json({ message: "Server error" });
//     }
// };

import Admin from "../models/Admin.js";
import Product from "../models/Product.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { put } from "@vercel/blob";

// --------------------
// Upload Image to Vercel Blob
// --------------------
const uploadImageToBlob = async (file) => {
    if (!file) {
        return null;
    }

    const fileName = `${Date.now()}-${file.originalname}`;

    const blob = await put(
        fileName,
        file.buffer,
        {
            access: "public",
            addRandomSuffix: true,
            contentType: file.mimetype,
        }
    );

    return blob.url;
};

// --------------------
// Add Item with Image
// --------------------
export const addItem = async (req, res) => {
    try {
        const {
            title,
            category,
            description,
            price,
            quantity
        } = req.body;

        // Upload image to Vercel Blob
        const imageUrl = await uploadImageToBlob(req.file);

        const product = new Product({
            title,
            category,
            description,
            price: Number(price),
            quantity: Number(quantity),
            image: imageUrl,
        });

        await product.save();

        res.status(201).json({
            message: "Product added successfully",
            product
        });

    } catch (error) {
        console.error("Add item error:", error);

        res.status(400).json({
            error: error.message
        });
    }
};

// --------------------
// Admin Login
// --------------------
export const adminLogin = async (req, res) => {
    try {
        const { username, password } = req.body;

        const admin = await Admin.findOne({ username });

        if (!admin) {
            return res.status(400).json({
                message: "Invalid credentials"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid credentials"
            });
        }

        // Create JWT
        const token = jwt.sign(
            {
                id: admin._id,
                username: admin.username,
                role: "admin"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.status(200).json({
            message: "Admin logged in",
            token,
            admin
        });

    } catch (error) {
        console.error("Admin login error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

// --------------------
// View Items
// --------------------
export const getItems = async (req, res) => {
    try {
        const products = await Product.find();

        res.status(200).json(products);

    } catch (err) {
        console.error(err);

        res.status(500).json({
            message: "Server error"
        });
    }
};

// --------------------
// Update Item
// --------------------
export const updateItem = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            category,
            description,
            price,
            quantity
        } = req.body;

        // Find existing product
        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        // Update product fields
        product.title = title;
        product.category = category;
        product.description = description;
        product.price = Number(price);
        product.quantity = Number(quantity);

        // If a new image was uploaded, upload it to Blob
        if (req.file) {
            const imageUrl = await uploadImageToBlob(req.file);

            product.image = imageUrl;
        }

        await product.save();

        res.status(200).json({
            message: "Item updated successfully",
            product
        });

    } catch (err) {
        console.error("Update item error:", err);

        res.status(500).json({
            message: "Failed to update item",
            error: err.message
        });
    }
};

// --------------------
// Delete Product
// --------------------
export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await Product.findByIdAndDelete(id);

        if (!deleted) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.status(200).json({
            message: "Product deleted"
        });

    } catch (err) {
        console.error("Delete product error:", err);

        res.status(500).json({
            message: "Server error"
        });
    }
};
