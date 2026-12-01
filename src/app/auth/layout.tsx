import React, { PropsWithChildren } from 'react'

const AuthLayout = ({children}: PropsWithChildren) => {
    return (
        <div className='bg-gradient-to-br from-white-400 to-blue-400 h-screen flex items-center justify-centerl m-auto'> {children} </div>
    )
}

export default AuthLayout