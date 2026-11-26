'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { toast } from 'sonner'
import axios, { AxiosError } from 'axios'
import { ApiResponse } from '@/types/ApiResponse'
import { messageSchema } from '@/schemas/messageSchema'

const SendMessagePage = () => {
  const params = useParams<{ username: string }>()
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const [suggesting, setSuggesting] = useState(false)
  const [messagesArray, setMessagesArray] = useState<string[]>([])

  const handleSuggest = async () => {
    setSuggesting(true)
    try {
      const messages = await axios.get<Array<string>>('/api/suggest-messages')
      setMessagesArray(messages.data)
    } catch {
      toast.error('Failed to fetch suggestions.')
    } finally {
      setSuggesting(false)
    }
  }

  const handleSend = async () => {
    const parsed = messageSchema.safeParse({ content: content.trim() })
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || 'Please write a valid message.')
      return
    }

    setSending(true)
    try {
      const response = await axios.post<ApiResponse>('/api/send-message', {
        username: params.username,
        content: parsed.data.content,
      })

      if (response.data.success) {
        toast.success('Message sent successfully!')
        setContent('')
      } else {
        toast.error(response.data.message || 'Failed to send message.')
      }
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>
      toast.error(axiosError.response?.data.message || 'An error occurred.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="p-6 mx-auto max-w-xl">
      <h1 className="text-3xl font-bold text-center mb-4">Send Anonymous Message</h1>
      <p className="text-center mb-6 text-muted-foreground">
        To: <span className="font-semibold">@{params.username}</span>
      </p>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={2}
        className="w-full p-4 border rounded-md resize-none outline-none focus:ring-2 focus:ring-gray-300"
        placeholder="Write your anonymous message here..."
        disabled={sending}
      />

      <div className="mt-6 flex justify-center">
        <button
          onClick={handleSend}
          disabled={sending || !content.trim()}
          className="bg-black text-white px-6 py-2 rounded-md hover:bg-gray-800 disabled:opacity-50"
        >
          {sending ? 'Sending...' : 'Send it'}
        </button>
      </div>

      <div className="mt-10">
        <div className="flex justify-center mb-2">
          <button
            onClick={handleSuggest}
            disabled={suggesting}
            className="bg-black text-white px-6 py-2 rounded-md hover:bg-gray-800 disabled:opacity-50"
          >
            {suggesting ? 'Suggesting...' : 'Suggest Messages'}
          </button>
        </div>

        <p className="text-sm text-muted-foreground text-center mb-2">
          Click on any message below to select it.
        </p>

        <div className="space-y-2">
          {messagesArray.length === 0 ? (
            <>
              <div onClick={() => setContent("What's a hobby you admire in others but haven't tried yourself?")} className="cursor-pointer hover:bg-gray-100 p-2 rounded">
                What&apos;s a hobby you admire in others but haven&apos;t tried yourself?
              </div>
              <div onClick={() => setContent("What's a small thing today that made you smile without even thinking about it?")} className="cursor-pointer hover:bg-gray-100 p-2 rounded">
                What&apos;s a small thing today that made you smile without even thinking about it?
              </div>
              <div onClick={() => setContent("If you could instantly understand one truth about the universe, what would you want to know?")} className="cursor-pointer hover:bg-gray-100 p-2 rounded">
                If you could instantly understand one truth about the universe, what would you want to know?
              </div>
            </>
          ) : (
            messagesArray.map((msg, i) => (
              <div
                key={i}
                onClick={() => setContent(msg)}
                className="cursor-pointer hover:bg-gray-100 p-2 rounded"
              >
                {msg}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default SendMessagePage
