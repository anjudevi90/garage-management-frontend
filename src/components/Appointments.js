import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Badge } from 'react-bootstrap';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import apiClient from '../api/axios';
import { toast } from 'react-toastify';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [services, setServices] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [formData, setFormData] = useState({
    customer: '',
    vehicle: '',
    appointmentDate: new Date(),
    startTime: '',
    endTime: '',
    services: [],
    assignedMechanic: '',
    notes: '',
    customerNotes: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const [appointmentsRes, customersRes, vehiclesRes, servicesRes, mechanicsRes] = await Promise.all([
        apiClient.get('/api/appointments', { headers }),
        apiClient.get('/api/customers', { headers }),
        apiClient.get('/api/vehicles', { headers }),
        apiClient.get('/api/services', { headers }),
        apiClient.get('/api/mechanics', { headers })
      ]);

      setAppointments(appointmentsRes.data);
      setCustomers(customersRes.data);
      setVehicles(vehiclesRes.data);
      setServices(servicesRes.data.filter(s => s.isActive));
      setMechanics(mechanicsRes.data);
    } catch (error) {
      console.error('Fetch data error:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      appointmentDate: date
    }));
  };

  const handleServiceChange = (serviceId, checked) => {
    if (checked) {
      const service = services.find(s => s._id === serviceId);
      setFormData(prev => ({
        ...prev,
        services: [...prev.services, { service: serviceId, quantity: 1, price: service.price }]
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        services: prev.services.filter(s => s.service !== serviceId)
      }));
    }
  };

  const handleServiceQuantityChange = (serviceId, quantity) => {
    setFormData(prev => ({
      ...prev,
      services: prev.services.map(s => 
        s.service === serviceId ? { ...s, quantity: parseInt(quantity) } : s
      )
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate services
    if (formData.services.length === 0) {
      toast.error('Please select at least one service');
      return;
    }
    
    try {
      const appointmentData = {
        ...formData,
        appointmentDate: formData.appointmentDate.toISOString(),
        // Convert assignedMechanic to ObjectId if it's a string
        assignedMechanic: formData.assignedMechanic || undefined
      };

      console.log('Sending appointment data:', appointmentData);

      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      if (editingAppointment) {
        await apiClient.put(`/api/appointments/${editingAppointment._id}`, appointmentData, { headers });
        toast.success('Appointment updated successfully');
      } else {
        await apiClient.post('/api/appointments', appointmentData, { headers });
        toast.success('Appointment created successfully');
      }
      setShowModal(false);
      setEditingAppointment(null);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Appointment error:', error);
      if (error.response?.data?.errors) {
        error.response.data.errors.forEach(err => {
          toast.error(err.msg);
        });
      } else {
        toast.error(error.response?.data?.message || 'Failed to save appointment');
      }
    }
  };

  const handleEdit = (appointment) => {
    setEditingAppointment(appointment);
    setFormData({
      customer: appointment.customer._id,
      vehicle: appointment.vehicle._id,
      appointmentDate: new Date(appointment.appointmentDate),
      startTime: appointment.startTime,
      endTime: appointment.endTime,
      services: appointment.services.map(s => ({
        service: s.service._id,
        quantity: s.quantity,
        price: s.price
      })),
      assignedMechanic: appointment.assignedMechanic?._id || '',
      notes: appointment.notes || '',
      customerNotes: appointment.customerNotes || ''
    });
    setShowModal(true);
  };

  const handleStatusChange = async (id, status) => {
    try {
      const token = localStorage.getItem('token');
      await apiClient.patch(`/api/appointments/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Appointment status updated');
      fetchData();
    } catch (error) {
      toast.error('Failed to update appointment status');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      try {
        const token = localStorage.getItem('token');
        await apiClient.delete(`/api/appointments/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Appointment deleted successfully');
        fetchData();
      } catch (error) {
        toast.error('Failed to delete appointment');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      customer: '',
      vehicle: '',
      appointmentDate: new Date(),
      startTime: '',
      endTime: '',
      services: [],
      assignedMechanic: '',
      notes: '',
      customerNotes: ''
    });
  };

  const openModal = () => {
    resetForm();
    setEditingAppointment(null);
    setShowModal(true);
  };

  const getStatusBadge = (status) => {
    const variants = {
      'Scheduled': 'primary',
      'In Progress': 'warning',
      'Completed': 'success',
      'Cancelled': 'danger',
      'No Show': 'secondary'
    };
    return <Badge bg={variants[status]}>{status}</Badge>;
  };

  const getFilteredVehicles = () => {
    if (!formData.customer) return vehicles;
    return vehicles.filter(v => v.customer._id === formData.customer);
  };

  if (loading) {
    return (
      <Container className="py-4">
        <div className="d-flex justify-content-center">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="fw-bold text-primary">Appointments</h2>
              <p className="text-muted">Manage service appointments</p>
            </div>
            <Button variant="primary" onClick={openModal}>
              <i className="bi bi-plus-circle me-2"></i>
              Book Appointment
            </Button>
          </div>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card>
            <Card.Body>
              <div className="table-responsive">
                <Table hover>
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Vehicle</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Services</th>
                      <th>Status</th>
                      <th>Amount</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((appointment) => (
                      <tr key={appointment._id}>
                        <td className="fw-semibold">{appointment.customer?.name}</td>
                        <td>
                          {appointment.vehicle?.make} {appointment.vehicle?.model}
                          <br />
                          <small className="text-muted">{appointment.vehicle?.licensePlate}</small>
                        </td>
                        <td>{new Date(appointment.appointmentDate).toLocaleDateString()}</td>
                        <td>{appointment.startTime} - {appointment.endTime}</td>
                        <td>
                          {appointment.services?.map((s, index) => (
                            <Badge key={index} bg="info" className="me-1">
                              {s.service?.name}
                            </Badge>
                          ))}
                        </td>
                        <td>{getStatusBadge(appointment.status)}</td>
                        <td>₹{appointment.totalAmount || 0}</td>
                        <td>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            className="me-2"
                            onClick={() => handleEdit(appointment)}
                          >
                            <i className="bi bi-pencil"></i>
                          </Button>
                          <Button
                            variant="outline-success"
                            size="sm"
                            className="me-2"
                            onClick={() => handleStatusChange(appointment._id, 'Completed')}
                            disabled={appointment.status === 'Completed'}
                          >
                            <i className="bi bi-check"></i>
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDelete(appointment._id)}
                          >
                            <i className="bi bi-trash"></i>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Add/Edit Appointment Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingAppointment ? 'Edit Appointment' : 'Book New Appointment'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Customer *</Form.Label>
                  <Form.Select
                    name="customer"
                    value={formData.customer}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select Customer</option>
                    {customers.map((customer) => (
                      <option key={customer._id} value={customer._id}>
                        {customer.name} ({customer.email})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Vehicle *</Form.Label>
                  <Form.Select
                    name="vehicle"
                    value={formData.vehicle}
                    onChange={handleInputChange}
                    required
                    disabled={!formData.customer}
                  >
                    <option value="">Select Vehicle</option>
                    {getFilteredVehicles().map((vehicle) => (
                      <option key={vehicle._id} value={vehicle._id}>
                        {vehicle.make} {vehicle.model} ({vehicle.licensePlate})
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Appointment Date *</Form.Label>
                  <DatePicker
                    selected={formData.appointmentDate}
                    onChange={handleDateChange}
                    dateFormat="yyyy-MM-dd"
                    minDate={new Date()}
                    className="form-control"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Time *</Form.Label>
                  <Form.Control
                    type="time"
                    name="startTime"
                    value={formData.startTime}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>End Time *</Form.Label>
                  <Form.Control
                    type="time"
                    name="endTime"
                    value={formData.endTime}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Assigned Mechanic</Form.Label>
                  <Form.Select
                    name="assignedMechanic"
                    value={formData.assignedMechanic}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Mechanic</option>
                    {mechanics.map((mechanic) => (
                      <option key={mechanic._id} value={mechanic._id}>
                        {mechanic.username} {mechanic.employeeId ? `(${mechanic.employeeId})` : ''}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Services *</Form.Label>
              {formData.services.length === 0 && (
                <div className="alert alert-warning mb-2">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  Please select at least one service
                </div>
              )}
              <div className="border rounded p-3" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                {services.length === 0 ? (
                  <div className="text-center text-muted py-3">
                    <i className="bi bi-tools fs-1"></i>
                    <p>No services available. Please add services first.</p>
                  </div>
                ) : (
                  services.map((service) => (
                    <div key={service._id} className="mb-2">
                      <Form.Check
                        type="checkbox"
                        id={`service-${service._id}`}
                        label={`${service.name} - ₹${service.price} (${service.duration} min)`}
                        checked={formData.services.some(s => s.service === service._id)}
                        onChange={(e) => handleServiceChange(service._id, e.target.checked)}
                      />
                      {formData.services.some(s => s.service === service._id) && (
                        <div className="ms-4">
                          <Form.Control
                            type="number"
                            min="1"
                            value={formData.services.find(s => s.service === service._id)?.quantity || 1}
                            onChange={(e) => handleServiceQuantityChange(service._id, e.target.value)}
                            style={{ width: '80px' }}
                          />
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
              {formData.services.length > 0 && (
                <div className="mt-2">
                  <small className="text-success">
                    <i className="bi bi-check-circle me-1"></i>
                    {formData.services.length} service(s) selected
                  </small>
                </div>
              )}
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Notes</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Internal notes"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Customer Notes</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="customerNotes"
                    value={formData.customerNotes}
                    onChange={handleInputChange}
                    placeholder="Notes visible to customer"
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingAppointment ? 'Update Appointment' : 'Book Appointment'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default Appointments;
