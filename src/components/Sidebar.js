import React, { useState } from 'react';
import { Nav } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Get user role from token
  const token = localStorage.getItem('token');
  const payload = token ? JSON.parse(atob(token.split('.')[1])) : null;
  const userRole = payload?.role;

  // Admin/Superadmin menu items
  const adminMenuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
    { path: '/jobs', label: 'Job Forms', icon: 'bi-clipboard-check' },
    { path: '/mechanics', label: 'Mechanics', icon: 'bi-person-gear' },
    { path: '/attendance', label: 'Attendance', icon: 'bi-calendar-check' },
    // { path: '/stock', label: 'Stock Management', icon: 'bi-box-seam' }
  ];

  // Mechanic menu items (without Mechanics tab)
  const mechanicMenuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
    { path: '/jobs', label: 'Job Forms', icon: 'bi-clipboard-check' },
    { path: '/attendance', label: 'Attendance', icon: 'bi-calendar-check' }
  ];

  const menuItems = userRole === 'mechanic' ? mechanicMenuItems : adminMenuItems;
  const panelTitle = userRole === 'mechanic' ? 'Mechanic Panel' : 'Admin Panel';

  const toggleMobileSidebar = () => {
    setIsMobileOpen(!isMobileOpen);
  };

  const closeMobileSidebar = () => {
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        className="btn btn-dark d-md-none position-fixed top-0 start-0 m-2"
        style={{ zIndex: 1050 }}
        onClick={toggleMobileSidebar}
      >
        <i className="bi bi-list"></i>
      </button>

      {/* Desktop Sidebar */}
      <div className="sidebar d-none d-md-flex flex-column flex-shrink-0 p-3 bg-dark" 
           style={{ width: '250px', minHeight: '100vh' }}>
        
        <div className="d-flex align-items-center mb-3 mb-md-0 me-md-auto text-white text-decoration-none">
          <i className="bi bi-gear-fill me-2 fs-4"></i>
          <span className="fs-4 fw-bold">{panelTitle}</span>
        </div>
        <hr />
        <Nav className="nav-pills flex-column mb-auto">
          {menuItems.map((item) => (
            <LinkContainer key={item.path} to={item.path}>
              <Nav.Link 
                className={`text-white ${location.pathname === item.path ? 'active' : ''}`}
              >
                <i className={`${item.icon} me-2`}></i>
                {item.label}
              </Nav.Link>
            </LinkContainer>
          ))}
        </Nav>
        <hr />
        <div className="text-white">
          <small className="text-muted">Garage Management v2.0</small>
        </div>
      </div>

      {/* Mobile Sidebar - Card Layout */}
      <div className={`mobile-sidebar-overlay d-md-none ${isMobileOpen ? 'show' : ''}`} 
           onClick={closeMobileSidebar}>
        <div className={`mobile-sidebar-card ${isMobileOpen ? 'show' : ''}`} 
             onClick={(e) => e.stopPropagation()}>
          
          {/* Mobile Sidebar Header */}
          <div className="mobile-sidebar-header">
            <div className="d-flex align-items-center">
              <i className="bi bi-gear-fill me-2 fs-4 text-white"></i>
              <span className="fs-4 fw-bold text-white">{panelTitle}</span>
            </div>
            <button 
              className="btn-close btn-close-white"
              onClick={closeMobileSidebar}
            ></button>
          </div>

          {/* Mobile Sidebar Body */}
          <div className="mobile-sidebar-body">
            <div className="mobile-nav-items">
              {menuItems.map((item) => (
                <LinkContainer key={item.path} to={item.path}>
                  <div 
                    className={`mobile-nav-item ${location.pathname === item.path ? 'active' : ''}`}
                    onClick={closeMobileSidebar}
                  >
                    <div className="mobile-nav-icon">
                      <i className={item.icon}></i>
                    </div>
                    <div className="mobile-nav-content">
                      <span className="mobile-nav-label">{item.label}</span>
                      <span className="mobile-nav-desc">
                        {item.label === 'Dashboard' && 'Overview & Analytics'}
                        {item.label === 'Job Forms' && 'Manage Jobs & Tasks'}
                        {item.label === 'Mechanics' && 'Staff Management'}
                        {item.label === 'Attendance' && 'Track Work Hours'}
                      </span>
                    </div>
                    <div className="mobile-nav-arrow">
                      <i className="bi bi-chevron-right"></i>
                    </div>
                  </div>
                </LinkContainer>
              ))}
            </div>
          </div>

          {/* Mobile Sidebar Footer */}
          <div className="mobile-sidebar-footer">
            <div className="version-info">
              <i className="bi bi-shield-check me-2"></i>
              <span>Garage Management v2.0</span>
            </div>
            <div className="user-info">
              <i className="bi bi-person-circle me-2"></i>
              <span>{userRole === 'mechanic' ? 'Mechanic' : 'Administrator'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div 
          className="d-md-none position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
          style={{ zIndex: 1030 }}
          onClick={closeMobileSidebar}
        ></div>
      )}
    </>
  );
};

export default Sidebar;
