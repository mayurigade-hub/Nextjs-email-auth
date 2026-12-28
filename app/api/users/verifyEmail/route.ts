import { connectToDatabase } from "@/dbConfig/dbConfig";
import { NextRequest, NextResponse } from "next/server";
import User from "@/models/userModel";

export async function POST(request: NextRequest) {
    try {
        await connectToDatabase();
        const requestBody = await request.json();
        const { token } = requestBody;

        if (typeof token !== "string" || !token) {
            return NextResponse.json({ message: "Verification token is required" }, { status: 400 });
        }

        const user = await User.findOne({ 
            verificationToken: token,
            verificationTokenExpiry: { $gt: new Date() },
        });

        if (!user) {
            return NextResponse.json({ message: "Invalid or expired token" }, { status: 400 });
        }
        user.isVerified = true;
        user.verificationToken = undefined;
        user.verificationTokenExpiry = undefined;
        await user.save();

        return NextResponse.json({ message: "Email verified successfully" }, { status: 200 });


    } catch (error) {
        console.error("Error verifying email:", error);
        return NextResponse.json({ message: "Unable to verify email right now" }, { status: 500 });
    }
}
