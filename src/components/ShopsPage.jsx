import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Badge } from '@/components/ui/badge.jsx'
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
  Store, 
  Edit, 
  Trash2, 
  Users,
  Receipt
} from 'lucide-react'
import { supabase, TABLES } from '../lib/supabase'

export default function ShopsPage() {
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingShop, setEditingShop] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  })

  useEffect(() => {
    fetchShops()
  }, [])

  const fetchShops = async () => {
    try {
      const { data, error } = await supabase
        .from(TABLES.SHOPS)
        .select(`
          *,
          customers:customers(count),
          bills:customers(bills(count))
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      
      // Process the data to get counts
      const processedShops = data?.map(shop => ({
        ...shop,
        customerCount: shop.customers?.length || 0,
        billCount: shop.bills?.reduce((total, customer) => total + (customer.bills?.length || 0), 0) || 0
      })) || []

      setShops(processedShops)
    } catch (error) {
      console.error('Error fetching shops:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      if (editingShop) {
        // Update existing shop
        const { error } = await supabase
          .from(TABLES.SHOPS)
          .update(formData)
          .eq('id', editingShop.id)
        
        if (error) throw error
      } else {
        // Create new shop
        const { error } = await supabase
          .from(TABLES.SHOPS)
          .insert([formData])
        
        if (error) throw error
      }

      setDialogOpen(false)
      setEditingShop(null)
      setFormData({ name: '', description: '' })
      fetchShops()
    } catch (error) {
      console.error('Error saving shop:', error)
      alert('Error saving shop. Please try again.')
    }
  }

  const handleEdit = (shop) => {
    setEditingShop(shop)
    setFormData({
      name: shop.name,
      description: shop.description || ''
    })
    setDialogOpen(true)
  }

  const handleDelete = async (shopId) => {
    try {
      const { error } = await supabase
        .from(TABLES.SHOPS)
        .delete()
        .eq('id', shopId)
      
      if (error) throw error
      fetchShops()
    } catch (error) {
      console.error('Error deleting shop:', error)
      alert('Error deleting shop. Please try again.')
    }
  }

  const resetForm = () => {
    setFormData({ name: '', description: '' })
    setEditingShop(null)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Shops</h1>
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
        <h1 className="text-3xl font-bold">Shops</h1>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) resetForm()
        }}>
          <DialogTrigger asChild>
            <Button className="mt-4 sm:mt-0">
              <Plus className="h-4 w-4 mr-2" />
              Add Shop
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingShop ? 'Edit Shop' : 'Add New Shop'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Shop Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter shop name"
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter shop description (optional)"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingShop ? 'Update' : 'Create'} Shop
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {shops.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Store className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No shops found</h3>
            <p className="text-muted-foreground mb-4">
              Get started by adding your first shop to the system.
            </p>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Shop
                </Button>
              </DialogTrigger>
            </Dialog>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {shops.map((shop) => (
            <Card key={shop.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <Store className="h-5 w-5" />
                      {shop.name}
                    </CardTitle>
                    {shop.description && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {shop.description}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(shop)}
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
                          <AlertDialogTitle>Delete Shop</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{shop.name}"? This will also delete all associated customers and bills. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(shop.id)}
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
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>{shop.customerCount} customers</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Receipt className="h-4 w-4 text-muted-foreground" />
                    <span>{shop.billCount} bills</span>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t">
                  <p className="text-xs text-muted-foreground">
                    Created {new Date(shop.created_at).toLocaleDateString()}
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

