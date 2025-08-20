import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select.jsx'
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign,
  Users,
  Receipt,
  Store,
  Calendar,
  AlertCircle
} from 'lucide-react'
import { supabase, TABLES } from '../lib/supabase'

export default function ReportsPage() {
  const [reports, setReports] = useState({
    shopSummaries: [],
    paymentSummary: {
      totalPaid: 0,
      totalUnpaid: 0,
      totalAmount: 0
    },
    monthlyStats: [],
    recentActivity: []
  })
  const [shops, setShops] = useState([])
  const [selectedShop, setSelectedShop] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchShops()
    fetchReports()
  }, [])

  useEffect(() => {
    fetchReports()
  }, [selectedShop])

  const fetchShops = async () => {
    try {
      const { data, error } = await supabase
        .from(TABLES.SHOPS)
        .select('id, name')
        .order('name')

      if (error) throw error
      setShops(data || [])
    } catch (error) {
      console.error('Error fetching shops:', error)
    }
  }

  const fetchReports = async () => {
    try {
      // Fetch shop summaries
      let shopQuery = supabase
        .from(TABLES.SHOPS)
        .select(`
          id, name,
          customers:customers(
            id,
            bills:bills(balance_amount, payment_status)
          )
        `)

      if (selectedShop !== 'all') {
        shopQuery = shopQuery.eq('id', selectedShop)
      }

      const { data: shopData, error: shopError } = await shopQuery

      if (shopError) throw shopError

      // Process shop summaries
      const shopSummaries = shopData?.map(shop => {
        const customers = shop.customers || []
        const allBills = customers.flatMap(c => c.bills || [])
        
        const totalCustomers = customers.length
        const totalBills = allBills.length
        const paidBills = allBills.filter(b => b.payment_status === 'paid')
        const unpaidBills = allBills.filter(b => b.payment_status === 'unpaid')
        
        const totalPaid = paidBills.reduce((sum, b) => sum + (parseFloat(b.balance_amount) || 0), 0)
        const totalUnpaid = unpaidBills.reduce((sum, b) => sum + (parseFloat(b.balance_amount) || 0), 0)
        
        return {
          ...shop,
          totalCustomers,
          totalBills,
          paidBills: paidBills.length,
          unpaidBills: unpaidBills.length,
          totalPaid,
          totalUnpaid,
          totalAmount: totalPaid + totalUnpaid
        }
      }) || []

      // Calculate overall payment summary
      const paymentSummary = shopSummaries.reduce((acc, shop) => ({
        totalPaid: acc.totalPaid + shop.totalPaid,
        totalUnpaid: acc.totalUnpaid + shop.totalUnpaid,
        totalAmount: acc.totalAmount + shop.totalAmount
      }), { totalPaid: 0, totalUnpaid: 0, totalAmount: 0 })

      // Fetch recent activity (bills from last 30 days)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      let activityQuery = supabase
        .from(TABLES.BILLS)
        .select(`
          *,
          customer:customers(
            name,
            shop:shops(name)
          )
        `)
        .gte('created_at', thirtyDaysAgo.toISOString())
        .order('created_at', { ascending: false })
        .limit(10)

      const { data: activityData, error: activityError } = await activityQuery

      if (activityError) throw activityError

      setReports({
        shopSummaries,
        paymentSummary,
        monthlyStats: [], // Could be implemented with more complex queries
        recentActivity: activityData || []
      })
    } catch (error) {
      console.error('Error fetching reports:', error)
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
        <h1 className="text-3xl font-bold">Reports & Analytics</h1>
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
        <h1 className="text-3xl font-bold">Reports & Analytics</h1>
        <div className="mt-4 sm:mt-0">
          <Select value={selectedShop} onValueChange={setSelectedShop}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Shops</SelectItem>
              {shops.map((shop) => (
                <SelectItem key={shop.id} value={shop.id}>
                  {shop.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Overall Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(reports.paymentSummary.totalAmount)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all {selectedShop === 'all' ? 'shops' : 'selected shop'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Paid Amount</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {formatCurrency(reports.paymentSummary.totalPaid)}
            </div>
            <p className="text-xs text-muted-foreground">
              {reports.paymentSummary.totalAmount > 0 
                ? Math.round((reports.paymentSummary.totalPaid / reports.paymentSummary.totalAmount) * 100)
                : 0
              }% of total revenue
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Amount</CardTitle>
            <AlertCircle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {formatCurrency(reports.paymentSummary.totalUnpaid)}
            </div>
            <p className="text-xs text-muted-foreground">
              Outstanding payments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {reports.paymentSummary.totalAmount > 0 
                ? Math.round((reports.paymentSummary.totalPaid / reports.paymentSummary.totalAmount) * 100)
                : 0
              }%
            </div>
            <p className="text-xs text-muted-foreground">
              Payment collection efficiency
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Shop-wise Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Store className="h-5 w-5" />
            Shop-wise Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          {reports.shopSummaries.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No shop data available.
            </p>
          ) : (
            <div className="space-y-4">
              {reports.shopSummaries.map((shop) => (
                <div key={shop.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-lg">{shop.name}</h3>
                    <Badge variant="outline">
                      {shop.totalCustomers} customers
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Total Bills</p>
                      <p className="font-medium">{shop.totalBills}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Paid Bills</p>
                      <p className="font-medium text-green-600">{shop.paidBills}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Unpaid Bills</p>
                      <p className="font-medium text-orange-600">{shop.unpaidBills}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Payment Rate</p>
                      <p className="font-medium">
                        {shop.totalBills > 0 
                          ? Math.round((shop.paidBills / shop.totalBills) * 100)
                          : 0
                        }%
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t">
                    <div>
                      <p className="text-muted-foreground text-sm">Total Revenue</p>
                      <p className="font-bold text-lg">{formatCurrency(shop.totalAmount)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-sm">Collected</p>
                      <p className="font-bold text-lg text-green-600">{formatCurrency(shop.totalPaid)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-sm">Pending</p>
                      <p className="font-bold text-lg text-orange-600">{formatCurrency(shop.totalUnpaid)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Recent Activity (Last 30 Days)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {reports.recentActivity.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No recent activity found.
            </p>
          ) : (
            <div className="space-y-3">
              {reports.recentActivity.map((bill) => (
                <div key={bill.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Receipt className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        Bill #{bill.id.slice(-8)}
                      </span>
                      <Badge variant={bill.payment_status === 'paid' ? 'default' : 'destructive'}>
                        {bill.payment_status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {bill.customer?.name} • {bill.customer?.shop?.name}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatCurrency(bill.balance_amount || 0)}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(bill.created_at).toLocaleDateString()}
                    </p>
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

