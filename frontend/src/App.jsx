import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import TicketDetailsPage from './pages/TicketDetailsPage.jsx'
import TicketListPage from './pages/TicketListPage.jsx'
import NewTicketPage from './pages/NewTicketPage.jsx'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<TicketListPage />} />
          <Route path="/tickets/new" element={<NewTicketPage />} />
          <Route path="/tickets/:id" element={<TicketDetailsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="app-footer">Helpdesk ticket management</footer>
    </BrowserRouter>
  )
}

export default App
