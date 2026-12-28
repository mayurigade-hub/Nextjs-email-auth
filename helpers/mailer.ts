import nodemailer from 'nodemailer';
import bcrypt from 'bcryptjs';
import User from "@/models/userModel";

type EmailType = "VERIFY" | "RESET";

export const sendEmail = async ({
    email,
    emailType,
    userId,
    siteUrl,
}: {
    email: string;
    emailType: EmailType;
    userId: string;
    siteUrl: string;
}) => {
    const hashedToken = await bcrypt.hash(userId, 10);
    const tokenExpiry = new Date(Date.now() + 60 * 60 * 1000);

    if (emailType === "VERIFY") {
        await User.findByIdAndUpdate(userId, {
            verificationToken: hashedToken,
            verificationTokenExpiry: tokenExpiry,
        });
    } else {
        await User.findByIdAndUpdate(userId, {
            forgotPasswordToken: hashedToken,
            forgotPasswordTokenExpiry: tokenExpiry,
        });
    }

    const mailtrapUser = process.env.MAILTRAP_USER;
    const mailtrapPassword = process.env.MAILTRAP_PASS;
    if (!mailtrapUser || !mailtrapPassword) {
        throw new Error("MAILTRAP_USER and MAILTRAP_PASS must be configured");
    }

    const transport = nodemailer.createTransport({
        host: process.env.MAILTRAP_HOST || "sandbox.smtp.mailtrap.io",
        port: Number(process.env.MAILTRAP_PORT || 2525),
        auth: { user: mailtrapUser, pass: mailtrapPassword },
    });

    const verifyUrl = new URL("/verifyemail", siteUrl);
    verifyUrl.searchParams.set("token", hashedToken);

    await transport.sendMail({
        from: "mayuri@gmail.com",
        to: email,
        subject: emailType === "VERIFY" ? "Verify your email" : "Reset your password",
        html: `<p>Click <a href="${verifyUrl.toString()}">here</a> to ${emailType === "VERIFY" ? "verify your email" : "reset your password"}</p>`,
    });
};
