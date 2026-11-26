import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import { verifySchema } from "@/schemas/verifySchema";

export async function POST(request: Request) {
    try {
        await dbConnect();

        const { username, code } = await request.json();
        if (!username || typeof username !== "string") {
            return Response.json(
                { success: false, message: "Username is required" },
                { status: 400 }
            );
        }

        const parsed = verifySchema.safeParse({ code });
        if (!parsed.success) {
            return Response.json(
                {
                    success: false,
                    message: parsed.error.issues[0]?.message || "Invalid verification code",
                },
                { status: 400 }
            );
        }

        const decodedUsername = decodeURIComponent(username);
        const user = await UserModel.findOne({ username: decodedUsername });
        if (!user) {
            return Response.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }

        if (user.isVerified) {
            return Response.json(
                { success: true, message: "Account is already verified" },
                { status: 200 }
            );
        }

        const isCodeValid = user.verifycode === parsed.data.code;
        const isCodeNotExpired = new Date(user.verifyCodeExpiry) > new Date();

        if (isCodeValid && isCodeNotExpired) {
            user.isVerified = true;
            await user.save();

            return Response.json(
                { success: true, message: "Account verified successfully" },
                { status: 200 }
            );
        } else if (!isCodeNotExpired) {
            return Response.json(
                {
                    success: false,
                    message: "Verification code has expired. Please sign up again to get a new code.",
                },
                { status: 400 }
            );
        } else {
            return Response.json(
                { success: false, message: "Incorrect verification code" },
                { status: 400 }
            );
        }
    } catch (error) {
        console.error("Error verifying user", error);
        return Response.json(
            { success: false, message: "Error verifying user" },
            { status: 500 }
        );
    }
}