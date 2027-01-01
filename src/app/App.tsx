import { HashRouter, Navigate, Route, Routes } from 'react-router'
import HomePage from '../pages/HomePage.tsx'
import RoomPage from '../pages/RoomPage.tsx'
import './App.css'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/:roomId" element={<RoomPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  )
}
