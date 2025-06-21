'use client'
import React from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import {User} from 'next-auth'
import { Button } from './ui/button'
import { Loader } from 'lucide-react'

const Navbar = () => {

    const {data:session,status} = useSession()
//     if (status === 'loading') {
//   return (
//     <div className="flex justify-center items-center p-4">
//       <Loader className="h-5 w-5 animate-spin" />
//     </div>
//   );
// }
    const user: User = session?.user as User
  return (
    <nav className='p-4 md:p-6 shadow-md'>
        <div className='container mx-auto flex flex-col md:flex-row justify-evenly items-center'>
            <a className='text-xl font-bold mb-4 md:mb-0' href="/">Mystery Message</a>
            {
                session ? (
                    <>
                    <span className='mr-4 font-bold text-shadow-blue-950'>Welcome, {user?.username || user?.email?.split('@')[0]}</span>
                    <Button className='w-full md:w-auto' onClick={()=> signOut()}>Logout</Button>
                    </>
                ) : (
                    <Link href="/sign-in">
                        <Button className='w-full md:w-auto'>Login</Button>
                    </Link>
                )
            }
        </div>
    </nav>
  )
}

export default Navbar
