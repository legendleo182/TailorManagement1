// Mock data for demonstration when Supabase is not configured

export const mockShops = [
  {
    id: '1',
    name: 'Sita Fabrics',
    description: 'Traditional fabric store specializing in sarees and dress materials',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z'
  },
  {
    id: '2', 
    name: 'Home Saaz',
    description: 'Home decor and furnishing shop',
    created_at: '2024-01-20T10:00:00Z',
    updated_at: '2024-01-20T10:00:00Z'
  },
  {
    id: '3',
    name: 'Private',
    description: 'Private customer orders',
    created_at: '2024-02-01T10:00:00Z',
    updated_at: '2024-02-01T10:00:00Z'
  },
  {
    id: '4',
    name: 'Sanjay Handlooms',
    description: 'Handwoven textiles and traditional wear',
    created_at: '2024-02-10T10:00:00Z',
    updated_at: '2024-02-10T10:00:00Z'
  }
]

export const mockCustomers = [
  {
    id: '1',
    shop_id: '1',
    name: 'Priya Sharma',
    address: '123 MG Road, Bangalore',
    phone_number: '+91 9876543210',
    created_at: '2024-01-16T10:00:00Z',
    updated_at: '2024-01-16T10:00:00Z',
    shop: { id: '1', name: 'Sita Fabrics' }
  },
  {
    id: '2',
    shop_id: '1',
    name: 'Anjali Patel',
    address: '456 Brigade Road, Bangalore',
    phone_number: '+91 9876543211',
    created_at: '2024-01-18T10:00:00Z',
    updated_at: '2024-01-18T10:00:00Z',
    shop: { id: '1', name: 'Sita Fabrics' }
  },
  {
    id: '3',
    shop_id: '2',
    name: 'Rajesh Kumar',
    address: '789 Commercial Street, Bangalore',
    phone_number: '+91 9876543212',
    created_at: '2024-01-22T10:00:00Z',
    updated_at: '2024-01-22T10:00:00Z',
    shop: { id: '2', name: 'Home Saaz' }
  },
  {
    id: '4',
    shop_id: '3',
    name: 'Meera Reddy',
    address: '321 Koramangala, Bangalore',
    phone_number: '+91 9876543213',
    created_at: '2024-02-02T10:00:00Z',
    updated_at: '2024-02-02T10:00:00Z',
    shop: { id: '3', name: 'Private' }
  },
  {
    id: '5',
    shop_id: '4',
    name: 'Suresh Gupta',
    address: '654 Jayanagar, Bangalore',
    phone_number: '+91 9876543214',
    created_at: '2024-02-12T10:00:00Z',
    updated_at: '2024-02-12T10:00:00Z',
    shop: { id: '4', name: 'Sanjay Handlooms' }
  }
]

