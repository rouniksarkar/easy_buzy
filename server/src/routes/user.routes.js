// import express from "express"
// import { activateProfile, getAllProfile, getProfileById, loginUser, logoutUser, registerUser, suspendProfile, updateProfileController } from "../controllers/user.controller.js"
// import authMiddleware from "../middleware/auth.middleware.js"
// import authorize from "../middleware/authorize.middleware.js"

// const route = express.Router()

// route.post("/register",registerUser)

// route.post("/login",loginUser)

// route.post ("/logout",authMiddleware,logoutUser)

// route.put("/profile/:id",authMiddleware,updateProfileController)

// route.get("/profile",authMiddleware,getAllProfile)

// route.get("/profile/:id",authMiddleware,getProfileById)

// route.put("/:id/suspend",authMiddleware,authorize("admin"),suspendProfile)

// route.put("/:id/activate",authMiddleware,authorize("admin"),activateProfile)

// export default route;


import express from "express";
import User from "../models/user.models.js";
import { loginIpLimit, loginLimit, registerLimit } from "../middleware/rateLimit.middleware.js";
import {
    activateProfile,
    getAllProfile,
    getProfileById,
    loginUser,
    logoutUser,
    registerUser,
    suspendProfile,
    updateProfileController
} from "../controllers/user.controller.js";

import authMiddleware from "../middleware/auth.middleware.js";
import authorize from "../middleware/authorize.middleware.js";

const route = express.Router();

route.post("/register", registerLimit, registerUser);
route.post("/login", loginIpLimit, loginLimit, loginUser);

/**
 * @swagger
 * components:
 *   securitySchemes:
 *     cookieAuth:
 *       type: apiKey
 *       in: cookie
 *       name: token
 */

// /**
//  * @swagger
//  * /api/v1/users/register:
//  *   post:
//  *     summary: Register a new user
//  *     description: Registers a new supplier or wholesaler account.
//  *     tags: [User Authentication]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             required:
//  *               - username
//  *               - email
//  *               - password
//  *               - role
//  *             properties:
//  *               username:
//  *                 type: string
//  *                 example: john
//  *               email:
//  *                 type: string
//  *                 format: email
//  *                 example: john@gmail.com
//  *               password:
//  *                 type: string
//  *                 format: password
//  *                 example: Password@123
//  *               role:
//  *                 type: string
//  *                 enum: [supplier, wholesaler]
//  *                 example: supplier
//  *     responses:
//  *       201:
//  *         description: User registered successfully
//  *       400:
//  *         description: All fields are required
//  *       500:
//  *         description: Registration failed
//  */
// route.post("/register", registerUser);

// /**
//  * @swagger
//  * /api/v1/users/login:
//  *   post:
//  *     summary: User login
//  *     description: Authenticates a supplier, wholesaler or admin and sets a JWT cookie.
//  *     tags: [User Authentication]
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             required: [email, password]
//  *             properties:
//  *               email:
//  *                 type: string
//  *                 format: email
//  *                 example: john@gmail.com
//  *               password:
//  *                 type: string
//  *                 format: password
//  *                 example: Password@123
//  *     responses:
//  *       200:
//  *         description: User logged in successfully. JWT token is set in the token cookie.
//  *       400:
//  *         description: Email and password are required
//  *       401:
//  *         description: Invalid password
//  *       404:
//  *         description: User not found
//  *       500:
//  *         description: Login failed
//  */
// route.post("/login", loginUser);

/**
 * @swagger
 * /api/v1/users/logout:
 *   post:
 *     summary: User logout
 *     description: Clears the authentication token cookie.
 *     tags: [User Authentication]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: User logged out successfully
 *       500:
 *         description: Internal server error
 */
route.post("/logout", authMiddleware, logoutUser);

/**
 * @swagger
 * /api/v1/users/profile/{id}:
 *   put:
 *     summary: Update user profile
 *     description: Updates the authenticated user's own profile. Users cannot update another user's profile.
 *     tags: [User Profiles]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB user ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               avatar:
 *                 type: string
 *                 example: https://example.com/avatar.png
 *               organisation:
 *                 type: string
 *                 example: ABC Wholesale
 *               fullName:
 *                 type: string
 *                 example: John Doe
 *               phone:
 *                 type: string
 *                 example: "9876543210"
 *               address:
 *                 type: string
 *                 example: Kolkata, West Bengal
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Unauthorized profile update
 *       500:
 *         description: Failed to update profile
 */
route.put("/profile/:id", authMiddleware, updateProfileController);

/**
 * @swagger
 * /api/v1/users/profile:
 *   get:
 *     summary: Get available user profiles
 *     description: >
 *       Returns profiles based on the authenticated user's role.
 *       Wholesalers see suppliers, suppliers see wholesalers,
 *       and admins see all profiles.
 *     tags: [User Profiles]
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Profiles fetched successfully
 *       500:
 *         description: Failed to fetch profiles
 */
route.get("/profile", authMiddleware, getAllProfile);

/**
 * @swagger
 * /api/v1/users/profile/{id}:
 *   get:
 *     summary: Get user profile by ID
 *     description: >
 *       Users can view their own profile. Admins can view any profile.
 *       Suppliers and wholesalers can view profiles belonging to the opposite role.
 *       Admin profiles are private to non-admin users.
 *     tags: [User Profiles]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB user ID
 *     responses:
 *       200:
 *         description: User profile fetched successfully
 *       403:
 *         description: Access denied to admin profile
 *       404:
 *         description: User not found or access restricted
 */
route.get("/profile/:id", authMiddleware, getProfileById);

/**
 * @swagger
 * /api/v1/users/{id}/suspend:
 *   put:
 *     summary: Suspend user profile
 *     description: Admin only. Suspends a user account by changing its profile status.
 *     tags: [Admin - User Management]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB user ID
 *     responses:
 *       200:
 *         description: Profile suspended successfully
 *       404:
 *         description: User not found
 *       500:
 *         description: Failed to suspend profile
 */
route.put("/:id/suspend", authMiddleware, authorize("admin"), suspendProfile);

/**
 * @swagger
 * /api/v1/users/{id}/activate:
 *   put:
 *     summary: Activate user profile
 *     description: Admin only. Activates a previously suspended user account.
 *     tags: [Admin - User Management]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB user ID
 *     responses:
 *       200:
 *         description: Profile activated successfully
 *       404:
 *         description: User not found
 *       500:
 *         description: Failed to activate profile
 */
route.put("/:id/activate", authMiddleware, authorize("admin"), activateProfile);

route.get("/me", authMiddleware, async (req, res) => {
    const user = await User.findById(req.user.id).select("-password");
    return res.status(200).json({ user });
});

export default route;
