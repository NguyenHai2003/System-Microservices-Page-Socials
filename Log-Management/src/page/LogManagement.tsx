import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import {
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Info,
  AlertTriangle,
  Bug,
  Server,
  Calendar,
  Hash,
  MessageSquare,
  LogOut
} from 'lucide-react'

interface Log {
  logId: number
  serviceName: string
  logLevel: string
  message: string
  timestamp: string
}

interface PageResponse {
  content: Log[]
  totalPages: number
  totalElements: number
  number: number
  size: number
}

interface StatsResponse {
  ERROR: number
  WARN: number
  INFO: number
  DEBUG: number
}

const LogManagement: React.FC = () => {
  const [logs, setLogs] = useState<Log[]>([])
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [totalElements, setTotalElements] = useState(0)
  const [serviceName, setServiceName] = useState('')
  const [logLevel, setLogLevel] = useState('')
  const [keyword, setKeyword] = useState('')
  const [sort] = useState('timestamp,desc')
  const [stats, setStats] = useState<StatsResponse>({ ERROR: 0, WARN: 0, INFO: 0, DEBUG: 0 })
  const [loading, setLoading] = useState(false)
  const [statsLoading, setStatsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const [stompClient, setStompClient] = useState<Client | null>(null)
  const [expandedLogId, setExpandedLogId] = useState<number | null>(null)

  const services = [
    'api-gateway',
    'user-service',
    'post-service',
    'notification-service',
    'search-service',
    'message-service',
    'presence-service',
    'trending-service',
    'log-service'
  ]

  // Khởi tạo và kết nối WebSocket
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setError('Bạn cần đăng nhập để xem logs.')
      navigate('/login')
      return
    }

    console.log(token)
    const socket = new SockJS('http://localhost:8085/ws-logs')
    const client = new Client({
      webSocketFactory: () => socket,
      connectHeaders: { Authorization: `Bearer ${token}` },
      onConnect: () => {
        console.log('Connected to WebSocket')
        client.subscribe('/topic/logs', (message) => {
          const newLog: Log = JSON.parse(message.body)
          // Cập nhật danh sách logs theo thời gian t hực
          setLogs((prevLogs) => {
            const updatedLogs = [newLog, ...prevLogs].slice(0, 20) // Giới hạn tối đa 20 logs
            return updatedLogs
          })
          // Cập nhật stats
          setStats((prevStats) => ({
            ...prevStats,
            [newLog.logLevel]: (prevStats[newLog.logLevel as keyof StatsResponse] || 0) + 1
          }))
        })
      },
      onStompError: (frame) => {
        console.error('WebSocket error:', frame)
        setError('Không thể kết nối WebSocket. Vui lòng thử lại.')
      },
      onWebSocketClose: () => {
        console.log('WebSocket closed')
      }
    })

    client.activate()
    setStompClient(client)

    // Cleanup khi component unmount
    return () => {
      if (client.active) {
        client.deactivate()
      }
    }
  }, [navigate])

  const fetchLogs = useCallback(
    async (currentPage: number) => {
      setLoading(true)
      setError(null)

      const token = localStorage.getItem('token')
      if (!token) {
        setError('Bạn cần đăng nhập để xem logs.')
        setLoading(false)
        navigate('/login')
        return
      }

      try {
        const response = await axios.get<PageResponse>('http://localhost:8080/logs', {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            serviceName: serviceName || undefined,
            logLevel: logLevel || undefined,
            keyword: keyword || undefined,
            page: currentPage,
            size: 20,
            sort
          }
        })
        setLogs(response.data.content)
        setTotalPages(response.data.totalPages)
        setTotalElements(response.data.totalElements)
      } catch (err: any) {
        if (err.response?.status === 401) {
          setError('Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.')
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          navigate('/login')
        } else {
          console.error('Error fetching logs:', err)
          setError('Không thể tải logs. Vui lòng thử lại.')
        }
      } finally {
        setLoading(false)
      }
    },
    [serviceName, logLevel, keyword, sort, navigate]
  )

  const fetchStats = useCallback(async () => {
    setStatsLoading(true)
    const token = localStorage.getItem('token')
    if (!token) return

    try {
      const response = await axios.get<StatsResponse>('http://localhost:8080/logs/stats', {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          serviceName: serviceName || undefined,
          logLevel: logLevel || undefined,
          keyword: keyword || undefined
        }
      })
      setStats(response.data)
    } catch (err) {
      console.error('Error fetching stats:', err)
    } finally {
      setStatsLoading(false)
    }
  }, [serviceName, logLevel, keyword])

  useEffect(() => {
    fetchLogs(0)
    fetchStats()
  }, [fetchLogs, fetchStats])

  const handleSearch = () => {
    setPage(0)
    fetchLogs(0)
    fetchStats()
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    fetchLogs(newPage)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  const toggleExpandLog = (logId: number) => {
    setExpandedLogId((prev) => (prev === logId ? null : logId))
  }

  const getLogLevelIcon = (level: string) => {
    switch (level) {
      case 'ERROR':
        return <AlertCircle className='w-4 h-4' />
      case 'WARN':
        return <AlertTriangle className='w-4 h-4' />
      case 'INFO':
        return <Info className='w-4 h-4' />
      case 'DEBUG':
        return <Bug className='w-4 h-4' />
      default:
        return <Info className='w-4 h-4' />
    }
  }

  const getLogLevelStyle = (level: string) => {
    switch (level) {
      case 'ERROR':
        return 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-md'
      case 'WARN':
        return 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md'
      case 'INFO':
        return 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md'
      case 'DEBUG':
        return 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md'
      default:
        return 'bg-gradient-to-r from-gray-500 to-gray-600 text-white shadow-md'
    }
  }

  const getRowBorderStyle = (level: string) => {
    switch (level) {
      case 'ERROR':
        return 'border-l-4 border-red-500 bg-red-50 hover:bg-red-100'
      case 'WARN':
        return 'border-l-4 border-amber-500 bg-amber-50 hover:bg-amber-100'
      case 'INFO':
        return 'border-l-4 border-blue-500 bg-blue-50 hover:bg-blue-100'
      case 'DEBUG':
        return 'border-l-4 border-green-500 bg-green-50 hover:bg-green-100'
      default:
        return 'border-l-4 border-gray-500 bg-gray-50 hover:bg-gray-100'
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return {
      date: date.toLocaleDateString('vi-VN'),
      time: date.toLocaleTimeString('vi-VN', { hour12: false })
    }
  }

  const getServiceBadgeColor = (serviceName: string) => {
    const colors = [
      'bg-emerald-100 text-emerald-800 border-emerald-200',
      'bg-cyan-100 text-cyan-800 border-cyan-200',
      'bg-pink-100 text-pink-800 border-pink-200',
      'bg-indigo-100 text-indigo-800 border-indigo-200',
      'bg-green-100 text-green-800 border-green-200',
      'bg-orange-100 text-orange-800 border-orange-200'
    ]
    const hash = serviceName.split('').reduce((a, b) => a + b.charCodeAt(0), 0)
    return colors[hash % colors.length]
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100'>
      <div className='max-w-7xl mx-auto p-6'>
        {/* Header */}
        <div className='mb-8 flex justify-between items-center'>
          <div>
            <h1 className='text-4xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-2'>
              Log Management Dashboard
            </h1>
            <p className='text-slate-600'>Quản lý và theo dõi logs hệ thống theo thời gian thực</p>
          </div>
          <button
            onClick={handleLogout}
            className='flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-200'
          >
            <LogOut className='w-4 h-4 mr-2' />
            Đăng xuất
          </button>
        </div>

        {/* Stats Cards */}
        <div className='grid grid-cols-1 md:grid-cols-4 gap-4 mb-8'>
          {['ERROR', 'WARN', 'INFO', 'DEBUG'].map((level) => (
            <div
              key={level}
              className={`rounded-xl shadow-lg p-6 border ${
                level === 'ERROR'
                  ? 'bg-gradient-to-br from-red-50 to-red-100 border-red-200'
                  : level === 'WARN'
                    ? 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200'
                    : level === 'INFO'
                      ? 'bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200'
                      : 'bg-gradient-to-br from-green-50 to-green-100 border-green-200'
              }`}
            >
              <div className='flex items-center justify-between'>
                <div>
                  <p className={`text-${level.toLowerCase()}-600 text-sm font-medium`}>{level}</p>
                  <p className={`text-2xl font-bold text-${level.toLowerCase()}-700`}>
                    {statsLoading ? <span className='animate-pulse'>...</span> : stats[level as keyof StatsResponse]}
                  </p>
                </div>
                <div className={`bg-${level.toLowerCase()}-100 p-3 rounded-full`}>{getLogLevelIcon(level)}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filter Section */}
        <div className='bg-white rounded-xl shadow-lg p-6 mb-8 border border-slate-200'>
          <div className='flex items-center mb-4'>
            <Filter className='w-5 h-5 text-slate-600 mr-2' />
            <h2 className='text-lg font-semibold text-slate-800'>Bộ lọc tìm kiếm</h2>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
            <div className='space-y-2'>
              <label className='text-sm font-medium text-slate-700 flex items-center'>
                <Server className='w-4 h-4 mr-2' />
                Tên Service
              </label>
              <select
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                className='w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-slate-50 hover:bg-white'
              >
                <option value=''>Tất cả services</option>
                {services.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium text-slate-700'>Mức độ Log</label>
              <select
                value={logLevel}
                onChange={(e) => setLogLevel(e.target.value)}
                className='w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-slate-50 hover:bg-white'
              >
                <option value=''>Tất cả mức độ</option>
                <option value='ERROR'>🔴 ERROR</option>
                <option value='WARN'>🟡 WARN</option>
                <option value='INFO'>🔵 INFO</option>
                <option value='DEBUG'>🟢 DEBUG</option>
              </select>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-medium text-slate-700 flex items-center'>
                <Search className='w-4 h-4 mr-2' />
                Từ khóa
              </label>
              <input
                type='text'
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className='w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-slate-50 hover:bg-white'
                placeholder='Tìm kiếm trong message...'
              />
            </div>
          </div>

          {/* Search Button */}
          <div className='mt-6 flex justify-end'>
            <button
              onClick={handleSearch}
              className='flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200'
            >
              <Search className='w-4 h-4 mr-2' />
              Tìm kiếm
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className='mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg flex items-center'>
            <AlertCircle className='w-5 h-5 mr-2' />
            <span>{error}</span>
          </div>
        )}

        {/* Table */}
        <div className='bg-white rounded-xl shadow-lg overflow-hidden border border-slate-200'>
          <div className='overflow-x-auto'>
            <table className='min-w-full'>
              <thead>
                <tr className='bg-gradient-to-r from-slate-100 to-slate-200 border-b border-slate-300'>
                  <th className='px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider'>
                    <div className='flex items-center'>
                      <Hash className='w-4 h-4 mr-2' />
                      Log ID
                    </div>
                  </th>
                  <th className='px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider'>
                    <div className='flex items-center'>
                      <Server className='w-4 h-4 mr-2' />
                      Service
                    </div>
                  </th>
                  <th className='px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider'>
                    Mức độ
                  </th>
                  <th className='px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider'>
                    <div className='flex items-center'>
                      <MessageSquare className='w-4 h-4 mr-2' />
                      Nội dung
                    </div>
                  </th>
                  <th className='px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider'>
                    <div className='flex items-center'>
                      <Calendar className='w-4 h-4 mr-2' />
                      Thời gian
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className='divide-y divide-slate-200'>
                {loading ? (
                  <tr>
                    <td colSpan={5} className='px-6 py-12 text-center'>
                      <div className='flex flex-col items-center justify-center'>
                        <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4'></div>
                        <p className='text-slate-600'>Đang tải logs...</p>
                      </div>
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className='px-6 py-12 text-center'>
                      <div className='flex flex-col items-center justify-center'>
                        <Search className='w-12 h-12 text-slate-400 mb-4' />
                        <p className='text-slate-600 text-lg font-medium'>Không tìm thấy log nào</p>
                        <p className='text-slate-500 text-sm'>Thử thay đổi bộ lọc tìm kiếm</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => {
                    const timestamp = formatTimestamp(log.timestamp)
                    return (
                      <tr key={log.logId} className={`transition-all duration-200 ${getRowBorderStyle(log.logLevel)}`}>
                        <td className='px-6 py-4 whitespace-nowrap'>
                          <span className='text-sm font-mono font-bold text-slate-700'>#{log.logId}</span>
                        </td>
                        <td className='px-6 py-4 whitespace-nowrap'>
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${getServiceBadgeColor(
                              log.serviceName
                            )}`}
                          >
                            {log.serviceName}
                          </span>
                        </td>
                        <td className='px-6 py-4 whitespace-nowrap'>
                          <span
                            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getLogLevelStyle(
                              log.logLevel
                            )}`}
                          >
                            {getLogLevelIcon(log.logLevel)}
                            <span className='ml-2'>{log.logLevel}</span>
                          </span>
                        </td>
                        <td className='px-6 py-4'>
                          <div className='max-w-md overflow-x-auto'>
                            <p
                              className={`text-sm text-slate-800 leading-relaxed ${expandedLogId === log.logId ? '' : 'line-clamp-2'}`}
                              onClick={() => toggleExpandLog(log.logId)}
                              title='Nhấn để xem toàn bộ nội dung'
                            >
                              {log.message}
                            </p>
                            {log.message.length > 100 && (
                              <button
                                onClick={() => toggleExpandLog(log.logId)}
                                className='text-blue-600 hover:text-blue-800 text-xs mt-1 font-medium'
                              >
                                {expandedLogId === log.logId ? 'Thu gọn' : 'Xem thêm'}
                              </button>
                            )}
                          </div>
                        </td>
                        <td className='px-6 py-4 whitespace-nowrap'>
                          <div className='text-sm'>
                            <div className='font-medium text-slate-900'>{timestamp.date}</div>
                            <div className='text-slate-500 font-mono'>{timestamp.time}</div>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className='bg-white rounded-xl shadow-lg p-6 mt-6 border border-slate-200'>
          <div className='flex justify-between items-center'>
            <div className='text-slate-600'>
              Hiển thị trang <span className='font-semibold text-slate-800'>{page + 1}</span> của{' '}
              <span className='font-semibold text-slate-800'>{totalPages}</span> ({totalElements} logs)
            </div>
            <div className='flex space-x-2'>
              <button
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 0}
                className='flex items-center px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200'
              >
                <ChevronLeft className='w-4 h-4 mr-1' />
                Trước
              </button>
              <button
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages - 1}
                className='flex items-center px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200'
              >
                Sau
                <ChevronRight className='w-4 h-4 ml-1' />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LogManagement
