import { useEffect, useRef } from 'react'
import { io, Socket } from 'socket.io-client'
import { useAuthStore } from '../store/authStore'

export const useSocket = (videoId: string | null, onUpdate: (data: any) => void) => {
  const socketRef = useRef<Socket | null>(null)
  const { isAuthenticated } = useAuthStore()

  useEffect(() => {
    if (!videoId || !isAuthenticated) return

    socketRef.current = io(
      import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'
    )

    socketRef.current.emit('join-processing', videoId)

    socketRef.current.on('processing-update', (data) => {
      onUpdate({ type: 'update', ...data })
    })

    socketRef.current.on('processing-complete', (data) => {
      onUpdate({ type: 'complete', ...data })
    })

    socketRef.current.on('processing-error', (data) => {
      onUpdate({ type: 'error', ...data })
    })

    socketRef.current.on('clip-generated', (data) => {
      onUpdate({ type: 'clip', ...data })
    })

    return () => {
      socketRef.current?.disconnect()
    }
  }, [videoId, isAuthenticated])

  return socketRef.current
}