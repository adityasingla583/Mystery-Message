import { getServerSession, User } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import mongoose from "mongoose";

export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ messageid: string }> }
) {
    try {
        const { messageid: messageId } = await params;
        if (!mongoose.Types.ObjectId.isValid(messageId)) {
            return Response.json(
                { success: false, message: "Invalid message ID" },
                { status: 400 }
            );
        }

        await dbConnect();

        const session = await getServerSession(authOptions);
        const user: User | undefined = session?.user as User | undefined;
        if (!session || !user?._id) {
            return Response.json(
                { success: false, message: "Not authenticated" },
                { status: 401 }
            );
        }

        const updateResult = await UserModel.updateOne(
            { _id: user._id },
            { $pull: { messages: { _id: messageId } } }
        );
        if (updateResult.modifiedCount === 0) {
            return Response.json(
                { success: false, message: "Message not found or already deleted" },
                { status: 404 }
            );
        }

        return Response.json(
            { success: true, message: "Message Deleted" },
            { status: 200 }
        );
    } catch (error) {
        console.error("Error in delete message route", error);
        return Response.json(
            { success: false, message: "Error in delete-message" },
            { status: 500 }
        );
    }
}