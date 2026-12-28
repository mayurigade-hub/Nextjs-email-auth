import { connectToDatabase } from "@/dbConfig/dbConfig";
import { NextResponse, NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import User from "@/models/userModel";
import { sendEmail } from "@/helpers/mailer";

export async function POST(request: NextRequest) {
    try {
        await connectToDatabase();
        const reqBody = await request.json();
        const { username, email, password } = reqBody;
        const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

        if (typeof username !== "string" || !username.trim() || !normalizedEmail || typeof password !== "string" || !password) {
            return NextResponse.json({ message: "Username, email, and password are required" }, { status: 400 });
        }

        // Check if the user already exists
        const existingUser = await User.findOne({ email: normalizedEmail });
        if (existingUser) {
            const passwordMatches = await bcrypt.compare(password, existingUser.password);
            if (!existingUser.isVerified && passwordMatches) {
                try {
                    await sendEmail({
                        email: normalizedEmail,
                        emailType: "VERIFY",
                        userId: existingUser._id.toString(),
                        siteUrl: request.nextUrl.origin,
                    });
                    return NextResponse.json({
                        message: "Verification email sent",
                        success: true,
                    });
                } catch (error) {
                    console.error("Verification email retry failed:", error);
                    return NextResponse.json(
                        { message: "Could not send the verification email. Check the Mailtrap SMTP settings and try again." },
                        { status: 502 },
                    );
                }
            }
            return NextResponse.json({ message: "User already exists" }, { status: 400 });
        }

        // Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create the new user
        const newUser = new User({
            username: username.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        const savedUser = await newUser.save();

        try {
            await sendEmail({
                email: normalizedEmail,
                emailType: "VERIFY",
                userId: savedUser._id.toString(),
                siteUrl: request.nextUrl.origin,
            });
        } catch (error) {
            console.error("Verification email failed:", error);
            return NextResponse.json(
                { message: "Could not send the verification email. Check the Mailtrap SMTP settings and try again." },
                { status: 502 },
            );
        }

        return NextResponse.json({ 
            message: "User created successfully",
            success: true,
        });

    } catch (error) {
        console.error("Signup failed:", error);
        return NextResponse.json({ message: "Unable to create the account right now" }, { status: 500 });
    }
}
