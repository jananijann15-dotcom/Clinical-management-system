import React from 'react'
import { Send, Bot } from 'lucide-react'
import api from '../services/api'

export default function AiAssistantPage() {
  const [messages, setMessages] = React.useState([
    { role: 'assistant', content: 'Hello, I’m Henvora AI. Ask me about schedules, patients, or inventory.' },
  ])
  const [input, setInput] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [conversationId, setConversationId] = React.useState(null)

  const send = async () => {
    const trimmed = input.trim()
    if (!trimmed || loading) return
    const userMsg = { role: 'user', content: trimmed }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)
    try {
      const { data } = await api.post('/ai/groq-chat', { message: userMsg.content, conversation_id: conversationId })
      setConversationId(data.conversation_id)
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply || 'No reply' }])
    } catch (err) {
      const detail = err?.response?.data?.detail
      const status = err?.response?.status
      const message = detail || err.message || 'AI request failed.'
      setMessages((prev) => [...prev, { role: 'assistant', content: status ? `${message} (status ${status})` : message }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto flex h-[560px] max-w-3xl flex-col rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-3 dark:border-slate-800">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
          <Bot className="h-4 w-4" />
        </div>
        <div>
          <h2 className="font-semibold">Henvora Assistant</h2>
          <p className="text-xs text-slate-500">Powered by Groq • Clinical context only</p>
        </div>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-5">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
              msg.role === 'user'
                ? 'ml-auto bg-emerald-700 text-white'
                : 'mr-auto bg-slate-100 dark:bg-slate-800'
            }`}
          >
            {msg.content}
          </div>
        ))}
        {loading && <p className="text-xs text-slate-500">Assistant is typing...</p>}
      </div>
      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send()}
            placeholder="Ask about appointments, patients, or inventory..."
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm dark:border-slate-800"
          />
          <button
            onClick={send}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">{loading ? 'Sending...' : 'Send'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
