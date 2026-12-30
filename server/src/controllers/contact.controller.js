import mongoose from "mongoose"
import Contact from "../models/contact.model.js" // adjust to your path

const STATUSES = ["Pending", "Replied"]
const EDITABLE_FIELDS = ["name", "mobile", "email", "query", "status"]
const MAX_LIMIT = 100

// Treat user input as plain text inside a regex
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const handleError = (res, error) => {
    if (error.name === "ValidationError" || error.name === "CastError") {
        return res.status(400).json({ success: false, message: error.message })
    }
    console.error(error)
    return res.status(500).json({ success: false, message: "Internal server error" })
}

// POST /  (public)
export const createContact = async (req, res) => {
    try {
        // Pick fields one by one so a visitor cannot set status
        const { name, mobile, email, query } = req.body ?? {}

        if (!name?.toString().trim() || !mobile?.toString().trim() || !query?.toString().trim()) {
            return res.status(400).json({
                success: false,
                message: "Name, mobile and query are required",
            })
        }

        const contact = await Contact.create({ name, mobile, email, query })

        return res.status(201).json({
            success: true,
            message: "Your query has been submitted",
            data: contact,
        })
    } catch (error) {
        return handleError(res, error)
    }
}

// GET /:page/:limit?search=rahul&status=Pending  (admin)
export const getContact = async (req, res) => {
    try {
        const page = Number(req.params.page)
        const limit = Number(req.params.limit)

        if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1 || limit > MAX_LIMIT) {
            return res.status(400).json({
                success: false,
                message: `Page must be 1 or more, limit must be between 1 and ${MAX_LIMIT}`,
            })
        }

        const { search, status } = req.query
        const filter = {}

        if (status) {
            if (!STATUSES.includes(status)) {
                return res.status(400).json({ success: false, message: "Invalid status" })
            }
            filter.status = status
        }

        if (typeof search === "string" && search.trim()) {
            const regex = new RegExp(escapeRegex(search.trim()), "i")
            filter.$or = [{ name: regex }, { mobile: regex }, { email: regex }, { query: regex }]
        }

        const [contacts, totalRecords] = await Promise.all([
            Contact.find(filter)
                .sort({ createdAt: -1, _id: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),
            Contact.countDocuments(filter),
        ])

        return res.status(200).json({
            success: true,
            page,
            limit,
            totalRecords,
            totalPages: Math.ceil(totalRecords / limit),
            data: contacts,
        })
    } catch (error) {
        return handleError(res, error)
    }
}

// GET /:id  (admin)
export const getContactById = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: "Invalid contact id" })
        }

        const contact = await Contact.findById(id).lean()

        if (!contact) {
            return res.status(404).json({ success: false, message: "Contact not found" })
        }

        return res.status(200).json({ success: true, data: contact })
    } catch (error) {
        return handleError(res, error)
    }
}

// PATCH /:id  (admin)
export const editContact = async (req, res) => {
    try {
        const { id } = req.params

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: "Invalid contact id" })
        }

        const updates = {}
        for (const field of EDITABLE_FIELDS) {
            if (req.body?.[field] !== undefined) updates[field] = req.body[field]
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ success: false, message: "Nothing to update" })
        }

        const contact = await Contact.findByIdAndUpdate(
            id,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        ).lean()

        if (!contact) {
            return res.status(404).json({ success: false, message: "Contact not found" })
        }

        return res.status(200).json({ success: true, message: "Contact updated", data: contact })
    } catch (error) {
        return handleError(res, error)
    }
}