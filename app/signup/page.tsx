"use client";
import Link from "next/link";
import React from "react";
import axios from "axios";

export default function Signup() {
    const [user, setUser] = React.useState({
        username: "",
        email: "",
        password: "",
    });

    const [loading, setLoading] = React.useState(false);
    const [message, setMessage] = React.useState("");
    const buttonDisabled = !user.username.trim() || !user.email.trim() || !user.password;

    const onSignup = async () => {   
        try {
            setLoading(true);
            setMessage("");
            const response = await axios.post("/api/users/signup", user);
            if(response.data.success) {
                setMessage("Verification email sent. Open your Mailtrap inbox and click the link in the message.");
            }
        } catch (error) {
            setMessage(axios.isAxiosError(error)
                ? error.response?.data?.message ?? "Signup failed. Please try again."
                : "Signup failed. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2">
            <h1 className="text-2xl font-bold mb-4">{loading ? "Loading..." : "Signup"}</h1>
            <input className="mb-2 px-4 py-2 border rounded"
                type="text"
                placeholder="Username"
                value={user.username}
                onChange={(e) => setUser({ ...user, username: e.target.value })}
            />
            <input className="mb-2 px-4 py-2 border rounded"
                type="email"
                placeholder="Email"
                value={user.email}
                onChange={(e) => setUser({ ...user, email: e.target.value })}
            />
            <input className="mb-2 px-4 py-2 border rounded"
                type="password"
                placeholder="Password"
                value={user.password}
                onChange={(e) => setUser({ ...user, password: e.target.value })}
            />
            <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50" onClick={onSignup} disabled={buttonDisabled || loading}>{loading ? "Signing up..." : "Signup"}</button>
            {message && <p role="status" className="mt-3 max-w-sm text-center">{message}</p>}
            <Link href="/login">Already have an account? Login</Link>
        </div>
    )
}
