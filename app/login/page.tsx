"use client";
import Link from "next/link";
import React from "react";
import { useRouter } from "next/navigation";
import axios from "axios";

export default function Login() {
    const router = useRouter();
    const [user, setUser] = React.useState({
        email: "",
        password: "",
    });

    const [loading, setLoading] = React.useState(false);
    const [message, setMessage] = React.useState("");
    const buttonDisabled = !user.email.trim() || !user.password;

    const onLogin = async () => { 
        try {
            setLoading(true);
            setMessage("");
            const response = await axios.post("/api/users/login", user);
            if(response.data.success) {
                router.push("/profile");
            }
        } catch (error) {
            setMessage(axios.isAxiosError(error)
                ? error.response?.data?.message ?? "Login failed. Please try again."
                : "Login failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="flex flex-col items-center justify-center min-h-screen py-2">
            <h1 className="text-2xl font-bold mb-4">{loading ? "Logging in..." : "Login"}</h1>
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
            <button className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50" onClick={onLogin} disabled={buttonDisabled || loading}>{loading ? "Logging in..." : "Login"}</button>
            {message && <p role="status" className="mt-3 max-w-sm text-center">{message}</p>}
            <Link href="/signup">Don&apos;t have an account? Signup</Link>
        </div>
    )
}