export const mockBills = [
  {
    id: '1',
    customer_id: '1',
    balance_amount: 2500.00,
    stitching_details: 'Blouse stitching for silk saree',
    payment_status: 'paid',
    bill_date: '2024-01-17',
    bill_image_url: null,
    created_at: '2024-01-17T10:00:00Z',
    updated_at: '2024-01-17T10:00:00Z',
    customer: {
      id: '1',
      name: 'Priya Sharma',
      shop: { id: '1', name: 'Sita Fabrics' }
    }
  },
  {
    id: '2',
    customer_id: '1',
    balance_amount: 1800.00,
    stitching_details: 'Alterations for lehenga',
    payment_status: 'unpaid',
    bill_date: '2024-02-15',
    bill_image_url: null,
    created_at: '2024-02-15T10:00:00Z',
    updated_at: '2024-02-15T10:00:00Z',
    customer: {
      id: '1',
      name: 'Priya Sharma',
      shop: { id: '1', name: 'Sita Fabrics' }
    }
  },
  {
    id: '3',
    customer_id: '2',
    balance_amount: 3200.00,
    stitching_details: 'Custom dress stitching',
    payment_status: 'paid',
    bill_date: '2024-01-25',
    bill_image_url: null,
    created_at: '2024-01-25T10:00:00Z',
    updated_at: '2024-01-25T10:00:00Z',
    customer: {
      id: '2',
      name: 'Anjali Patel',
      shop: { id: '1', name: 'Sita Fabrics' }
    }
  },
  {
    id: '4',
    customer_id: '3',
    balance_amount: 4500.00,
    stitching_details: 'Curtain hemming and fitting',
    payment_status: 'unpaid',
    bill_date: '2024-02-10',
    bill_image_url: null,
    created_at: '2024-02-10T10:00:00Z',
    updated_at: '2024-02-10T10:00:00Z',
    customer: {
      id: '3',
      name: 'Rajesh Kumar',
      shop: { id: '2', name: 'Home Saaz' }
    }
  },
  {
    id: '5',
    customer_id: '4',
    balance_amount: 6000.00,
    stitching_details: 'Wedding dress alterations',
    payment_status: 'unpaid',
    bill_date: '2024-02-20',
    bill_image_url: null,
    created_at: '2024-02-20T10:00:00Z',
    updated_at: '2024-02-20T10:00:00Z',
    customer: {
      id: '4',
      name: 'Meera Reddy',
      shop: { id: '3', name: 'Private' }
    }
  }
]

// Mock Supabase client that uses local data
export class MockSupabaseClient {
  constructor() {
    this.data = {
      shops: [...mockShops],
      customers: [...mockCustomers], 
      bills: [...mockBills]
    }
  }

  from(table) {
    return new MockQueryBuilder(this.data, table)
  }

  get storage() {
    return {
      from: () => ({
        upload: async () => ({ error: null }),
        getPublicUrl: () => ({ data: { publicUrl: 'https://example.com/mock-image.jpg' } })
      })
    }
  }
}

class MockQueryBuilder {
  constructor(data, table) {
    this.data = data
    this.table = table
    this.query = {
      select: '*',
      filters: [],
      orderBy: null,
      limit: null
    }
  }

  select(columns) {
    this.query.select = columns
    return this
  }

  eq(column, value) {
    this.query.filters.push({ type: 'eq', column, value })
    return this
  }

  order(column, options = {}) {
    this.query.orderBy = { column, ascending: options.ascending !== false }
    return this
  }

  limit(count) {
    this.query.limit = count
    return this
  }

  async insert(values) {
    const newItems = Array.isArray(values) ? values : [values]
    newItems.forEach(item => {
      const id = Math.random().toString(36).substring(2)
      const newItem = {
        ...item,
        id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      this.data[this.table].push(newItem)
    })
    return { data: newItems, error: null }
  }

  async update(values) {
    let updated = []
    this.data[this.table].forEach(item => {
      if (this.matchesFilters(item)) {
        Object.assign(item, values, { updated_at: new Date().toISOString() })
        updated.push(item)
      }
    })
    return { data: updated, error: null }
  }

  async delete() {
    const originalLength = this.data[this.table].length
    this.data[this.table] = this.data[this.table].filter(item => !this.matchesFilters(item))
    return { error: null }
  }

  async then(resolve) {
    let result = [...this.data[this.table]]

    // Apply filters
    result = result.filter(item => this.matchesFilters(item))

    // Apply ordering
    if (this.query.orderBy) {
      result.sort((a, b) => {
        const aVal = a[this.query.orderBy.column]
        const bVal = b[this.query.orderBy.column]
        const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0
        return this.query.orderBy.ascending ? comparison : -comparison
      })
    }

    // Apply limit
    if (this.query.limit) {
      result = result.slice(0, this.query.limit)
    }

    // Handle count queries
    if (this.query.select === '*' && this.query.count) {
      return resolve({ count: result.length, error: null })
    }

    return resolve({ data: result, error: null })
  }

  matchesFilters(item) {
    return this.query.filters.every(filter => {
      if (filter.type === 'eq') {
        return item[filter.column] === filter.value
      }
      return true
    })
  }
}

export const createMockSupabase = () => new MockSupabaseClient()

