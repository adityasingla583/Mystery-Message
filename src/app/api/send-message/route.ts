import UserModel, { Message } from "@/model/User";
import dbConnect from "@/lib/dbConnect";
import { messageSchema } from "@/schemas/messageSchema";

export async function POST(request: Request) {
    try {
        await dbConnect();

        const { username, content } = await request.json();
        if (!username || typeof username !== "string") {
            return Response.json(
                { success: false, message: "Username is required" },
                { status: 400 }
            );
        }

        const parsed = messageSchema.safeParse({ content });
        if (!parsed.success) {
            return Response.json(
                {
                    success: false,
                    message: parsed.error.issues[0]?.message || "Invalid message content",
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

        if (!user.isAcceptingMessage) {
            return Response.json(
                { success: false, message: "User is not accepting messages" },
                { status: 403 }
            );
        }

        const newMessage = { content: parsed.data.content, createdAt: new Date() };
        user.messages.push(newMessage as Message);
        await user.save();

        return Response.json(
            { success: true, message: "Message sent successfully" },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error in send-message", error);
        return Response.json(
            { success: false, message: "Internal Server Error" },
            { status: 500 }
        );
    }
}