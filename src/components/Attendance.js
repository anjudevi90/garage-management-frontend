import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Alert, Badge } from 'react-bootstrap';
// Professional calendar (install: npm i @fullcalendar/react @fullcalendar/daygrid @fullcalendar/interaction)
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';
import '@fullcalendar/common/main.css';
import '@fullcalendar/daygrid/main.css';
import apiClient from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Attendance = () => {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [stats, setStats] = useState({
    totalDays: 0,
    presentDays: 0
  });

  useEffect(() => {
    fetchAttendance();
    fetchTodayAttendance();
  }, [currentMonth, currentYear]);

  const fetchAttendance = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const response = await apiClient.get(`/api/attendance/my-attendance?month=${currentMonth}&year=${currentYear}`, { headers });
      setAttendance(response.data);
      
      // Calculate stats
      const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
      const presentDays = response.data.filter(record => record.status === 'Present').length;
      setStats({
        totalDays,
        presentDays
      });
    } catch (error) {
      console.error('Failed to fetch attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTodayAttendance = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const today = new Date();
      const response = await apiClient.get(`/api/attendance/my-attendance?month=${today.getMonth()}&year=${today.getFullYear()}`, { headers });
      
      const todayRecord = response.data.find(record => {
        const recordDate = new Date(record.date);
        return recordDate.toDateString() === today.toDateString();
      });
      
      setTodayAttendance(todayRecord);
    } catch (error) {
      console.error('Failed to fetch today attendance:', error);
    }
  };

  // Mechanics can only view calendar; admin marks attendance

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

  const canCheckIn = false;
  const canCheckOut = false;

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
          <Alert variant="info" className="border-0 shadow-sm">
            <div className="d-flex align-items-center">
              <i className="bi bi-calendar-check fs-1 text-info me-3"></i>
              <div>
                <h3 className="mb-1 text-info fw-bold">
                  My Attendance 📅
                </h3>
                <p className="mb-0 text-info">
                  Track your daily attendance and working hours
                </p>
              </div>
            </div>
          </Alert>
        </Col>
      </Row>

      {/* Calendar only view - no check-in/out for mechanics */}

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <i className="bi bi-calendar3 fs-1 text-primary mb-3"></i>
              <h3 className="text-primary fw-bold">{stats.totalDays}</h3>
              <small className="text-muted">Total Days</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <i className="bi bi-check-circle fs-1 text-success mb-3"></i>
              <h3 className="text-success fw-bold">{stats.presentDays}</h3>
              <small className="text-muted">Present Days</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <i className="bi bi-calendar2-week fs-1 text-warning mb-3"></i>
              <h3 className="text-warning fw-bold">{stats.totalDays - stats.presentDays}</h3>
              <small className="text-muted">Absent Days</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="text-center border-0 shadow-sm">
            <Card.Body>
              <i className="bi bi-percent fs-1 text-info mb-3"></i>
              <h3 className="text-info fw-bold">{Math.round((stats.presentDays / (stats.totalDays || 1)) * 100)}</h3>
              <small className="text-muted">Attendance %</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Calendar (FullCalendar) */}
      <Row>
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-secondary text-white border-0 d-flex justify-content-between align-items-center">
              <h5 className="mb-0"><i className="bi bi-calendar-month me-2"></i>Calendar</h5>
              <div className="small">
                <span className="badge bg-success me-2">P</span>
                <span className="badge bg-danger me-2">A</span>
                <span className="badge bg-info me-2 text-dark">H</span>
                <span className="badge bg-warning text-dark">L</span>
              </div>
            </Card.Header>
            <Card.Body>
              <FullCalendar
                plugins={[dayGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                headerToolbar={{ left: 'prev,next today', center: 'title', right: '' }}
                height={650}
                fixedWeekCount={false}
                dayMaxEventRows={2}
                events={attendance.map(r => ({
                  id: r._id,
                  title: r.status === 'Present' ? 'P' : r.status === 'Half Day' ? 'H' : r.status === 'Late' ? 'L' : 'A',
                  start: new Date(r.date),
                  allDay: true,
                  backgroundColor: r.status === 'Present' ? '#16a34a' : r.status === 'Half Day' ? '#0dcaf0' : r.status === 'Late' ? '#f59e0b' : '#dc3545',
                  borderColor: 'transparent',
                  textColor: r.status === 'Half Day' ? '#0b2a2e' : '#ffffff',
                  extendedProps: {
                    status: r.status,
                    checkIn: r.checkIn,
                    checkOut: r.checkOut,
                    notes: r.notes
                  }
                }))}
                eventContent={(arg) => {
                  const { status, checkIn, checkOut } = arg.event.extendedProps || {};
                  const short = arg.event.title;
                  return (
                    <div className="d-flex flex-column align-items-center">
                      <span className="fw-bold small">{short}</span>
                      <span className="text-muted tiny">{checkIn ? new Date(checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                    </div>
                  );
                }}
                eventDidMount={(info) => {
                  const { status, notes, checkIn, checkOut } = info.event.extendedProps || {};
                  const tooltip = `${status || ''}${checkIn ? `\n${new Date(checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}${notes ? `\n${notes}` : ''}`;
                  if (tooltip.trim()) {
                    info.el.setAttribute('title', tooltip);
                  }
                }}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* No modal - admins mark attendance from Admin Attendance panel */}
    </Container>
  );
};

export default Attendance;
