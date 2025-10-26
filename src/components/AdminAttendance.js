import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Alert, Badge, Form } from 'react-bootstrap';
import { toast } from 'react-toastify';
import apiClient from '../api/axios';
import CustomDropdown from './CustomDropdown';

const AdminAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newRecord, setNewRecord] = useState({ 
    mechanicId: '', 
    date: '', 
    status: 'Present', 
    notes: '',
    checkInTime: '09:00',
    checkOutTime: '18:00'
  });
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedMechanic, setSelectedMechanic] = useState('');
  const [todayAvailableMechanics, setTodayAvailableMechanics] = useState(0);
  const [isFiltered, setIsFiltered] = useState(false);
  
  // Pagination States
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    hasNext: false,
    hasPrev: false,
    limit: 20
  });

  useEffect(() => {
    fetchAttendance();
    fetchMechanics();
    fetchStats();
    fetchTodayAvailableMechanics();
  }, [currentMonth, currentYear, selectedMechanic, isFiltered, pagination.currentPage]);

  const fetchAttendance = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      let url;
      
      // If no filters are applied, show only last 2 days
      if (!isFiltered) {
        const today = new Date();
        const twoDaysAgo = new Date(today);
        twoDaysAgo.setDate(today.getDate() - 2);
        
        url = `/api/attendance?startDate=${twoDaysAgo.toISOString().split('T')[0]}&endDate=${today.toISOString().split('T')[0]}`;
      } else {
        // If filters are applied, show monthly data
        url = `/api/attendance?month=${currentMonth}&year=${currentYear}`;
        if (selectedMechanic) {
          url += `&mechanicId=${selectedMechanic}`;
        }
      }
      
      // Add pagination parameters
      url += `&page=${pagination.currentPage}&limit=${pagination.limit}`;
      
      const response = await apiClient.get(url, { headers });
      
      if (response.data.success) {
        setAttendance(response.data.data);
        setPagination(response.data.pagination);
      } else {
        setAttendance(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMechanics = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const response = await apiClient.get('/api/mechanics', { headers });
      setMechanics(response.data);
    } catch (error) {
      console.error('Failed to fetch mechanics:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const response = await apiClient.get(`/api/attendance/stats?month=${currentMonth}&year=${currentYear}`, { headers });
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const fetchTodayAvailableMechanics = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      
      // Fetch today's attendance records
      const response = await apiClient.get(`/api/attendance?date=${todayStr}`, { headers });
      const todayAttendance = response.data;
      
      // Count mechanics who are present today
      const availableCount = todayAttendance.filter(record => 
        record.status === 'Present' || record.status === 'Late'
      ).length;
      
      setTodayAvailableMechanics(availableCount);
    } catch (error) {
      console.error('Failed to fetch today available mechanics:', error);
    }
  };

  const handleFilterChange = () => {
    setIsFiltered(true);
    fetchAttendance();
  };

  const handleResetFilters = () => {
    setCurrentMonth(new Date().getMonth());
    setCurrentYear(new Date().getFullYear());
    setSelectedMechanic('');
    setIsFiltered(false);
  };

  const handleCreateAttendance = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      // Create check in and check out times based on manual input
      const checkInDateTime = newRecord.status === 'Absent' ? null : 
        new Date(`${newRecord.date}T${newRecord.checkInTime}:00`);
      const checkOutDateTime = newRecord.status === 'Absent' ? null : 
        new Date(`${newRecord.date}T${newRecord.checkOutTime}:00`);
      
      const payload = {
        mechanicId: newRecord.mechanicId,
        date: newRecord.date,
        status: newRecord.status,
        checkIn: checkInDateTime,
        checkOut: checkOutDateTime,
        notes: newRecord.notes
      };
      await apiClient.post('/api/attendance', payload, { headers });
      setNewRecord({ 
        mechanicId: '', 
        date: '', 
        status: 'Present', 
        notes: '',
        checkInTime: '09:00',
        checkOutTime: '18:00'
      });
      fetchAttendance();
      fetchStats();
      toast.success('Attendance saved');
    } catch (error) {
      console.error('Failed to create attendance:', error);
      if (error.response && (error.response.status === 409)) {
        toast.warning('Attendance already marked for this date');
      } else {
        toast.error('Failed to save attendance');
      }
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      'Present': 'success',
      'Absent': 'danger',
      'Late': 'warning',
      'Half Day': 'info'
    };
    return <Badge bg={variants[status]}>{status}</Badge>;
  };

  const formatTime = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  if (loading) {
    return (
      <Container fluid className="py-4">
        <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <Row className="mb-4">
        <Col>
          <Alert variant="primary" className="border-0 shadow-sm">
            <div className="d-flex align-items-center">
              <i className="bi bi-people-fill fs-1 text-primary me-3"></i>
              <div>
                <h3 className="mb-1 text-primary fw-bold">
                  Attendance Management 👥
                </h3>
                <p className="mb-0 text-primary">
                  Monitor and manage all mechanics' attendance
                </p>
              </div>
            </div>
          </Alert>
        </Col>
      </Row>

      {/* Mark Attendance */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-primary text-white border-0">
              <h6 className="mb-0">Mark Attendance</h6>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleCreateAttendance}>
                {/* Step 1: Select Mechanic */}
                <Row className="g-3 mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Mechanic *</Form.Label>
                      <div>
                        <CustomDropdown
                          title={newRecord.mechanicId ? (mechanics.find(m => m._id === newRecord.mechanicId)?.username + ' (' + mechanics.find(m => m._id === newRecord.mechanicId)?.employeeId + ')') : 'Select Mechanic'}
                          variant="outline-secondary"
                          size="sm"
                          className="w-100"
                          align="start"
                        >
                          {mechanics.map((m) => (
                            <div
                              key={m._id}
                              style={{ padding: '10px 16px', cursor: 'pointer', backgroundColor: newRecord.mechanicId === m._id ? '#e9ecef' : 'transparent', fontWeight: newRecord.mechanicId === m._id ? 'bold' : 'normal' }}
                              onClick={() => setNewRecord({ ...newRecord, mechanicId: m._id })}
                              onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                              onMouseLeave={(e) => e.target.style.backgroundColor = newRecord.mechanicId === m._id ? '#e9ecef' : 'transparent'}
                            >
                              {m.username} ({m.employeeId})
                            </div>
                          ))}
                        </CustomDropdown>
                      </div>
                    </Form.Group>
                  </Col>
                </Row>

                {/* Step 2: Select Date */}
                <Row className="g-3 mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Date *</Form.Label>
                      <Form.Control
                        type="date"
                        value={newRecord.date}
                        onChange={(e) => setNewRecord({ ...newRecord, date: e.target.value })}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>

                {/* Step 3: Select Status */}
                <Row className="g-3 mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Status *</Form.Label>
                      <div>
                        <CustomDropdown
                          title={newRecord.status}
                          variant="outline-secondary"
                          size="sm"
                          className="w-100"
                          align="start"
                        >
                          {['Present','Absent','Late','Half Day'].map(s => (
                            <div
                              key={s}
                              style={{ padding: '10px 16px', cursor: 'pointer', backgroundColor: newRecord.status === s ? '#e9ecef' : 'transparent', fontWeight: newRecord.status === s ? 'bold' : 'normal' }}
                              onClick={() => setNewRecord({ ...newRecord, status: s })}
                              onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                              onMouseLeave={(e) => e.target.style.backgroundColor = newRecord.status === s ? '#e9ecef' : 'transparent'}
                            >
                              {s}
                            </div>
                          ))}
                        </CustomDropdown>
                      </div>
                    </Form.Group>
                  </Col>
                </Row>

                {/* Step 4: Check In/Out Times */}
                <Row className="g-3 mb-3">
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>Check In Time</Form.Label>
                      <Form.Control
                        type="time"
                        value={newRecord.checkInTime}
                        onChange={(e) => setNewRecord({ ...newRecord, checkInTime: e.target.value })}
                        disabled={newRecord.status === 'Absent'}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group>
                      <Form.Label>Check Out Time</Form.Label>
                      <Form.Control
                        type="time"
                        value={newRecord.checkOutTime}
                        onChange={(e) => setNewRecord({ ...newRecord, checkOutTime: e.target.value })}
                        disabled={newRecord.status === 'Absent'}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                {/* Step 5: Notes (Optional) */}
                <Row className="g-3 mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Notes (Optional)</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        placeholder="Add any additional notes..."
                        value={newRecord.notes}
                        onChange={(e) => setNewRecord({ ...newRecord, notes: e.target.value })}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                {/* Step 6: Save Button */}
                <Row className="g-3">
                  <Col md={6}>
                    <Button type="submit" variant="success" className="w-100" size="lg">
                      <i className="bi bi-check-circle me-2"></i>
                      Save Attendance
                    </Button>
                  </Col>
                </Row>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Row className="mb-4">
        <Col md={6}>
          <Card className="border-0 shadow-sm">
            <Card.Header className={`border-0 ${isFiltered ? 'bg-warning text-dark' : 'bg-secondary text-white'}`}>
              <h6 className="mb-0">
                <i className="bi bi-funnel me-2"></i>
                Filters {isFiltered && <Badge bg="light" text="dark" className="ms-2">Active</Badge>}
              </h6>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Mechanic</Form.Label>
                    <div>
                      <CustomDropdown
                        title={selectedMechanic ? (mechanics.find(m => m._id === selectedMechanic)?.username + ' (' + mechanics.find(m => m._id === selectedMechanic)?.employeeId + ')') : 'All Mechanics'}
                        variant="outline-secondary"
                        size="sm"
                        className="w-100"
                        align="start"
                      >
                        <div
                          style={{ padding: '10px 16px', cursor: 'pointer' }}
                          onClick={() => {
                            setSelectedMechanic('');
                            handleFilterChange();
                          }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                          onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                        >
                          All Mechanics
                        </div>
                        {mechanics.map((mechanic) => (
                          <div
                            key={mechanic._id}
                            style={{ padding: '10px 16px', cursor: 'pointer', backgroundColor: selectedMechanic === mechanic._id ? '#e9ecef' : 'transparent', fontWeight: selectedMechanic === mechanic._id ? 'bold' : 'normal' }}
                            onClick={() => {
                              setSelectedMechanic(mechanic._id);
                              handleFilterChange();
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = selectedMechanic === mechanic._id ? '#e9ecef' : 'transparent'}
                          >
                            {mechanic.username} ({mechanic.employeeId})
                          </div>
                        ))}
                      </CustomDropdown>
                    </div>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Month/Year</Form.Label>
                    <div className="d-flex">
                      <div className="me-2" style={{ flex: 1 }}>
                        <CustomDropdown
                          title={monthNames[currentMonth]}
                          variant="outline-secondary"
                          size="sm"
                          className="w-100"
                          align="start"
                        >
                          {monthNames.map((month, index) => (
                            <div
                              key={index}
                              style={{
                                padding: '10px 16px',
                                cursor: 'pointer',
                                backgroundColor: currentMonth === index ? '#e9ecef' : 'transparent',
                                fontWeight: currentMonth === index ? 'bold' : 'normal'
                              }}
                              onClick={() => {
                                setCurrentMonth(index);
                                handleFilterChange();
                              }}
                              onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                              onMouseLeave={(e) => e.target.style.backgroundColor = currentMonth === index ? '#e9ecef' : 'transparent'}
                            >
                              {month}
                            </div>
                          ))}
                        </CustomDropdown>
                      </div>
                      <Form.Control
                        type="number"
                        value={currentYear}
                        onChange={(e) => {
                          setCurrentYear(parseInt(e.target.value));
                          handleFilterChange();
                        }}
                        min="2020"
                        max="2030"
                        style={{ flex: 1 }}
                      />
                    </div>
                  </Form.Group>
                </Col>
              </Row>
              
              {/* Reset Button */}
              <Row className="mt-3">
                <Col className="text-center">
                  <Button 
                    variant="outline-secondary" 
                    onClick={handleResetFilters}
                    disabled={!isFiltered}
                  >
                    <i className="bi bi-arrow-clockwise me-2"></i>
                    Reset to Last 2 Days
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-info text-white border-0">
              <h6 className="mb-0">Quick Stats</h6>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <p className="mb-1"><strong>Total Mechanics:</strong> {mechanics.length}</p>
                  <p className="mb-1"><strong>Today Available:</strong> <span className="text-success fw-bold">{todayAvailableMechanics}</span></p>
                  <p className="mb-0"><strong>Active Records:</strong> {attendance.length}</p>
                </Col>
                <Col md={6}>
                  <p className="mb-1"><strong>Month:</strong> {monthNames[currentMonth]}</p>
                  <p className="mb-0"><strong>Year:</strong> {currentYear}</p>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Stats Table */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-success text-white border-0">
              <h5 className="mb-0">
                <i className="bi bi-graph-up me-2"></i>
                Attendance Statistics
              </h5>
            </Card.Header>
            <Card.Body>
              {/* Desktop Table View */}
              <div className="d-none d-lg-block">
                <div className="table-responsive">
                  <Table hover>
                    <thead>
                      <tr>
                        <th>Mechanic</th>
                        <th>Employee ID</th>
                        <th>Total Days</th>
                        <th>Present Days</th>
                        <th>Attendance %</th>
                        {/* Removed Total Hours and Avg Hours/Day */}
                      </tr>
                    </thead>
                    <tbody>
                      {stats.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="text-center text-muted py-4">
                            No attendance statistics available for this period
                          </td>
                        </tr>
                      ) : (
                        stats.map((stat) => (
                          <tr key={stat._id}>
                            <td className="fw-bold">{stat.mechanic.username}</td>
                            <td>{stat.mechanic.employeeId}</td>
                            <td>{stat.totalDays}</td>
                            <td>{stat.presentDays}</td>
                            <td>
                              <Badge bg={stat.attendancePercentage >= 90 ? 'success' : stat.attendancePercentage >= 70 ? 'warning' : 'danger'}>
                                {Math.round(stat.attendancePercentage)}%
                              </Badge>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </div>
              </div>

              {/* Mobile Card View */}
              <div className="d-lg-none">
                {stats.length === 0 ? (
                  <div className="text-center py-4">
                    <i className="bi bi-inbox fs-1 text-muted mb-3"></i>
                    <h5 className="text-muted">No statistics available</h5>
                    <p className="text-muted">No statistics match the selected criteria</p>
                  </div>
                ) : (
                  <div className="row g-3">
                    {stats.map((stat) => (
                      <div key={stat._id} className="col-12">
                        <div className="attendance-stats-card-mobile">
                          <div className="attendance-stats-card-header">
                            <div className="attendance-stats-mechanic-section">
                              <span className="attendance-stats-mechanic">{stat.mechanic.username}</span>
                              <span className="attendance-stats-employee-id">#{stat.mechanic.employeeId}</span>
                            </div>
                            <div className="attendance-stats-percentage-section">
                              <Badge bg={stat.attendancePercentage >= 90 ? 'success' : stat.attendancePercentage >= 70 ? 'warning' : 'danger'}>
                                {Math.round(stat.attendancePercentage)}%
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="attendance-stats-card-body">
                            <div className="attendance-stats-info-row">
                              <div className="attendance-stats-info-item">
                                <i className="bi bi-calendar-check text-primary"></i>
                                <span className="attendance-stats-info-label">Total Days:</span>
                                <span className="attendance-stats-info-value">{stat.totalDays}</span>
                              </div>
                            </div>
                            
                            <div className="attendance-stats-info-row">
                              <div className="attendance-stats-info-item">
                                <i className="bi bi-check-circle text-success"></i>
                                <span className="attendance-stats-info-label">Present Days:</span>
                                <span className="attendance-stats-info-value">{stat.presentDays}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Detailed Attendance */}
      <Row>
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-warning text-dark border-0">
              <h5 className="mb-0">
                <i className="bi bi-calendar-check me-2"></i>
                Detailed Attendance Records
              </h5>
            </Card.Header>
            <Card.Body>
              {/* Desktop Table View */}
              <div className="d-none d-lg-block">
                <div className="table-responsive">
                  <Table hover>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Mechanic</th>
                        <th>Employee ID</th>
                        <th>Check In</th>
                        <th>Check Out</th>
                        <th>Status</th>
                        <th>Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center text-muted py-4">
                            No attendance records found for the selected criteria
                          </td>
                        </tr>
                      ) : (
                        attendance
                          .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
                          .map((record) => (
                          <tr key={record._id}>
                            <td className="fw-bold">{formatDate(record.date)}</td>
                            <td>{record.mechanic.username}</td>
                            <td>{record.mechanic.employeeId}</td>
                            <td>{formatTime(record.checkIn)}</td>
                            <td>{formatTime(record.checkOut)}</td>
                            <td>{getStatusBadge(record.status)}</td>
                            <td>{record.notes || '-'}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </Table>
                </div>
              </div>

              {/* Mobile Card View */}
              <div className="d-lg-none">
                {attendance.length === 0 ? (
                  <div className="text-center py-4">
                    <i className="bi bi-inbox fs-1 text-muted mb-3"></i>
                    <h5 className="text-muted">No attendance records found</h5>
                    <p className="text-muted">No records match the selected criteria</p>
                  </div>
                ) : (
                  <div className="row g-3">
                    {attendance
                      .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
                      .map((record) => (
                      <div key={record._id} className="col-12">
                        <div className="attendance-card-mobile">
                          <div className="attendance-card-header">
                            <div className="attendance-date-section">
                              <span className="attendance-date">{formatDate(record.date)}</span>
                              {getStatusBadge(record.status)}
                            </div>
                          </div>
                          
                          <div className="attendance-card-body">
                            <div className="attendance-info-row">
                              <div className="attendance-info-item">
                                <i className="bi bi-person-circle text-primary"></i>
                                <span className="attendance-info-label">Mechanic:</span>
                                <span className="attendance-info-value">{record.mechanic.username}</span>
                              </div>
                            </div>
                            
                            <div className="attendance-info-row">
                              <div className="attendance-info-item">
                                <i className="bi bi-person-badge text-info"></i>
                                <span className="attendance-info-label">Employee ID:</span>
                                <span className="attendance-info-value">{record.mechanic.employeeId}</span>
                              </div>
                            </div>
                            
                            <div className="attendance-info-row">
                              <div className="attendance-info-item">
                                <i className="bi bi-clock text-success"></i>
                                <span className="attendance-info-label">Check In:</span>
                                <span className="attendance-info-value">{formatTime(record.checkIn)}</span>
                              </div>
                            </div>
                            
                            <div className="attendance-info-row">
                              <div className="attendance-info-item">
                                <i className="bi bi-clock-fill text-danger"></i>
                                <span className="attendance-info-label">Check Out:</span>
                                <span className="attendance-info-value">{formatTime(record.checkOut)}</span>
                              </div>
                            </div>
                            
                            {record.notes && (
                              <div className="attendance-info-row">
                                <div className="attendance-info-item">
                                  <i className="bi bi-sticky text-warning"></i>
                                  <span className="attendance-info-label">Notes:</span>
                                  <span className="attendance-info-value">{record.notes}</span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminAttendance;
