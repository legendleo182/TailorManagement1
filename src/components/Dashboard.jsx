import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { 
  Store, 
  Users, 
  Receipt, 
  DollarSign,
  TrendingUp,
  AlertCircle
} from 'lucide-react'
import { supabase, TABLES } from '../lib/supabase'

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalShops: 0,
    totalCustomers: 0,
    totalBills: 0,
    pendingAmount: 0,
    paidAmount: 0,
    unpaidBills: 0
  })
  const [recentBills, setRecentBills] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Fetch shops count
      const { count: shopsCount } = await supabase
        .from(TABLES.SHOPS)
        .select('*', { count: 'exact', head: true })

      // Fetch customers count
      const { count: customersCount } = await supabase
        .from(TABLES.CUSTOMERS)
        .select('*', { count: 'exact', head: true })

      // Fetch bills data
      const { data: bills } = await supabase
        .from(TABLES.BILLS)
        .select(`
          *,
          customer:customers(
            name,
            shop:shops(name)
          )
        `)
        .order('created_at', { ascending: false })

      if (bills) {
        const totalBills = bills.length
        const unpaidBills = bills.filter(bill => bill.payment_status === 'unpaid').length
        const pendingAmount = bills
          .filter(bill => bill.payment_status === 'unpaid')
          .reduce((sum, bill) => sum + (parseFloat(bill.balance_amount) || 0), 0)
        const paidAmount = bills
          .filter(bill => bill.payment_status === 'paid')
          .reduce((sum, bill) => sum + (parseFloat(bill.balance_amount) || 0), 0)

        setStats({
          totalShops: shopsCount || 0,
          totalCustomers: customersCount || 0,
          totalBills,
          pendingAmount,
          paidAmount,
          unpaidBills
        })

        setRecentBills(bills.slice(0, 5))
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-muted rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="mt-4 sm:mt-0">
          <Button onClick={fetchDashboardData}>
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Shops</CardTitle>
            <Store className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalShops}</div>
            <p className="text-xs text-muted-foreground">
              Active business locations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCustomers}</div>
            <p className="text-xs text-muted-foreground">
              Across all shops
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bills</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalBills}</div>
            <p className="text-xs text-muted-foreground">
              {stats.unpaidBills} unpaid
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.pendingAmount)}</div>
            <p className="text-xs text-muted-foreground">
              Outstanding payments
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Overview */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Payment Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Paid Amount</span>
                <span className="text-lg font-bold text-green-600">
                  {formatCurrency(stats.paidAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Pending Amount</span>
                <span className="text-lg font-bold text-orange-600">
                  {formatCurrency(stats.pendingAmount)}
                </span>
              </div>
              <div className="pt-2 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Total Revenue</span>
                  <span className="text-xl font-bold">
                    {formatCurrency(stats.paidAmount + stats.pendingAmount)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Quick Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">Unpaid Bills</span>
                <Badge variant="destructive">{stats.unpaidBills}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Paid Bills</span>
                <Badge variant="default">{stats.totalBills - stats.unpaidBills}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Payment Rate</span>
                <Badge variant="secondary">
                  {stats.totalBills > 0 
                    ? Math.round(((stats.totalBills - stats.unpaidBills) / stats.totalBills) * 100)
                    : 0
                  }%
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Bills */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Bills</CardTitle>
        </CardHeader>
        <CardContent>
          {recentBills.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No bills found. Start by adding some shops and customers.
            </p>
          ) : (
            <div className="space-y-3">
              {recentBills.map((bill) => (
                <div key={bill.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium">{bill.customer?.name || 'Unknown Customer'}</p>
                    <p className="text-sm text-muted-foreground">
                      {bill.customer?.shop?.name || 'Unknown Shop'} • {new Date(bill.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(bill.balance_amount || 0)}</p>
                    <Badge variant={bill.payment_status === 'paid' ? 'default' : 'destructive'}>
                      {bill.payment_status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

