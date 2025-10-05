'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../lib/axios'

type User = {
    name: string
    email: string
    role?: string
    sub: string
}

type AuthContextValue = {
    user: User | null
    setUser: (u: User | null) => void
    loading: boolean
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let mounted = true

        ;(async () => {
            try {
                const resp = await api.get('/auth/me', { withCredentials: true })
                if (mounted && resp?.data) {
                    setUser(resp.data)
                }
            } catch (err) {
            } finally {
                if (mounted) setLoading(false)
            }
        })()

        return () => {
            mounted = false
        }
    }, [])

    return (
        <AuthContext.Provider value={{ user, setUser, loading }}>{children}</AuthContext.Provider>
    )
}
