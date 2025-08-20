import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select.jsx'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog.jsx'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog.jsx'
import { 
  Plus, 
  Receipt, 
  Edit, 
  Trash2, 
  Upload,
  Eye,
  DollarSign,
  Calendar,
  User,
  Store,
  CheckCircle,
  XCircle,
  Filter
} from 'lucide-react'
import { supabase, TABLES, STORAGE_BUCKET } from '../lib/supabase'

export default function BillsPage() {
  const [bills, setBills] = useState([])
  const [customers, setCustomers] = useState([])
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingBill, setEditingBill] = useState(null)
  const [selectedShop, setSelectedShop] = useState('all')
  const [selectedCustomer, setSelectedCustomer] = useState('all')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [imagePreview, setImagePreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState({
    customer_id: '',
    balance_amount: '',
    stitching_details: '',
    payment_status: 'unpaid',
    bill_date: new Date().toISOString().split('T')[0],
    bill_image: null
  })

  useEffect(() => {
    fetchShops()
    fetchCustomers()
    fetchBills()
  }, [])

  useEffect(() => {
    fetchCustomers()
    fetchBills()
  }, [selectedShop, selectedCustomer, paymentFilter])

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

  const fetchCustomers = async () => {
    try {
      let query = supabase
        .from(TABLES.CUSTOMERS)
        .select('id, name, shop_id, shop:shops(name)')
        .order('name')

      if (selectedShop !== 'all') {
        query = query.eq('shop_id', selectedShop)
      }

      const { data, error } = await query

      if (error) throw error
      setCustomers(data || [])
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }

  const fetchBills = async () => {
    try {
      let query = supabase
        .from(TABLES.BILLS)
        .select(`
          *,
          customer:customers(
            id, name, shop_id,
            shop:shops(id, name)
          )
        `)
        .order('created_at', { ascending: false })

      const { data, error } = await query

      if (error) throw error
      
      let filteredBills = data || []

      // Apply filters
      if (selectedShop !== 'all') {
        filteredBills = filteredBills.filter(bill => 
          bill.customer?.shop_id === selectedShop
        )
      }

      if (selectedCustomer !== 'all') {
        filteredBills = filteredBills.filter(bill => 
          bill.customer_id === selectedCustomer
        )
      }

      if (paymentFilter !== 'all') {
        filteredBills = filteredBills.filter(bill => 
          bill.payment_status === paymentFilter
        )
      }

      setBills(filteredBills)
    } catch (error) {
      console.error('Error fetching bills:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (file) => {
    if (!file) return null

    setUploading(true)
    try {
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = `bills/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(filePath)

      return publicUrl
    } catch (error) {
      console.error('Error uploading image:', error)
      alert('Error uploading image. Please try again.')
      return null
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      let billImageUrl = editingBill?.bill_image_url || null

      // Upload new image if provided
      if (formData.bill_image) {
        billImageUrl = await handleImageUpload(formData.bill_image)
        if (!billImageUrl && formData.bill_image) {
          return // Upload failed
        }
      }

      const billData = {
        customer_id: formData.customer_id,
        balance_amount: parseFloat(formData.balance_amount) || 0,
        stitching_details: formData.stitching_details,
        payment_status: formData.payment_status,
        bill_date: formData.bill_date,
        bill_image_url: billImageUrl
      }

      if (editingBill) {
        // Update existing bill
        const { error } = await supabase
          .from(TABLES.BILLS)
          .update(billData)
          .eq('id', editingBill.id)
        
        if (error) throw error
      } else {
        // Create new bill
        const { error } = await supabase
          .from(TABLES.BILLS)
          .insert([billData])
        
        if (error) throw error
      }

      setDialogOpen(false)
      setEditingBill(null)
      resetForm()
      fetchBills()
    } catch (error) {
      console.error('Error saving bill:', error)
      alert('Error saving bill. Please try again.')
    }
  }

  const handleEdit = (bill) => {
    setEditingBill(bill)
    setFormData({
      customer_id: bill.customer_id,
      balance_amount: bill.balance_amount?.toString() || '',
      stitching_details: bill.stitching_details || '',
      payment_status: bill.payment_status,
      bill_date: bill.bill_date || new Date().toISOString().split('T')[0],
      bill_image: null
    })
    setImagePreview(bill.bill_image_url)
    setDialogOpen(true)
  }

  const handleDelete = async (billId) => {
    try {
      const { error } = await supabase
        .from(TABLES.BILLS)
        .delete()
        .eq('id', billId)
      
      if (error) throw error
      fetchBills()
    } catch (error) {
      console.error('Error deleting bill:', error)
      alert('Error deleting bill. Please try again.')
    }
  }

  const togglePaymentStatus = async (bill) => {
    try {
      const newStatus = bill.payment_status === 'paid' ? 'unpaid' : 'paid'
      
      const { error } = await supabase
        .from(TABLES.BILLS)
        .update({ payment_status: newStatus })
        .eq('id', bill.id)
      
      if (error) throw error
      fetchBills()
    } catch (error) {
      console.error('Error updating payment status:', error)
      alert('Error updating payment status. Please try again.')
    }
  }

  const resetForm = () => {
    setFormData({
      customer_id: '',
      balance_amount: '',
      stitching_details: '',
      payment_status: 'unpaid',
      bill_date: new Date().toISOString().split('T')[0],
      bill_image: null
    })
    setEditingBill(null)
    setImagePreview(null)
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount)
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData({ ...formData, bill_image: file })
      
      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => setImagePreview(e.target.result)
      reader.readAsDataURL(file)
    }
  }

  // Get available customers based on selected shop
  const availableCustomers = selectedShop === 'all' 
    ? customers 
    : customers.filter(c => c.shop_id === selectedShop)

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Bills</h1>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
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
        <h1 className="text-3xl font-bold">Bills</h1>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) resetForm()
        }}>
          <DialogTrigger asChild>
            <Button className="mt-4 sm:mt-0" disabled={customers.length === 0}>
              <Plus className="h-4 w-4 mr-2" />
              Add Bill
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingBill ? 'Edit Bill' : 'Add New Bill'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customer_id">Customer</Label>
                  <Select
                    value={formData.customer_id}
                    onValueChange={(value) => setFormData({ ...formData, customer_id: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.name} - {customer.shop?.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="balance_amount">Balance Amount (₹)</Label>
                  <Input
                    id="balance_amount"
                    type="number"
                    step="0.01"
                    value={formData.balance_amount}
                    onChange={(e) => setFormData({ ...formData, balance_amount: e.target.value })}
                    placeholder="Enter amount"
                    required
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="bill_date">Bill Date</Label>
                  <Input
                    id="bill_date"
                    type="date"
                    value={formData.bill_date}
                    onChange={(e) => setFormData({ ...formData, bill_date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="payment_status">Payment Status</Label>
                  <Select
                    value={formData.payment_status}
                    onValueChange={(value) => setFormData({ ...formData, payment_status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="unpaid">Unpaid</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="stitching_details">Stitching Details</Label>
                <Textarea
                  id="stitching_details"
                  value={formData.stitching_details}
                  onChange={(e) => setFormData({ ...formData, stitching_details: e.target.value })}
                  placeholder="Enter stitching details (optional)"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="bill_image">Bill Image</Label>
                <Input
                  id="bill_image"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="mt-1"
                />
                {imagePreview && (
                  <div className="mt-2">
                    <img 
                      src={imagePreview} 
                      alt="Bill preview" 
                      className="max-w-full h-32 object-cover rounded border"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={uploading}>
                  {uploading ? 'Uploading...' : editingBill ? 'Update' : 'Create'} Bill
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Shop</Label>
              <Select value={selectedShop} onValueChange={setSelectedShop}>
                <SelectTrigger>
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
            <div>
              <Label>Customer</Label>
              <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Customers</SelectItem>
                  {availableCustomers.map((customer) => (
                    <SelectItem key={customer.id} value={customer.id}>
                      {customer.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Payment Status</Label>
              <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="unpaid">Unpaid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {bills.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Receipt className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No bills found</h3>
            <p className="text-muted-foreground mb-4">
              {customers.length === 0 
                ? 'Please add customers first before creating bills.'
                : 'Get started by adding your first bill.'
              }
            </p>
            {customers.length > 0 && (
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Bill
                  </Button>
                </DialogTrigger>
              </Dialog>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {bills.map((bill) => (
            <Card key={bill.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <Receipt className="h-5 w-5" />
                      Bill #{bill.id.slice(-8)}
                    </CardTitle>
                    <div className="space-y-1 mt-2">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {bill.customer?.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Store className="h-3 w-3 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {bill.customer?.shop?.name}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(bill)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Bill</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete this bill? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(bill.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Amount:</span>
                    <span className="text-lg font-bold">
                      {formatCurrency(bill.balance_amount || 0)}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Status:</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => togglePaymentStatus(bill)}
                      className="h-auto p-1"
                    >
                      <Badge 
                        variant={bill.payment_status === 'paid' ? 'default' : 'destructive'}
                        className="cursor-pointer"
                      >
                        {bill.payment_status === 'paid' ? (
                          <CheckCircle className="h-3 w-3 mr-1" />
                        ) : (
                          <XCircle className="h-3 w-3 mr-1" />
                        )}
                        {bill.payment_status}
                      </Badge>
                    </Button>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>{new Date(bill.bill_date).toLocaleDateString()}</span>
                  </div>

                  {bill.stitching_details && (
                    <div className="text-sm">
                      <span className="font-medium">Stitching:</span>
                      <p className="text-muted-foreground mt-1">
                        {bill.stitching_details}
                      </p>
                    </div>
                  )}

                  {bill.bill_image_url && (
                    <div className="flex items-center gap-2">
                      <Eye className="h-4 w-4 text-muted-foreground" />
                      <a 
                        href={bill.bill_image_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline"
                      >
                        View Bill Image
                      </a>
                    </div>
                  )}
                </div>
                
                <div className="mt-3 pt-3 border-t">
                  <p className="text-xs text-muted-foreground">
                    Created {new Date(bill.created_at).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

