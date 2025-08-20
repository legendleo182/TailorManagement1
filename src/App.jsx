import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet.jsx'
import { 
  Store, 
  Users, 
  Receipt, 
  BarChart3, 
  Menu,
  Home,
  Plus
} from 'lucide-react'
import './App.css'

// Import components (we'll create these)
import Dashboard from './components/Dashboard'
import ShopsPage from './components/ShopsPage'
import CustomersPage from './components/CustomersPage'
import BillsPage from './components/BillsPage'
import ReportsPage from './components/ReportsPage'

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Shops', href: '/shops', icon: Store },
  { name: 'Customers', href: '/customers', icon: Users },
  { name: 'Bills', href: '/bills', icon: Receipt },
  { name: 'Reports', href: '/reports', icon: BarChart3 },
]

function Sidebar({ className = '' }) {
  const location = useLocation()
  
  return (
    <div className={`flex flex-col h-full bg-card border-r ${className}`}>
      <div className="p-6 border-b">
        <h1 className="text-2xl font-bold text-primary">Shop Manager</h1>
        <p className="text-sm text-muted-foreground">Manage your business</p>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.href
          
          return (
            <Link
              key={item.name}
              to={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground ${
                isActive 
                  ? 'bg-primary text-primary-foreground' 
                  : 'text-muted-foreground'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.name}
            </Link>
          )
        })}
      </nav>
      
      <div className="p-4 border-t">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm">
              <p className="font-medium">Quick Actions</p>
              <div className="mt-2 space-y-1">
                <Button variant="ghost" size="sm" className="w-full justify-start">
                  <Plus className="h-3 w-3 mr-2" />
                  Add Shop
                </Button>
                <Button variant="ghost" size="sm" className="w-full justify-start">
                  <Plus className="h-3 w-3 mr-2" />
                  Add Customer
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function MobileNav() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-0 w-64">
        <Sidebar />
      </SheetContent>
    </Sheet>
  )
}

function AppLayout({ children }) {
  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col">
        <Sidebar />
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 border-b bg-card">
          <h1 className="text-xl font-bold text-primary">Shop Manager</h1>
          <MobileNav />
        </header>
        
        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}

function App() {
  return (
    <Router>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/shops" element={<ShopsPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/bills" element={<BillsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
        </Routes>
      </AppLayout>
    </Router>
  )
}

export default App

