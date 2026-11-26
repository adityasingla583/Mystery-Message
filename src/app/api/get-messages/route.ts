import { getServerSession, User } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import mongoose from "mongoose";

export async function GET() {
    try {
        await dbConnect();

        const session = await getServerSession(authOptions);
        const user: User | undefined = session?.user as User | undefined;
        if (!session || !user?._id || !mongoose.Types.ObjectId.isValid(user._id)) {
            return Response.json(
                { success: false, message: "Not authenticated" },
                { status: 401 }
            );
        }

        const userId = new mongoose.Types.ObjectId(user._id);
        const userResult = await UserModel.aggregate([
            { $match: { _id: userId } },
            { $unwind: { path: "$messages", preserveNullAndEmptyArrays: true } },
            { $sort: { "messages.createdAt": -1 } },
            { $group: { _id: "$_id", messages: { $push: "$messages" } } },
        ]);

        if (!userResult || userResult.length === 0) {
            return Response.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }

        return Response.json(
            {
                success: true,
                messages: userResult[0].messages,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("An unexpected error occurred in get-messages", error);
        return Response.json(
            { success: false, message: "Unexpected error in get-messages" },
            { status: 500 }
        );
    }
}