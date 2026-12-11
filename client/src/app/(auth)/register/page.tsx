import axios from 'axios'
import React, { useState, type ChangeEvent } from 'react'

const page = () => {

    interface formValues {
        username: String,
        password: String,
        email: String,
        role: String
    }

    const [FormData, setFormData] = useState<formValues>({
        username: "",
        password: "",
        email: "",
        role: ""
    })

    const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        setFormData((prev) => ({ ...prev, [name]: value }));
    }

    const handleSubmit = async (e:any) => {
        e.preventDefault();

        const res = await axios.post("")
    }
    return (
        <div>

        </div>
    )
}

export default page