import React, { useState, useEffect } from 'react'
import { Music, Play, Pause, SkipBack, SkipForward, Volume2, Shuffle, Repeat, Heart, Share2, Plus } from 'lucide-react'
import { Track } from '~/types/track'

interface MusicPlayerProps {
  currentTrack: Track
  isPlaying: boolean
  onPlayPause: () => void
  player: Spotify.Player | null
  playlist: Track[]
  currentIndex: number
  onChangeTrack: (newIndex: number) => void
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({
  currentTrack,
  isPlaying,
  onPlayPause,
  player,
  playlist,
  currentIndex,
  onChangeTrack
}) => {
  const [progress, setProgress] = useState(0)
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(75)
  const [isLiked, setIsLiked] = useState(false)
  const [isShuffled, setIsShuffled] = useState(false)
  const [repeatMode, setRepeatMode] = useState<'off' | 'all' | 'one'>('off')

  useEffect(() => {
    if (!player) return

    const updateState = (state: Spotify.PlaybackState) => {
      if (!state) return
      const pos = state.position / 1000
      const dur = state.duration / 1000
      setPosition(pos)
      setDuration(dur)
      setProgress(dur > 0 ? (pos / dur) * 100 : 0)
    }

    player.addListener('player_state_changed', updateState)

    return () => {
      player.removeListener('player_state_changed', updateState)
    }
  }, [player])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isPlaying) {
      interval = setInterval(() => {
        setPosition((prev) => {
          const next = prev + 1
          return next > duration ? duration : next
        })
        setProgress(duration > 0 ? ((position + 1) / duration) * 100 : 0)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isPlaying, duration, position])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleVolumeChange = (newVolume: number) => {
    if (player) {
      player.setVolume(newVolume / 100)
      setVolume(newVolume)
    }
  }

  const handleSkipPrevious = () => {
    if (isShuffled) {
      const randomIndex = Math.floor(Math.random() * playlist.length)
      onChangeTrack(randomIndex)
    } else {
      const newIndex = currentIndex > 0 ? currentIndex - 1 : playlist.length - 1
      onChangeTrack(newIndex)
    }
  }

  const handleSkipNext = () => {
    if (isShuffled) {
      const randomIndex = Math.floor(Math.random() * playlist.length)
      onChangeTrack(randomIndex)
    } else {
      const newIndex = currentIndex < playlist.length - 1 ? currentIndex + 1 : 0
      onChangeTrack(newIndex)
    }
  }

  return (
    <div className='bg-white rounded-2xl p-4 shadow-sm border border-green-100 flex flex-col gap-2'>
      {/* Top row: thumbnail + info + extra buttons */}
      <div className='flex items-center justify-between'>
        {/* Thumbnail + track info */}
        <div className='flex items-center gap-4 min-w-[200px]'>
          <div className='w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg'>
            {currentTrack.image ? (
              <img src={currentTrack.image} alt={currentTrack.name} className='w-full h-full rounded-xl object-cover' />
            ) : (
              <Music className='w-8 h-8 text-white' />
            )}
          </div>
          <div>
            <h3 className='text-sm font-bold text-gray-900'>{currentTrack.name}</h3>
            <p className='text-xs text-gray-600'>{currentTrack.artist}</p>
            <p className='text-xs text-gray-500'>{currentTrack.album}</p>
          </div>
        </div>

        {/* Like / Share / Add */}
        <div className='flex items-center gap-2'>
          <button
            onClick={() => setIsLiked(!isLiked)}
            className={`p-2 rounded-lg transition-colors ${
              isLiked ? 'bg-red-100 text-red-600' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>
          <button className='bg-gray-100 hover:bg-gray-200 text-gray-600 p-2 rounded-lg transition-colors'>
            <Share2 className='w-4 h-4' />
          </button>
          <button className='bg-gray-100 hover:bg-gray-200 text-gray-600 p-2 rounded-lg transition-colors'>
            <Plus className='w-4 h-4' />
          </button>
        </div>
      </div>

      {/* Middle row: playback controls */}
      <div className='flex items-center justify-center gap-4'>
        <button
          onClick={() => setIsShuffled(!isShuffled)}
          className={`p-2 rounded-lg transition-colors ${
            isShuffled ? 'bg-green-100 text-green-600' : 'hover:bg-gray-100 text-gray-600'
          }`}
        >
          <Shuffle className='w-5 h-5' />
        </button>
        <button
          onClick={handleSkipPrevious}
          className='hover:bg-gray-100 text-gray-600 p-2 rounded-lg transition-colors'
        >
          <SkipBack className='w-5 h-5' />
        </button>
        <button
          onClick={onPlayPause}
          className='bg-green-500 hover:bg-green-600 text-white p-3 rounded-full transition-colors'
        >
          {isPlaying ? <Pause className='w-6 h-6' /> : <Play className='w-6 h-6' />}
        </button>
        <button onClick={handleSkipNext} className='hover:bg-gray-100 text-gray-600 p-2 rounded-lg transition-colors'>
          <SkipForward className='w-5 h-5' />
        </button>
        <button
          onClick={() => setRepeatMode(repeatMode === 'off' ? 'all' : repeatMode === 'all' ? 'one' : 'off')}
          className={`p-2 rounded-lg transition-colors ${
            repeatMode !== 'off' ? 'bg-green-100 text-green-600' : 'hover:bg-gray-100 text-gray-600'
          }`}
        >
          <Repeat className='w-5 h-5' />
        </button>
      </div>

      {/* Bottom row: progress + volume */}
      <div className='flex items-center gap-3'>
        <span className='text-xs text-gray-500'>{formatTime(position)}</span>
        <input
          type='range'
          min={0}
          max={duration}
          value={position}
          onChange={(e) => {
            const newPos = Number(e.target.value)
            setPosition(newPos)
            setProgress(duration > 0 ? (newPos / duration) * 100 : 0)
          }}
          onMouseUp={(e) => {
            const newPos = Number((e.target as HTMLInputElement).value)
            if (player) player.seek(newPos * 1000)
          }}
          className='flex-1 h-2 bg-gray-200 rounded-full appearance-none cursor-pointer'
          style={{
            background: `linear-gradient(to right, #22c55e ${progress}%, #e5e7eb ${progress}%)`
          }}
        />
        <span className='text-xs text-gray-500'>{formatTime(duration)}</span>

        {/* Volume */}
        <div className='flex items-center gap-2 min-w-[100px]'>
          <Volume2 className='w-4 h-4 text-gray-600' />
          <input
            type='range'
            min='0'
            max='100'
            value={volume}
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            className='flex-1'
          />
        </div>
      </div>
    </div>
  )
}

export default MusicPlayer
