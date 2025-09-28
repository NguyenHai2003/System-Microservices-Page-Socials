import { BrowserRouter, Route, Routes } from 'react-router-dom'
import LogManagement from './page/LogManagement'
import Login from './page/Login'

function App() {
  return (
    <BrowserRouter>
      <div className='flex'>
        <div className='flex-1'>
          <Routes>
            <Route path='/login' element={<Login />} />
            <Route path='/logs' element={<LogManagement />} />
            <Route path='/' element={<Login />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  )
}

export default App
