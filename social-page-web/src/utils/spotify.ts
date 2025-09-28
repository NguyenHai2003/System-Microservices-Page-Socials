import axios from 'axios'

export const spotify = axios.create({
  baseURL: import.meta.env.VITE_SPOTIFY_API,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json'
  }
})
