const express = require("express");

const router = express.Router();

const { signup, login } = require("../controllers/authController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Signup route
router.post("/signup", signup);
// Login route
router.post("/login", login);

// Protected profile route
router.get("/profile", protect, (req, res) => {
    res.status(200).json({
        message: "Protected route accessed successfully",
        user: req.user
    });
});
// Fan-only route
router.get(
    "/fan-dashboard",
    protect,
    authorizeRoles("fan"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome to the Fan Dashboard"
        });
    }
);
// Admin-only route
router.get(
    "/admin-dashboard",
    protect,
    authorizeRoles("admin"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome to the Admin Dashboard"
        });
    }
);
// Export router
module.exports = router;