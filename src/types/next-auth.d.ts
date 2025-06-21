import 'next-auth'
import { DefaultSession } from 'next-auth';


declare module 'next-auth' {
    interface User{
        _id?:string;
        isVerified:boolean;
        isAcceptingMessages:boolean;
        username?: string;
    }//This allows you to return a full custom user object from your database.

    interface Session{
        user:{
            _id?:string;
            isVerified:boolean;
            isAcceptingMessages:boolean;
            username?: string;
        } & DefaultSession['user']//merging with default properties of user like name, email, etc..
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        _id?:string;
        isVerified:boolean;
        isAcceptingMessages:boolean;
        username?: string;
    }
}