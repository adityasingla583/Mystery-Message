import crypto from "crypto";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import bcrypt from "bcryptjs";
import { sendVerificationEmail } from "@/helpers/sendVerificationEmail";
import { signUpSchema } from "@/schemas/signUpSchema";

export async function POST(request: Request) {
    try {
        await dbConnect();

        const body = await request.json();
        const parsed = signUpSchema.safeParse(body);
        if (!parsed.success) {
            const errors = parsed.error.issues.map((issue) => issue.message);
            return Response.json(
                { success: false, message: errors.join(", ") },
                { status: 400 }
            );
        }

        const { username, email, password } = parsed.data;

        const existingUserVerifiedByUsername = await UserModel.findOne({
            username,
            isVerified: true,
        });
        if (existingUserVerifiedByUsername) {
            return Response.json(
                { success: false, message: "Username is already taken" },
                { status: 400 }
            );
        }

        const existingUserByEmail = await UserModel.findOne({ email });
        const verifycode = crypto.randomInt(100000, 1000000).toString();
        const expiryDate = new Date(Date.now() + 3600000);

        // Ensure another unverified record holding this username doesn't trigger a unique index error
        const conflictingUnverifiedByUsername = await UserModel.findOne({
            username,
            isVerified: false,
            ...(existingUserByEmail ? { _id: { $ne: existingUserByEmail._id } } : {}),
        });
        if (conflictingUnverifiedByUsername) {
            if (new Date(conflictingUnverifiedByUsername.verifyCodeExpiry) > new Date()) {
                return Response.json(
                    { success: false, message: "Username is already taken" },
                    { status: 400 }
                );
            }
            await UserModel.deleteOne({ _id: conflictingUnverifiedByUsername._id });
        }

        if (existingUserByEmail) {
            if (existingUserByEmail.isVerified) {
                return Response.json(
                    { success: false, message: "User already exists with this email" },
                    { status: 400 }
                );
            } else {
                const hashedPassword = await bcrypt.hash(password, 10);
                existingUserByEmail.username = username;
                existingUserByEmail.password = hashedPassword;
                existingUserByEmail.verifycode = verifycode;
                existingUserByEmail.verifyCodeExpiry = expiryDate;
                await existingUserByEmail.save();
            }
        } else {
            const hashedPassword = await bcrypt.hash(password, 10);

            const newUser = new UserModel({
                username,
                email,
                password: hashedPassword,
                verifycode,
                verifyCodeExpiry: expiryDate,
                isVerified: false,
                isAcceptingMessage: true,
                messages: [],
            });
            await newUser.save();
        }

        // Send verification email
        const emailResponse = await sendVerificationEmail(email, username, verifycode);

        if (!emailResponse || emailResponse.success === false) {
            const errorMessage = emailResponse?.message || "Failed to send verification email";
            return Response.json({ success: false, message: errorMessage }, { status: 500 });
        }

        return Response.json(
            { success: true, message: "User registered successfully. Please verify your email." },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error registering user", error);
        return Response.json(
            { success: false, message: "Error registering user" },
            { status: 500 }
        );
    }
}