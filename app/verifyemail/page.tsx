"use client";

import axios from "axios";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={<VerificationMessage message="Loading verification link..." />}>
            <VerifyEmailContent />
        </Suspense>
    );
}

function VerifyEmailContent() {
    const token = useSearchParams().get("token");
    const [status, setStatus] = useState<"loading" | "verified" | "error">("loading");
    const [errorMessage, setErrorMessage] = useState("");
    const started = useRef(false);

    useEffect(() => {
        if (!token || started.current) return;
        started.current = true;

        axios.post("/api/users/verifyEmail", { token })
            .then(() => setStatus("verified"))
            .catch((error) => {
                setErrorMessage(axios.isAxiosError(error)
                    ? error.response?.data?.message ?? "This verification link is invalid or expired."
                    : "This verification link is invalid or expired.");
                setStatus("error");
            });
    }, [token]);

    if (!token) {
        return <VerificationMessage message="This verification link is missing its token." />;
    }

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
            <h1 className="text-2xl font-bold">Email verification</h1>
            <p role="status">{status === "loading" ? "Verifying your email..." : status === "verified" ? "Your email has been verified. You can log in now." : errorMessage}</p>
            {status === "verified" && (
                <Link className="rounded bg-blue-500 px-4 py-2 font-bold text-white hover:bg-blue-700" href="/login">
                    Go to login
                </Link>
            )}
        </main>
    );
}

function VerificationMessage({ message }: { message: string }) {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
            <h1 className="text-2xl font-bold">Email verification</h1>
            <p role="status">{message}</p>
        </main>
    );
}
