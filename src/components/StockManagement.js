import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Button, Table, Badge, Modal, Form, Alert, Spinner, Dropdown, DropdownButton } from 'react-bootstrap';
import { toast } from 'react-toastify';
import apiClient from '../api/axios';

const StockManagement = () => {
  // State Management
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showRestockModal, setShowRestockModal] = useState(false);
  const [showUseModal, setShowUseModal] = useState(false);
  const [editingStock, setEditingStock] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);
  const [stats, setStats] = useState({
    totalItems: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    totalValue: 0
  });

  // Form Data
  const [formData, setFormData] = useState({
    partName: '',
    partNumber: '',
    category: '',
    brand: '',
    currentStock: 0,
    minimumStock: 5,
    maximumStock: 100,
    costPrice: 0,
    sellingPrice: 0,
    location: '',
    shelfNumber: '',
    supplier: {
      name: '',
      contact: '',
      email: ''
    },
    description: '',
    specifications: '',
    warranty: ''
  });

  const [restockData, setRestockData] = useState({
    quantity: 0,
    unitPrice: 0,
    supplier: '',
    notes: ''
  });

  const [useData, setUseData] = useState({
    quantity: 0,
    jobId: '',
    reason: ''
  });

  // Filters and Search
  const [filters, setFilters] = useState({
    category: '',
    brand: '',
    lowStock: false,
    outOfStock: false,
    search: ''
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0
  });

  // Categories for dropdown
  const categories = [
    'Engine Parts', 'Brake Parts', 'Electrical Parts', 'Body Parts',
    'Suspension Parts', 'Oil & Fluids', 'Filters', 'Belts & Hoses', 'Other'
  ];

  // Fetch stocks with filters
  const fetchStocks = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20'
      });

      // Add filters
      if (filters.category) params.append('category', filters.category);
      if (filters.brand) params.append('brand', filters.brand);
      if (filters.lowStock) params.append('lowStock', 'true');
      if (filters.outOfStock) params.append('outOfStock', 'true');
      if (filters.search) params.append('search', filters.search);

      const response = await apiClient.get(`/api/stock?${params}`, { headers });
      
      setStocks(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Failed to fetch stocks:', error);
      toast.error('Failed to fetch stock data');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Fetch stock statistics
  const fetchStats = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      console.log('Fetching stock stats...');
      const response = await apiClient.get('/api/stock/stats/overview', { headers });
      console.log('Stats response:', response.data);
      setStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  }, []);

  // Load data on component mount
  useEffect(() => {
    fetchStocks();
    fetchStats();
  }, [fetchStocks, fetchStats]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('supplier.')) {
      setFormData(prev => ({
        ...prev,
        supplier: {
          ...prev.supplier,
          [name.split('.')[1]]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Handle filter changes
  const handleFilterChange = (name, value) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  // Clear filters
  const clearFilters = () => {
    setFilters({
      category: '',
      brand: '',
      lowStock: false,
      outOfStock: false,
      search: ''
    });
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      if (editingStock) {
        // Update existing stock
        await apiClient.put(`/api/stock/${editingStock._id}`, formData, { headers });
        toast.success('Stock item updated successfully');
      } else {
        // Create new stock
        await apiClient.post('/api/stock', formData, { headers });
        toast.success('Stock item created successfully');
      }

      setShowModal(false);
      setEditingStock(null);
      resetForm();
      fetchStocks();
      fetchStats();
    } catch (error) {
      console.error('Failed to save stock:', error);
      toast.error(error.response?.data?.message || 'Failed to save stock item');
    }
  };

  // Handle restock
  const handleRestock = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      await apiClient.post(`/api/stock/${selectedStock._id}/restock`, restockData, { headers });
      toast.success('Stock restocked successfully');
      
      setShowRestockModal(false);
      setSelectedStock(null);
      setRestockData({ quantity: 0, unitPrice: 0, supplier: '', notes: '' });
      fetchStocks();
      fetchStats();
    } catch (error) {
      console.error('Failed to restock:', error);
      toast.error(error.response?.data?.message || 'Failed to restock');
    }
  };

  // Handle stock usage
  const handleUseStock = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      await apiClient.post(`/api/stock/${selectedStock._id}/use`, useData, { headers });
      toast.success('Stock used successfully');
      
      setShowUseModal(false);
      setSelectedStock(null);
      setUseData({ quantity: 0, jobId: '', reason: '' });
      fetchStocks();
      fetchStats();
    } catch (error) {
      console.error('Failed to use stock:', error);
      toast.error(error.response?.data?.message || 'Failed to use stock');
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      partName: '',
      partNumber: '',
      category: '',
      brand: '',
      currentStock: 0,
      minimumStock: 5,
      maximumStock: 100,
      costPrice: 0,
      sellingPrice: 0,
      location: '',
      shelfNumber: '',
      supplier: {
        name: '',
        contact: '',
        email: ''
      },
      description: '',
      specifications: '',
      warranty: ''
    });
  };

  // Open edit modal
  const openEditModal = (stock) => {
    setEditingStock(stock);
    setFormData({
      partName: stock.partName,
      partNumber: stock.partNumber,
      category: stock.category,
      brand: stock.brand,
      currentStock: stock.currentStock,
      minimumStock: stock.minimumStock,
      maximumStock: stock.maximumStock,
      costPrice: stock.costPrice,
      sellingPrice: stock.sellingPrice,
      location: stock.location,
      shelfNumber: stock.shelfNumber || '',
      supplier: stock.supplier || { name: '', contact: '', email: '' },
      description: stock.description || '',
      specifications: stock.specifications || '',
      warranty: stock.warranty || ''
    });
    setShowModal(true);
  };

  // Get stock status badge
  const getStockStatusBadge = (stock) => {
    if (stock.currentStock === 0) {
      return (
        <Badge bg="danger" className="d-flex align-items-center">
          <span className="blinking-dot me-1"></span>
          Out of Stock
        </Badge>
      );
    } else if (stock.currentStock <= 3) {
      return (
        <Badge bg="warning" className="d-flex align-items-center">
          <span className="blinking-dot me-1"></span>
          Critical Stock
        </Badge>
      );
    } else if (stock.currentStock <= stock.minimumStock) {
      return <Badge bg="warning">Low Stock</Badge>;
    } else if (stock.currentStock >= stock.maximumStock) {
      return <Badge bg="info">Overstocked</Badge>;
    } else {
      return <Badge bg="success">In Stock</Badge>;
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  return (
    <>
      <style>
        {`
          .blinking-dot {
            width: 8px;
            height: 8px;
            background-color: #dc3545;
            border-radius: 50%;
            animation: blink 1s infinite;
          }
          
          @keyframes blink {
            0%, 50% { opacity: 1; }
            51%, 100% { opacity: 0.3; }
          }
          
          .low-stock-row {
            background-color: #fff3cd !important;
            border-left: 4px solid #ffc107 !important;
          }
          
          .critical-stock-row {
            background-color: #f8d7da !important;
            border-left: 4px solid #dc3545 !important;
          }
        `}
      </style>
      <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <h2 className="mb-0">Stock Management</h2>
          <p className="text-muted">Manage auto parts inventory</p>
        </Col>
        <Col xs="auto">
          <Button 
            variant="primary" 
            onClick={() => {
              resetForm();
              setEditingStock(null);
              setShowModal(true);
            }}
          >
            <i className="bi bi-plus-circle me-2"></i>
            Add Stock Item
          </Button>
        </Col>
      </Row>

      {/* Low Stock Alerts */}
      {stats.lowStockCount > 0 && (
        <Alert variant="warning" className="mb-4">
          <div className="d-flex align-items-center">
            <span className="blinking-dot me-2"></span>
            <strong>Low Stock Alert!</strong>
            <span className="ms-2">
              {stats.lowStockCount} item(s) are running low on stock. 
              Please reorder to avoid stockouts.
            </span>
          </div>
        </Alert>
      )}

      {stats.outOfStockCount > 0 && (
        <Alert variant="danger" className="mb-4">
          <div className="d-flex align-items-center">
            <span className="blinking-dot me-2"></span>
            <strong>Critical Alert!</strong>
            <span className="ms-2">
              {stats.outOfStockCount} item(s) are out of stock. 
              Immediate reorder required!
            </span>
          </div>
        </Alert>
      )}

      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-primary mb-0">{stats.totalItems}</h3>
              <small className="text-muted">Total Items</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-warning mb-0">{stats.lowStockCount}</h3>
              <small className="text-muted">Low Stock</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-danger mb-0">{stats.outOfStockCount}</h3>
              <small className="text-muted">Out of Stock</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center">
            <Card.Body>
              <h3 className="text-success mb-0">{formatCurrency(stats.totalValue)}</h3>
              <small className="text-muted">Total Value</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Search</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Search parts..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
                <Form.Label>Category</Form.Label>
                <Form.Select
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                >
                  <option value="">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
                <Form.Label>Brand</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Brand"
                  value={filters.brand}
                  onChange={(e) => handleFilterChange('brand', e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
                <Form.Label>Status</Form.Label>
                <Form.Select
                  value={filters.lowStock ? 'low' : filters.outOfStock ? 'out' : ''}
                  onChange={(e) => {
                    const value = e.target.value;
                    handleFilterChange('lowStock', value === 'low');
                    handleFilterChange('outOfStock', value === 'out');
                  }}
                >
                  <option value="">All Status</option>
                  <option value="low">Low Stock</option>
                  <option value="out">Out of Stock</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3} className="d-flex align-items-end">
              <Button variant="outline-secondary" onClick={clearFilters}>
                Clear Filters
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Stock Table */}
      <Card>
        <Card.Body>
          {loading ? (
            <div className="text-center py-4">
              <Spinner animation="border" />
              <p className="mt-2">Loading stock data...</p>
            </div>
          ) : (
            <>
              <Table responsive hover>
                <thead>
                  <tr>
                    <th>Part Name</th>
                    <th>Part Number</th>
                    <th>Category</th>
                    <th>Brand</th>
                    <th>Current Stock</th>
                    <th>Min/Max</th>
                    <th>Cost Price</th>
                    <th>Selling Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stocks.map(stock => (
                    <tr 
                      key={stock._id}
                      className={
                        stock.currentStock === 0 
                          ? 'critical-stock-row' 
                          : stock.currentStock <= 3 
                            ? 'low-stock-row' 
                            : ''
                      }
                    >
                      <td>{stock.partName}</td>
                      <td>
                        <code>{stock.partNumber}</code>
                      </td>
                      <td>{stock.category}</td>
                      <td>{stock.brand}</td>
                      <td>
                        <div className="d-flex align-items-center">
                          {stock.currentStock <= 3 && (
                            <div className="blinking-dot me-2"></div>
                          )}
                          <strong className={stock.currentStock <= 3 ? 'text-danger' : ''}>
                            {stock.currentStock}
                          </strong>
                          {stock.currentStock <= 3 && (
                            <small className="text-danger ms-2">
                              ⚠️ Order Soon!
                            </small>
                          )}
                        </div>
                      </td>
                      <td>
                        <small>{stock.minimumStock}/{stock.maximumStock}</small>
                      </td>
                      <td>{formatCurrency(stock.costPrice)}</td>
                      <td>{formatCurrency(stock.sellingPrice)}</td>
                      <td>{getStockStatusBadge(stock)}</td>
                      <td>
                        <DropdownButton
                          variant="outline-secondary"
                          size="sm"
                          title="Actions"
                        >
                          <Dropdown.Item onClick={() => openEditModal(stock)}>
                            <i className="bi bi-pencil me-2"></i>Edit
                          </Dropdown.Item>
                          <Dropdown.Item onClick={() => {
                            setSelectedStock(stock);
                            setRestockData({ 
                              quantity: 0, 
                              unitPrice: stock.costPrice, 
                              supplier: '', 
                              notes: '' 
                            });
                            setShowRestockModal(true);
                          }}>
                            <i className="bi bi-plus-circle me-2"></i>Restock
                          </Dropdown.Item>
                          <Dropdown.Item onClick={() => {
                            setSelectedStock(stock);
                            setUseData({ quantity: 0, jobId: '', reason: '' });
                            setShowUseModal(true);
                          }}>
                            <i className="bi bi-dash-circle me-2"></i>Use Stock
                          </Dropdown.Item>
                        </DropdownButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <small className="text-muted">
                    Showing {((pagination.currentPage - 1) * 20) + 1} to {Math.min(pagination.currentPage * 20, pagination.totalItems)} of {pagination.totalItems} items
                  </small>
                  <div>
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      disabled={!pagination.hasPrev}
                      onClick={() => fetchStocks(pagination.currentPage - 1)}
                    >
                      Previous
                    </Button>
                    <span className="mx-2">
                      Page {pagination.currentPage} of {pagination.totalPages}
                    </span>
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      disabled={!pagination.hasNext}
                      onClick={() => fetchStocks(pagination.currentPage + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card.Body>
      </Card>

      {/* Add/Edit Stock Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editingStock ? 'Edit Stock Item' : 'Add Stock Item'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Part Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="partName"
                    value={formData.partName}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Part Number *</Form.Label>
                  <Form.Control
                    type="text"
                    name="partNumber"
                    value={formData.partNumber}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category *</Form.Label>
                  <Form.Select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Brand *</Form.Label>
                  <Form.Control
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Current Stock *</Form.Label>
                  <Form.Control
                    type="number"
                    name="currentStock"
                    value={formData.currentStock}
                    onChange={handleInputChange}
                    min="0"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Minimum Stock *</Form.Label>
                  <Form.Control
                    type="number"
                    name="minimumStock"
                    value={formData.minimumStock}
                    onChange={handleInputChange}
                    min="0"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Maximum Stock *</Form.Label>
                  <Form.Control
                    type="number"
                    name="maximumStock"
                    value={formData.maximumStock}
                    onChange={handleInputChange}
                    min="0"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Cost Price *</Form.Label>
                  <Form.Control
                    type="number"
                    name="costPrice"
                    value={formData.costPrice}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Selling Price *</Form.Label>
                  <Form.Control
                    type="number"
                    name="sellingPrice"
                    value={formData.sellingPrice}
                    onChange={handleInputChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Location *</Form.Label>
                  <Form.Control
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Shelf Number</Form.Label>
                  <Form.Control
                    type="text"
                    name="shelfNumber"
                    value={formData.shelfNumber}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Supplier Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="supplier.name"
                    value={formData.supplier.name}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Supplier Contact</Form.Label>
                  <Form.Control
                    type="text"
                    name="supplier.contact"
                    value={formData.supplier.contact}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Supplier Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="supplier.email"
                    value={formData.supplier.email}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="description"
                value={formData.description}
                onChange={handleInputChange}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingStock ? 'Update' : 'Create'} Stock Item
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Restock Modal */}
      <Modal show={showRestockModal} onHide={() => setShowRestockModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Restock - {selectedStock?.partName}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleRestock}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Quantity to Add *</Form.Label>
              <Form.Control
                type="number"
                name="quantity"
                value={restockData.quantity}
                onChange={(e) => setRestockData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                min="1"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Unit Price</Form.Label>
              <Form.Control
                type="number"
                name="unitPrice"
                value={restockData.unitPrice}
                onChange={(e) => setRestockData(prev => ({ ...prev, unitPrice: parseFloat(e.target.value) || 0 }))}
                min="0"
                step="0.01"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Supplier</Form.Label>
              <Form.Control
                type="text"
                name="supplier"
                value={restockData.supplier}
                onChange={(e) => setRestockData(prev => ({ ...prev, supplier: e.target.value }))}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Notes</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="notes"
                value={restockData.notes}
                onChange={(e) => setRestockData(prev => ({ ...prev, notes: e.target.value }))}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowRestockModal(false)}>
              Cancel
            </Button>
            <Button variant="success" type="submit">
              Restock
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Use Stock Modal */}
      <Modal show={showUseModal} onHide={() => setShowUseModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Use Stock - {selectedStock?.partName}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleUseStock}>
          <Modal.Body>
            <Alert variant="info">
              Current Stock: <strong>{selectedStock?.currentStock}</strong> units
            </Alert>

            <Form.Group className="mb-3">
              <Form.Label>Quantity to Use *</Form.Label>
              <Form.Control
                type="number"
                name="quantity"
                value={useData.quantity}
                onChange={(e) => setUseData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                min="1"
                max={selectedStock?.currentStock}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Job ID (Optional)</Form.Label>
              <Form.Control
                type="text"
                name="jobId"
                value={useData.jobId}
                onChange={(e) => setUseData(prev => ({ ...prev, jobId: e.target.value }))}
                placeholder="Enter job ID if applicable"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Reason</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                name="reason"
                value={useData.reason}
                onChange={(e) => setUseData(prev => ({ ...prev, reason: e.target.value }))}
                placeholder="Reason for using this stock"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowUseModal(false)}>
              Cancel
            </Button>
            <Button variant="warning" type="submit">
              Use Stock
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
      </Container>
    </>
  );
};

export default StockManagement;
