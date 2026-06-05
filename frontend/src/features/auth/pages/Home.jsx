import React, { useEffect, useState } from 'react'
import useAuth from '../hooks/useAuth'

const Home = () => {
    const { handleGetUser } = useAuth()
    const [ users, setUsers ] = useState(null)

    useEffect(() => {
        const getUser = async () => {
            const userData = await handleGetUser()
            setUsers(userData)
        }
        getUser()
    }, [ ])

    return (
        <div>
            <h1>Home</h1>
            <h2>Users</h2>
            {users ? (
                <ul>
                    {users.map((user) => (
                        <li key={user._id}>{user.name} - {user.email}</li>
                    ))}
                </ul>
            ) : (
                <p>Loading users...</p>
            )}
        </div>
    )
}

export default Home