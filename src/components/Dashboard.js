import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Badge, Alert } from 'react-bootstrap';
import apiClient from '../api/axios';

const Dashboard = () => {
  const [stats, setStats] = useState({
    completedJobs: 0,
    totalJobs: 0,
    // todayAvailableMechanics: 0,
    pendingJobs: 0
  });
  const [jobAnalytics, setJobAnalytics] = useState({
    statusDistribution: {},
    priorityDistribution: {},
    jobTypeDistribution: {},
    monthlyTrends: [],
    mechanicPerformance: [],
    averageCompletionTime: 0
  });
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState('');
  const [userInfo, setUserInfo] = useState(null);
  const [mechanicProfile, setMechanicProfile] = useState(null); // New state for mechanic profile
  const [myJobs, setMyJobs] = useState([]);
  const [myStats, setMyStats] = useState({
    assignedJobs: 0,
    inProgressJobs: 0,
    completedJobs: 0,
    totalEarnings: 0
  });

  useEffect(() => {
    // Get user role from token first
    const token = localStorage.getItem('token');
    if (token) {
      const payload = JSON.parse(atob(token.split('.')[1]));
      setUserRole(payload.role);
      setUserInfo(payload);
      
      // If mechanic, fetch detailed profile
      if (payload.role === 'mechanic') {
        fetchMechanicProfile();
      }
      
      // Fetch dashboard data after setting user role
      fetchDashboardData(payload.role);
      
      // Fetch analytics for admin
      if (payload.role === 'admin') {
        fetchJobAnalytics();
      }
    }

    // Auto-refresh dashboard data every 30 seconds for real-time updates
    const interval = setInterval(() => {
      const token = localStorage.getItem('token');
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        fetchDashboardData(payload.role);
        
        // Refresh analytics for admin
        if (payload.role === 'admin') {
          fetchJobAnalytics();
        }
      }
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, []); // Remove userRole dependency

  const fetchMechanicProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const response = await apiClient.get('/api/auth/me', { headers });
      setMechanicProfile(response.data);
    } catch (error) {
      console.error('Failed to fetch mechanic profile:', error);
    }
  };

  const fetchTodayAvailableMechanics = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      
      console.log('Fetching attendance for date:', todayStr);
      
      // Fetch today's attendance records - use the correct endpoint
      const response = await apiClient.get(`/api/attendance?startDate=${todayStr}&endDate=${todayStr}`, { headers });
      const todayAttendance = response.data.data || response.data || [];
      
      console.log('Today attendance records:', todayAttendance);
      
      // Count mechanics who are present today (Present or Late)
      const availableCount = todayAttendance.filter(record => 
        record.status === 'Present' || record.status === 'Late'
      ).length;
      
      console.log('Available mechanics count:', availableCount);
      
      return availableCount;
    } catch (error) {
      console.error('Failed to fetch today available mechanics:', error);
      return 0;
    }
  };

  const fetchDashboardData = async (role = userRole) => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      if (role === 'mechanic') {
        // For mechanics, fetch only their assigned jobs
        const jobsRes = await apiClient.get('/api/jobs', { headers });
        const allJobs = jobsRes.data;
        
        // Get user ID from token payload
        const token = localStorage.getItem('token');
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload.userId;
        
        console.log('All jobs:', allJobs);
        console.log('Current user ID:', userId);
        console.log('User payload:', payload);
        
        // Filter jobs assigned to this mechanic
        const assignedJobs = allJobs.filter(job => job.assignedMechanic?._id === userId);
        
        console.log('Assigned jobs:', assignedJobs);
        
        setMyJobs(assignedJobs);
        setMyStats({
          assignedJobs: assignedJobs.filter(job => job.status === 'Assigned').length,
          inProgressJobs: assignedJobs.filter(job => job.status === 'In Progress').length,
          completedJobs: assignedJobs.filter(job => job.status === 'Completed').length,
          totalEarnings: 0 // Remove total earnings
        });
        
        setRecentJobs(assignedJobs.slice(0, 5));
      } else {
        // For admin/superadmin, fetch all data
        const [jobsRes, mechanicsRes] = await Promise.all([
          apiClient.get('/api/jobs', { headers }),
          apiClient.get('/api/mechanics', { headers })
        ]);

        const jobs = jobsRes.data.data || jobsRes.data || [];
        const mechanics = mechanicsRes.data;
        
        console.log('Jobs API response:', jobsRes.data);
        console.log('Jobs array:', jobs);
        console.log('Jobs length:', jobs.length);
        
        // Fetch today's available mechanics count
        const todayAvailableCount = await fetchTodayAvailableMechanics();

        const newStats = {
          completedJobs: jobs.filter(job => job.status === 'Completed').length,
          totalJobs: jobs.length,
          todayAvailableMechanics: todayAvailableCount,
          pendingJobs: jobs.filter(job => job.status === 'Pending').length
        };
        
        console.log('Setting stats:', newStats);
        console.log('Today available count being set:', todayAvailableCount);
        
        setStats(newStats);

        console.log('Setting recent jobs:', jobs.slice(0, 5));
        setRecentJobs(jobs.slice(0, 5));
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };


  // Fetch job analytics
  const fetchJobAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      // Fetch all jobs for analytics
      const jobsResponse = await apiClient.get('/api/jobs?limit=1000', { headers });
      const jobs = jobsResponse.data.data || [];
      
      // Calculate status distribution
      const statusDistribution = jobs.reduce((acc, job) => {
        acc[job.status] = (acc[job.status] || 0) + 1;
        return acc;
      }, {});
      
      // Calculate priority distribution
      const priorityDistribution = jobs.reduce((acc, job) => {
        const priority = job.priority || 'Medium';
        acc[priority] = (acc[priority] || 0) + 1;
        return acc;
      }, {});
      
      // Calculate job type distribution
      const jobTypeDistribution = jobs.reduce((acc, job) => {
        const jobType = job.jobType || 'Repair';
        acc[jobType] = (acc[jobType] || 0) + 1;
        return acc;
      }, {});
      
      // Calculate monthly trends (last 6 months)
      const monthlyTrends = [];
      const currentDate = new Date();
      for (let i = 5; i >= 0; i--) {
        const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        const monthJobs = jobs.filter(job => {
          const jobDate = new Date(job.createdAt);
          return jobDate.getFullYear() === monthDate.getFullYear() && 
                 jobDate.getMonth() === monthDate.getMonth();
        });
        monthlyTrends.push({
          month: monthDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
          count: monthJobs.length,
          completed: monthJobs.filter(job => job.status === 'Completed').length
        });
      }
      
      // Calculate mechanic performance
      const mechanicPerformance = jobs
        .filter(job => job.assignedMechanic && job.status === 'Completed')
        .reduce((acc, job) => {
          const mechanicId = job.assignedMechanic._id;
          const mechanicName = job.assignedMechanic.name;
          if (!acc[mechanicId]) {
            acc[mechanicId] = { name: mechanicName, completedJobs: 0, totalJobs: 0 };
          }
          acc[mechanicId].completedJobs++;
          acc[mechanicId].totalJobs++;
          return acc;
        }, {});
      
      // Calculate average completion time
      const completedJobs = jobs.filter(job => job.status === 'Completed' && job.completedAt);
      const totalCompletionTime = completedJobs.reduce((total, job) => {
        const startTime = new Date(job.createdAt);
        const endTime = new Date(job.completedAt);
        return total + (endTime - startTime);
      }, 0);
      const averageCompletionTime = completedJobs.length > 0 ? 
        Math.round(totalCompletionTime / completedJobs.length / (1000 * 60 * 60)) : 0; // in hours
      
      setJobAnalytics({
        statusDistribution,
        priorityDistribution,
        jobTypeDistribution,
        monthlyTrends,
        mechanicPerformance: Object.values(mechanicPerformance),
        averageCompletionTime
      });
      
    } catch (error) {
      console.error('Error fetching job analytics:', error);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      'Pending': 'warning',
      'Assigned': 'info',
      'In Progress': 'primary',
      'Completed': 'success',
      'Cancelled': 'danger'
    };
    return <Badge bg={variants[status]}>{status}</Badge>;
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

  // Mechanic Dashboard
  if (userRole === 'mechanic') {
    return (
      <Container fluid className="py-3 py-md-4 px-2 px-md-3">
        {/* Welcome Section */}
        <Row className="mb-3 mb-md-4">
          <Col>
            <Alert variant="success" className="border-0 shadow-sm">
              <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center">
                <i className="bi bi-person-check-circle fs-1 text-success me-0 me-md-3 mb-2 mb-md-0"></i>
                <div>
                  <h3 className="mb-1 text-success fw-bold fs-4 fs-md-3">
                    Welcome back, {mechanicProfile?.username || userInfo?.username}! 👋
                  </h3>
                  <p className="mb-0 text-success">
                    Ready to tackle today's jobs? Let's get started!
                  </p>
                </div>
              </div>
            </Alert>
          </Col>
        </Row>

        {/* Shop Information Section */}
        <Row className="mb-3 mb-md-4">
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-info text-white">
                <div className="d-flex align-items-center">
                  <i className="bi bi-shop me-2"></i>
                  <h5 className="mb-0">Shop Information</h5>
                </div>
              </Card.Header>
              <Card.Body className="p-3 p-md-4">
                <Row className="g-3">
                  <Col xs={12} md={6}>
                    <div className="d-flex align-items-center mb-3">
                      <i className="bi bi-building fs-2 text-info me-3"></i>
                      <div>
                        <h4 className="mb-1 text-info fw-bold">Kalyan Tyres</h4>
                        <p className="mb-0 text-muted">Premium Auto Service Center</p>
                      </div>
                    </div>
                    
                    <div className="row g-2">
                      <div className="col-6">
                        <div className="p-3 bg-light rounded text-center">
                          <i className="bi bi-geo-alt-fill text-danger fs-4 mb-2"></i>
                          <h6 className="mb-1">Location</h6>
                          <small className="text-muted">Indore, MP</small>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="p-3 bg-light rounded text-center">
                          <i className="bi bi-calendar-check text-success fs-4 mb-2"></i>
                          <h6 className="mb-1">Established</h6>
                          <small className="text-muted">2015</small>
                        </div>
                      </div>
                    </div>
                  </Col>
                  
                  <Col xs={12} md={6}>
                    <div className="p-3 bg-light rounded">
                      <h6 className="mb-3 text-primary">
                        <i className="bi bi-info-circle me-2"></i>
                        Contact Details
                      </h6>
                      <div className="row g-2">
                        <div className="col-12">
                          <div className="d-flex align-items-center mb-2">
                            <i className="bi bi-telephone text-success me-2"></i>
                            <span className="fw-bold">Phone:</span>
                            <span className="ms-2">+91 9302234561</span>
                          </div>
                        </div>
                        <div className="col-12">
                          <div className="d-flex align-items-center mb-2">
                            <i className="bi bi-envelope text-primary me-2"></i>
                            <span className="fw-bold">Email:</span>
                            <span className="ms-2">info@kalyantyres.com</span>
                          </div>
                        </div>
                        <div className="col-12">
                          <div className="d-flex align-items-center mb-2">
                            <i className="bi bi-geo-alt text-warning me-2"></i>
                            <span className="fw-bold">Address:</span>
                            <span className="ms-2">Hira nagar square, Indore</span>
                          </div>
                        </div>
                        <div className="col-12">
                          <div className="d-flex align-items-center">
                            <i className="bi bi-clock text-info me-2"></i>
                            <span className="fw-bold">Timings:</span>
                            <span className="ms-2">10:00 AM - 8:00 PM</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Col>
                </Row>
                
                {/* Services Offered */}
                <div className="mt-4">
                  <h6 className="mb-3 text-primary">
                    <i className="bi bi-tools me-2"></i>
                    Services Offered
                  </h6>
                  <Row className="g-2">
                    <Col xs={6} sm={4} md={3}>
                      <div className="p-2 bg-success text-white rounded text-center">
                        <i className="bi bi-car-front fs-5 mb-1"></i>
                        <small className="d-block">Tire Service</small>
                      </div>
                    </Col>
                    <Col xs={6} sm={4} md={3}>
                      <div className="p-2 bg-primary text-white rounded text-center">
                        <i className="bi bi-gear-fill fs-5 mb-1"></i>
                        <small className="d-block">Engine Repair</small>
                      </div>
                    </Col>
                    <Col xs={6} sm={4} md={3}>
                      <div className="p-2 bg-warning text-white rounded text-center">
                        <i className="bi bi-lightning-charge fs-5 mb-1"></i>
                        <small className="d-block">Battery Service</small>
                      </div>
                    </Col>
                    <Col xs={6} sm={4} md={3}>
                      <div className="p-2 bg-info text-white rounded text-center">
                        <i className="bi bi-droplet fs-5 mb-1"></i>
                        <small className="d-block">Oil Change</small>
                      </div>
                    </Col>
                    <Col xs={6} sm={4} md={3}>
                      <div className="p-2 bg-secondary text-white rounded text-center">
                        <i className="bi bi-shield-check fs-5 mb-1"></i>
                        <small className="d-block">Brake Service</small>
                      </div>
                    </Col>
                    <Col xs={6} sm={4} md={3}>
                      <div className="p-2 bg-dark text-white rounded text-center">
                        <i className="bi bi-wrench fs-5 mb-1"></i>
                        <small className="d-block">General Repair</small>
                      </div>
                    </Col>
                  </Row>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
        {/* Mechanic Profile Card */}
        {mechanicProfile && (
          <Row className="mb-3 mb-md-4">
            <Col>
              <Card className="border-0 shadow-sm">
                <Card.Header className="bg-primary text-white border-0">
                  <h5 className="mb-0 fs-6 fs-md-5">
                    <i className="bi bi-person-badge me-2"></i>
                    My Profile
                  </h5>
                </Card.Header>
                <Card.Body className="p-3 p-md-4">
                  <Row>
                    <Col xs={12} md={6}>
                      <h6 className="text-primary mb-3 fs-6">Personal Information</h6>
                      <p className="mb-2"><strong>Name:</strong> {mechanicProfile.username}</p>
                      <p className="mb-2"><strong>Employee ID:</strong> {mechanicProfile.employeeId}</p>
                      <p className="mb-2"><strong>Email:</strong> {mechanicProfile.email}</p>
                      <p className="mb-2"><strong>Phone:</strong> {mechanicProfile.phone}</p>
                      <p className="mb-2"><strong>Address:</strong> {mechanicProfile.address}</p>
                    </Col>
                    <Col xs={12} md={6}>
                      <h6 className="text-primary mb-3 fs-6">Work Information</h6>
                      <p className="mb-2"><strong>Specialization:</strong> {mechanicProfile.specialization}</p>
                      <p className="mb-2"><strong>Salary:</strong> ₹{mechanicProfile.salary?.toLocaleString()}</p>
                      <p className="mb-2"><strong>Jobs Completed:</strong> {mechanicProfile.totalJobsCompleted}</p>
                        <p className="mb-2"><strong>Joining Date:</strong> {new Date(mechanicProfile.joiningDate).toLocaleDateString('en-GB')}</p>
                      <p className="mb-2"><strong>Status:</strong> 
                        <span className={`badge ${mechanicProfile.isActive ? 'bg-success' : 'bg-danger'} ms-2`}>
                          {mechanicProfile.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </p>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        )}

        <Row className="mb-3 mb-md-4 g-2 g-md-3">
          <Col xs={6} md={4}>
            <Card className="text-center border-0 shadow-sm h-100">
              <Card.Body className="p-3 p-md-4">
                <div className="d-flex flex-column flex-md-row align-items-center justify-content-center mb-2">
                  <i className="bi bi-clipboard-check fs-2 fs-md-1 text-info me-0 me-md-3 mb-2 mb-md-0"></i>
                  <div>
                    <h3 className="mb-0 text-info fs-5 fs-md-4">{myStats.assignedJobs}</h3>
                    <small className="text-muted fs-6">Assigned Jobs</small>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={6} md={4}>
            <Card className="text-center border-0 shadow-sm h-100">
              <Card.Body className="p-3 p-md-4">
                <div className="d-flex flex-column flex-md-row align-items-center justify-content-center mb-2">
                  <i className="bi bi-gear-fill fs-2 fs-md-1 text-warning me-0 me-md-3 mb-2 mb-md-0"></i>
                  <div>
                    <h3 className="mb-0 text-warning fs-5 fs-md-4">{myStats.inProgressJobs}</h3>
                    <small className="text-muted fs-6">In Progress</small>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={6} md={4}>
            <Card className="text-center border-0 shadow-sm h-100">
              <Card.Body className="p-3 p-md-4">
                <div className="d-flex flex-column flex-md-row align-items-center justify-content-center mb-2">
                  <i className="bi bi-check-circle-fill fs-2 fs-md-1 text-success me-0 me-md-3 mb-2 mb-md-0"></i>
                  <div>
                    <h3 className="mb-0 text-success fs-5 fs-md-4">{myStats.completedJobs}</h3>
                    <small className="text-muted fs-6">Completed</small>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* My Jobs */}
        <Row>
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Header className="bg-primary text-white border-0">
                <h5 className="mb-0">
                  <i className="bi bi-list-task me-2"></i>
                  My Assigned Jobs
                </h5>
              </Card.Header>
              <Card.Body>
                {myJobs.length === 0 ? (
                  <div className="text-center py-4">
                    <i className="bi bi-inbox fs-1 text-muted mb-3"></i>
                    <h5 className="text-muted">No jobs assigned yet</h5>
                    <p className="text-muted">Check back later for new assignments!</p>
                  </div>
                ) : (
                  <>
                    {/* Desktop Table View */}
                    <div className="d-none d-lg-block">
                      <div className="table-responsive">
                        <Table hover>
                          <thead>
                            <tr>
                              <th>Job ID</th>
                              <th>Client</th>
                              <th>Vehicle</th>
                              <th>Job Type</th>
                              <th>Priority</th>
                              <th>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {myJobs.map((job) => (
                              <tr key={job._id}>
                                <td className="fw-bold">{job._id.slice(-6)}</td>
                                <td className="fw-semibold">{job.clientName}</td>
                                <td>
                                  {job.vehicleMake} {job.vehicleModel}
                                  <br />
                                  <small className="text-muted">{job.licensePlate}</small>
                                </td>
                                <td>{job.jobType}</td>
                                <td>
                                  <span className={`badge ${job.priority === 'High' || job.priority === 'Urgent' ? 'bg-danger' : 'bg-secondary'}`}>
                                    {job.priority}
                                  </span>
                                </td>
                                <td>{getStatusBadge(job.status)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    </div>

                    {/* Mobile Card View */}
                    <div className="d-lg-none">
                      <div className="row g-3">
                        {myJobs.map((job) => (
                          <div key={job._id} className="col-12">
                            <div className="dashboard-job-card-mobile">
                              <div className="dashboard-job-card-header">
                                <div className="dashboard-job-id-section">
                                  <span className="dashboard-job-id">#{job._id.slice(-6)}</span>
                                  <span className={`badge ${job.priority === 'High' || job.priority === 'Urgent' ? 'bg-danger' : 'bg-secondary'}`}>
                                    {job.priority}
                                  </span>
                                </div>
                                <div className="dashboard-job-status-section">
                                  {getStatusBadge(job.status)}
                                </div>
                              </div>
                              
                              <div className="dashboard-job-card-body">
                                <div className="dashboard-job-info-row">
                                  <div className="dashboard-job-info-item">
                                    <i className="bi bi-person-circle text-primary"></i>
                                    <span className="dashboard-job-info-label">Client:</span>
                                    <span className="dashboard-job-info-value">{job.clientName}</span>
                                  </div>
                                </div>
                                
                                <div className="dashboard-job-info-row">
                                  <div className="dashboard-job-info-item">
                                    <i className="bi bi-car-front text-success"></i>
                                    <span className="dashboard-job-info-label">Vehicle:</span>
                                    <span className="dashboard-job-info-value">{job.vehicleMake} {job.vehicleModel}</span>
                                  </div>
                                </div>
                                
                                <div className="dashboard-job-info-row">
                                  <div className="dashboard-job-info-item">
                                    <i className="bi bi-tools text-warning"></i>
                                    <span className="dashboard-job-info-label">Type:</span>
                                    <span className="dashboard-job-info-value">{job.jobType}</span>
                                  </div>
                                  <div className="dashboard-job-info-item">
                                    <i className="bi bi-geo-alt text-secondary"></i>
                                    <span className="dashboard-job-info-label">Plate:</span>
                                    <span className="dashboard-job-info-value">{job.licensePlate}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  // Admin/Superadmin Dashboard
  return (
    <Container fluid className="py-3 py-md-4 px-2 px-md-3">
      <Row className="mb-3 mb-md-4">
        <Col>
          <Alert variant="primary" className="border-0 shadow-sm">
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center">
              <i className="bi bi-shield-check fs-1 text-primary me-0 me-md-3 mb-2 mb-md-0"></i>
              <div>
                <h3 className="mb-1 text-primary fw-bold fs-4 fs-md-3">
                  Welcome, {userInfo?.username}! 👨‍💼
                </h3>
                <p className="mb-0 text-primary">
                  {userRole === 'superadmin' ? 'Super Admin Dashboard' : 'Admin Dashboard'} - Manage your garage operations
                </p>
              </div>
            </div>
          </Alert>
        </Col>
      </Row>

      {/* Shop Information Section */}
      <Row className="mb-3 mb-md-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-info text-white">
              <div className="d-flex align-items-center">
                <i className="bi bi-shop me-2"></i>
                <h5 className="mb-0">Shop Information</h5>
              </div>
            </Card.Header>
            <Card.Body className="p-3 p-md-4">
              <Row className="g-3">
                <Col xs={12} md={6}>
                  <div className="d-flex align-items-center mb-3">
                    <i className="bi bi-building fs-2 text-info me-3"></i>
                    <div>
                      <h4 className="mb-1 text-info fw-bold">Kalyan Tyres</h4>
                      <p className="mb-0 text-muted">Premium Auto Service Center</p>
                    </div>
                  </div>
                  
                  <div className="row g-2">
                    <div className="col-6">
                      <div className="p-3 bg-light rounded text-center">
                        <i className="bi bi-geo-alt-fill text-danger fs-4 mb-2"></i>
                        <h6 className="mb-1">Location</h6>
                        <small className="text-muted">Indore, MP</small>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="p-3 bg-light rounded text-center">
                        <i className="bi bi-calendar-check text-success fs-4 mb-2"></i>
                        <h6 className="mb-1">Established</h6>
                        <small className="text-muted">2015</small>
                      </div>
                    </div>
                  </div>
                </Col>
                
                <Col xs={12} md={6}>
                  <div className="p-3 bg-light rounded">
                    <h6 className="mb-3 text-primary">
                      <i className="bi bi-info-circle me-2"></i>
                      Contact Details
                    </h6>
                    <div className="row g-2">
                      <div className="col-12">
                        <div className="d-flex align-items-center mb-2">
                          <i className="bi bi-telephone text-success me-2"></i>
                          <span className="fw-bold">Phone:</span>
                          <span className="ms-2">+91 9302234561</span>
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="d-flex align-items-center mb-2">
                          <i className="bi bi-envelope text-primary me-2"></i>
                          <span className="fw-bold">Email:</span>
                          <span className="ms-2">info@kalyantyres.com</span>
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="d-flex align-items-center mb-2">
                          <i className="bi bi-geo-alt text-warning me-2"></i>
                          <span className="fw-bold">Address:</span>
                          <span className="ms-2">Hira nagar square, Indore</span>
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="d-flex align-items-center">
                          <i className="bi bi-clock text-info me-2"></i>
                          <span className="fw-bold">Timings:</span>
                          <span className="ms-2">10:00 AM - 8:00 PM</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Col>
              </Row>
              
              {/* Services Offered */}
              <div className="mt-4">
                <h6 className="mb-3 text-primary">
                  <i className="bi bi-tools me-2"></i>
                  Services Offered
                </h6>
                <Row className="g-2">
                  <Col xs={6} sm={4} md={3}>
                    <div className="p-2 bg-success text-white rounded text-center">
                      <i className="bi bi-car-front fs-5 mb-1"></i>
                      <small className="d-block">Tire Service</small>
                    </div>
                  </Col>
                  <Col xs={6} sm={4} md={3}>
                    <div className="p-2 bg-primary text-white rounded text-center">
                      <i className="bi bi-gear-fill fs-5 mb-1"></i>
                      <small className="d-block">Engine Repair</small>
                    </div>
                  </Col>
                  <Col xs={6} sm={4} md={3}>
                    <div className="p-2 bg-warning text-white rounded text-center">
                      <i className="bi bi-lightning-charge fs-5 mb-1"></i>
                      <small className="d-block">Battery Service</small>
                    </div>
                  </Col>
                  <Col xs={6} sm={4} md={3}>
                    <div className="p-2 bg-info text-white rounded text-center">
                      <i className="bi bi-droplet fs-5 mb-1"></i>
                      <small className="d-block">Oil Change</small>
                    </div>
                  </Col>
                  <Col xs={6} sm={4} md={3}>
                    <div className="p-2 bg-secondary text-white rounded text-center">
                      <i className="bi bi-shield-check fs-5 mb-1"></i>
                      <small className="d-block">Brake Service</small>
                    </div>
                  </Col>
                  <Col xs={6} sm={4} md={3}>
                    <div className="p-2 bg-dark text-white rounded text-center">
                      <i className="bi bi-wrench fs-5 mb-1"></i>
                      <small className="d-block">General Repair</small>
                    </div>
                  </Col>
                </Row>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <Row className="mb-3 mb-md-4 g-2 g-md-3">
        <Col xs={6} md={3}>
          <Card className="text-center border-0 shadow-sm h-100">
            <Card.Body className="p-3 p-md-4">
              <div className="d-flex flex-column flex-md-row align-items-center justify-content-center mb-2">
                <i className="bi bi-check-circle-fill fs-2 fs-md-1 text-success me-0 me-md-3 mb-2 mb-md-0"></i>
                <div>
                  <h3 className="mb-0 fs-5 fs-md-4">{stats.completedJobs}</h3>
                  <small className="text-muted fs-6">Completed Jobs</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={6} md={3}>
          <Card className="text-center border-0 shadow-sm h-100">
            <Card.Body className="p-3 p-md-4">
              <div className="d-flex flex-column flex-md-row align-items-center justify-content-center mb-2">
                <i className="bi bi-clipboard-check fs-2 fs-md-1 text-success me-0 me-md-3 mb-2 mb-md-0"></i>
                <div>
                  <h3 className="mb-0 fs-5 fs-md-4">{stats.totalJobs}</h3>
                  <small className="text-muted fs-6">Total Jobs</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
        {/* <Col xs={6} md={3}>
          <Card className="text-center border-0 shadow-sm h-100">
            <Card.Body className="p-3 p-md-4">
              <div className="d-flex flex-column flex-md-row align-items-center justify-content-center mb-2">
                <i className="bi bi-person-check fs-2 fs-md-1 text-success me-0 me-md-3 mb-2 mb-md-0"></i>
                <div>
                  <h3 className="mb-0 fs-5 fs-md-4">{stats.todayAvailableMechanics}</h3>
                  <small className="text-muted fs-6">Today Available</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col> */}
        <Col xs={6} md={3}>
          <Card className="text-center border-0 shadow-sm h-100">
            <Card.Body className="p-3 p-md-4">
              <div className="d-flex flex-column flex-md-row align-items-center justify-content-center mb-2">
                <i className="bi bi-clock fs-2 fs-md-1 text-warning me-0 me-md-3 mb-2 mb-md-0"></i>
                <div>
                  <h3 className="mb-0 fs-5 fs-md-4">{stats.pendingJobs}</h3>
                  <small className="text-muted fs-6">Pending Jobs</small>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>


      {/* Job Analytics Section */}
      <Row className="mb-3 mb-md-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-success text-white">
              <div className="d-flex align-items-center">
                <i className="bi bi-graph-up me-2"></i>
                <h5 className="mb-0">Job Analytics & Performance</h5>
              </div>
            </Card.Header>
            <Card.Body className="p-0">
              {/* Job Distribution Charts - Mobile Responsive */}
              <div className="p-2 p-md-3">
                <Row className="g-2 g-md-3">
                  {/* Status Distribution */}
                  <Col xs={12} sm={6} lg={4}>
                    <Card className="h-100 border-0 shadow-sm">
                      <Card.Body className="p-3">
                        <h6 className="mb-3 text-center">
                          <i className="bi bi-pie-chart me-2"></i>
                          Job Status
                        </h6>
                        <div className="d-flex flex-column gap-2">
                          {Object.entries(jobAnalytics.statusDistribution).map(([status, count]) => (
                            <div key={status} className="d-flex justify-content-between align-items-center p-2 bg-light rounded">
                              <div className="d-flex align-items-center">
                                <div 
                                  className="me-2 rounded" 
                                  style={{
                                    width: '10px', 
                                    height: '10px',
                                    backgroundColor: status === 'Completed' ? '#28a745' : 
                                                   status === 'Pending' ? '#ffc107' : 
                                                   status === 'In Progress' ? '#007bff' : '#6c757d'
                                  }}
                                ></div>
                                <small className="fw-bold">{status}</small>
                              </div>
                              <Badge bg="secondary" className="fs-6">{count}</Badge>
                            </div>
                          ))}
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                  
                  {/* Priority Distribution */}
                  <Col xs={12} sm={6} lg={4}>
                    <Card className="h-100 border-0 shadow-sm">
                      <Card.Body className="p-3">
                        <h6 className="mb-3 text-center">
                          <i className="bi bi-flag me-2"></i>
                          Priority
                        </h6>
                        <div className="d-flex flex-column gap-2">
                          {Object.entries(jobAnalytics.priorityDistribution).map(([priority, count]) => (
                            <div key={priority} className="d-flex justify-content-between align-items-center p-2 bg-light rounded">
                              <div className="d-flex align-items-center">
                                <div 
                                  className="me-2 rounded" 
                                  style={{
                                    width: '10px', 
                                    height: '10px',
                                    backgroundColor: priority === 'High' ? '#dc3545' : 
                                                   priority === 'Medium' ? '#ffc107' : '#28a745'
                                  }}
                                ></div>
                                <small className="fw-bold">{priority}</small>
                              </div>
                              <Badge bg="secondary" className="fs-6">{count}</Badge>
                            </div>
                          ))}
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                  
                  {/* Job Type Distribution */}
                  <Col xs={12} sm={12} lg={4}>
                    <Card className="h-100 border-0 shadow-sm">
                      <Card.Body className="p-3">
                        <h6 className="mb-3 text-center">
                          <i className="bi bi-tools me-2"></i>
                          Job Type
                        </h6>
                        <div className="d-flex flex-column gap-2">
                          {Object.entries(jobAnalytics.jobTypeDistribution).map(([jobType, count]) => (
                            <div key={jobType} className="d-flex justify-content-between align-items-center p-2 bg-light rounded">
                              <div className="d-flex align-items-center">
                                <div 
                                  className="me-2 rounded" 
                                  style={{
                                    width: '10px', 
                                    height: '10px',
                                    backgroundColor: jobType === 'Repair' ? '#007bff' : 
                                                   jobType === 'Service' ? '#28a745' : 
                                                   jobType === 'Inspection' ? '#ffc107' : '#6c757d'
                                  }}
                                ></div>
                                <small className="fw-bold">{jobType}</small>
                              </div>
                              <Badge bg="secondary" className="fs-6">{count}</Badge>
                            </div>
                          ))}
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </div>
              
              {/* Monthly Trends - Mobile Responsive */}
              {jobAnalytics.monthlyTrends.length > 0 && (
                <div className="p-2 p-md-3 border-top">
                  <h6 className="mb-3 text-center">
                    <i className="bi bi-bar-chart me-2"></i>
                    Monthly Trends (6 Months)
                  </h6>
                  
                  {/* Desktop Table */}
                  <div className="d-none d-lg-block">
                    <div className="table-responsive">
                      <Table size="sm" className="mb-0">
                        <thead>
                          <tr>
                            <th>Month</th>
                            <th>Total Jobs</th>
                            <th>Completed</th>
                            <th>Completion Rate</th>
                            <th>Visual</th>
                          </tr>
                        </thead>
                        <tbody>
                          {jobAnalytics.monthlyTrends.map((trend, index) => {
                            const completionRate = trend.count > 0 ? Math.round((trend.completed / trend.count) * 100) : 0;
                            const maxJobs = Math.max(...jobAnalytics.monthlyTrends.map(t => t.count));
                            const barWidth = maxJobs > 0 ? (trend.count / maxJobs) * 100 : 0;
                            
                            return (
                              <tr key={index}>
                                <td><small className="fw-bold">{trend.month}</small></td>
                                <td><Badge bg="primary">{trend.count}</Badge></td>
                                <td><Badge bg="success">{trend.completed}</Badge></td>
                                <td>
                                  <div className="d-flex align-items-center">
                                    <div className="progress me-2" style={{ width: '60px', height: '8px' }}>
                                      <div 
                                        className="progress-bar bg-success" 
                                        style={{ width: `${completionRate}%` }}
                                      ></div>
                                    </div>
                                    <small>{completionRate}%</small>
                                  </div>
                                </td>
                                <td>
                                  <div className="d-flex align-items-center">
                                    <div className="bg-primary me-2" style={{ width: `${barWidth}px`, height: '8px', borderRadius: '2px' }}></div>
                                    <small>{trend.count}</small>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </Table>
                    </div>
                  </div>

                  {/* Mobile Cards */}
                  <div className="d-lg-none">
                    <Row className="g-2">
                      {jobAnalytics.monthlyTrends.map((trend, index) => {
                        const completionRate = trend.count > 0 ? Math.round((trend.completed / trend.count) * 100) : 0;
                        const maxJobs = Math.max(...jobAnalytics.monthlyTrends.map(t => t.count));
                        const barWidth = maxJobs > 0 ? (trend.count / maxJobs) * 100 : 0;
                        
                        return (
                          <Col xs={6} sm={4} key={index}>
                            <Card className="h-100 border-0 shadow-sm">
                              <Card.Body className="p-3 text-center">
                                <h6 className="mb-2 text-primary">{trend.month}</h6>
                                <div className="mb-2">
                                  <Badge bg="primary" className="me-1">{trend.count}</Badge>
                                  <Badge bg="success">{trend.completed}</Badge>
                                </div>
                                <div className="mb-2">
                                  <small className="text-muted">Completion Rate</small>
                                  <div className="progress mt-1" style={{ height: '6px' }}>
                                    <div 
                                      className="progress-bar bg-success" 
                                      style={{ width: `${completionRate}%` }}
                                    ></div>
                                  </div>
                                  <small className="fw-bold">{completionRate}%</small>
                                </div>
                                <div className="mt-2">
                                  <div className="bg-primary mx-auto" style={{ width: `${barWidth}px`, height: '4px', borderRadius: '2px' }}></div>
                                </div>
                              </Card.Body>
                            </Card>
                          </Col>
                        );
                      })}
                    </Row>
                  </div>
                </div>
              )}
              
              {/* Mechanic Performance - Mobile Responsive */}
              {jobAnalytics.mechanicPerformance.length > 0 && (
                <div className="p-2 p-md-3 border-top">
                  <h6 className="mb-3 text-center">
                    <i className="bi bi-person-check me-2"></i>
                    Mechanic Performance
                  </h6>
                  
                  {/* Desktop Table */}
                  <div className="d-none d-lg-block">
                    <div className="table-responsive">
                      <Table size="sm" className="mb-0">
                        <thead>
                          <tr>
                            <th>Mechanic</th>
                            <th>Completed Jobs</th>
                            <th>Performance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {jobAnalytics.mechanicPerformance.slice(0, 5).map((mechanic, index) => (
                            <tr key={index}>
                              <td>
                                <div className="d-flex align-items-center">
                                  <i className="bi bi-person-circle me-2"></i>
                                  <small className="fw-bold">{mechanic.name}</small>
                                </div>
                              </td>
                              <td>
                                <Badge bg="success">{mechanic.completedJobs}</Badge>
                              </td>
                              <td>
                                <div className="d-flex align-items-center">
                                  <div className="progress me-2" style={{ width: '80px', height: '8px' }}>
                                    <div 
                                      className="progress-bar bg-success" 
                                      style={{ width: `${Math.min((mechanic.completedJobs / 10) * 100, 100)}%` }}
                                    ></div>
                                  </div>
                                  <small>{mechanic.completedJobs} jobs</small>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  </div>

                  {/* Mobile Cards */}
                  <div className="d-lg-none">
                    <Row className="g-2">
                      {jobAnalytics.mechanicPerformance.slice(0, 6).map((mechanic, index) => (
                        <Col xs={6} sm={4} key={index}>
                          <Card className="h-100 border-0 shadow-sm">
                            <Card.Body className="p-3 text-center">
                              <div className="mb-2">
                                <i className="bi bi-person-circle fs-4 text-primary"></i>
                              </div>
                              <h6 className="mb-2 text-primary">{mechanic.name}</h6>
                              <Badge bg="success" className="mb-2">{mechanic.completedJobs} Jobs</Badge>
                              <div className="mt-2">
                                <div className="progress" style={{ height: '6px' }}>
                                  <div 
                                    className="progress-bar bg-success" 
                                    style={{ width: `${Math.min((mechanic.completedJobs / 10) * 100, 100)}%` }}
                                  ></div>
                                </div>
                                <small className="text-muted mt-1 d-block">Performance</small>
                              </div>
                            </Card.Body>
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  </div>
                </div>
              )}
              
              {/* Performance Metrics - Mobile Responsive */}
              <div className="p-2 p-md-3 border-top bg-light">
                <Row className="g-2 g-md-3">
                  <Col xs={6} md={6}>
                    <Card className="h-100 border-0 shadow-sm">
                      <Card.Body className="p-3 text-center">
                        <i className="bi bi-clock-history fs-2 text-info mb-2"></i>
                        <h5 className="mb-1">{jobAnalytics.averageCompletionTime}h</h5>
                        <small className="text-muted">Avg. Completion Time</small>
                      </Card.Body>
                    </Card>
                  </Col>
                  <Col xs={6} md={6}>
                    <Card className="h-100 border-0 shadow-sm">
                      <Card.Body className="p-3 text-center">
                        <i className="bi bi-speedometer2 fs-2 text-warning mb-2"></i>
                        <h5 className="mb-1">
                          {stats.totalJobs > 0 ? Math.round((stats.completedJobs / stats.totalJobs) * 100) : 0}%
                        </h5>
                        <small className="text-muted">Completion Rate</small>
                      </Card.Body>
                    </Card>
                  </Col>
                </Row>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent Jobs */}
      <Row>
        <Col>
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Recent Jobs</h5>
            </Card.Header>
            <Card.Body>
              {/* Desktop Table View */}
              <div className="d-none d-lg-block">
                <div className="table-responsive">
                  <Table hover>
                    <thead>
                      <tr>
                        <th>Job ID</th>
                        <th>Client</th>
                        <th>Vehicle</th>
                        <th>Job Type</th>
                        <th>Status</th>
                        <th>Assigned To</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentJobs.map((job) => (
                        <tr key={job._id}>
                          <td>{job._id.slice(-6)}</td>
                          <td className="fw-semibold">{job.clientName}</td>
                          <td>
                            {job.vehicleMake} {job.vehicleModel}
                            <br />
                            <small className="text-muted">{job.licensePlate}</small>
                          </td>
                          <td>{job.jobType}</td>
                          <td>{getStatusBadge(job.status)}</td>
                          <td>{job.assignedMechanic?.username || 'Unassigned'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              </div>

              {/* Mobile Card View */}
              <div className="d-lg-none">
                <div className="row g-3">
                  {recentJobs.map((job) => (
                    <div key={job._id} className="col-12">
                      <div className="dashboard-job-card-mobile">
                        <div className="dashboard-job-card-header">
                          <div className="dashboard-job-id-section">
                            <span className="dashboard-job-id">#{job._id.slice(-6)}</span>
                            {getStatusBadge(job.status)}
                          </div>
                        </div>
                        
                        <div className="dashboard-job-card-body">
                          <div className="dashboard-job-info-row">
                            <div className="dashboard-job-info-item">
                              <i className="bi bi-person-circle text-primary"></i>
                              <span className="dashboard-job-info-label">Client:</span>
                              <span className="dashboard-job-info-value">{job.clientName}</span>
                            </div>
                          </div>
                          
                          <div className="dashboard-job-info-row">
                            <div className="dashboard-job-info-item">
                              <i className="bi bi-car-front text-success"></i>
                              <span className="dashboard-job-info-label">Vehicle:</span>
                              <span className="dashboard-job-info-value">{job.vehicleMake} {job.vehicleModel}</span>
                            </div>
                          </div>
                          
                          <div className="dashboard-job-info-row">
                            <div className="dashboard-job-info-item">
                              <i className="bi bi-tools text-warning"></i>
                              <span className="dashboard-job-info-label">Type:</span>
                              <span className="dashboard-job-info-value">{job.jobType}</span>
                            </div>
                          </div>
                          
                          <div className="dashboard-job-info-row">
                            <div className="dashboard-job-info-item">
                              <i className="bi bi-person-badge text-info"></i>
                              <span className="dashboard-job-info-label">Assigned:</span>
                              <span className="dashboard-job-info-value">{job.assignedMechanic?.username || 'Unassigned'}</span>
                            </div>
                          </div>
                          
                          <div className="dashboard-job-info-row">
                            <div className="dashboard-job-info-item">
                              <i className="bi bi-geo-alt text-secondary"></i>
                              <span className="dashboard-job-info-label">Plate:</span>
                              <span className="dashboard-job-info-value">{job.licensePlate}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;