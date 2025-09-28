import axios from 'axios'

export const http = axios.create({
  baseURL: import.meta.env.VITE_API,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json'
  }
})
