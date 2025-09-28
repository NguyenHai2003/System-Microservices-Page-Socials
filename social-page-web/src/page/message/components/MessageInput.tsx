import React, { useState, useRef } from 'react'
import { Paperclip, Image, Smile, Mic, Send } from 'lucide-react'

interface MessageInputProps {
  value: string
  onChange: (value: string) => void
  onSend: () => void
}

const MessageInput: React.FC<MessageInputProps> = ({ value, onChange, onSend }) => {
  const [isRecording, setIsRecording] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSend()
    }
  }

  const handleSend = () => {
    if (value.trim()) {
      onSend()
    }
  }

  return (
    <div className='p-4 border-t border-gray-200 bg-white'>
      <div className='flex items-center gap-3'>
        <div className='flex gap-2'>
          <button className='p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 rounded-full transition-colors'>
            <Paperclip size={20} />
          </button>
          <button className='p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 rounded-full transition-colors'>
            <Image size={20} />
          </button>
        </div>

        <div className='flex-1 relative'>
          <input
            ref={inputRef}
            type='text'
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder='Nhập tin nhắn...'
            className='w-full px-4 py-2 pr-12 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'
          />
          <button className='absolute right-2 top-1/2 transform -translate-y-1/2 p-1 text-gray-500 hover:text-blue-500 transition-colors'>
            <Smile size={18} />
          </button>
        </div>

        <div className='flex gap-2'>
          <button
            onClick={() => setIsRecording(!isRecording)}
            className={`p-2 rounded-full transition-colors ${
              isRecording ? 'bg-red-500 text-white' : 'text-gray-500 hover:text-blue-500 hover:bg-blue-50'
            }`}
          >
            <Mic size={20} />
          </button>
          <button
            onClick={handleSend}
            disabled={!value.trim()}
            className='p-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all'
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default MessageInput
