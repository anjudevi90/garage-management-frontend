import React from 'react';
import { Navbar as BootstrapNavbar, Nav, Dropdown } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <BootstrapNavbar bg="white" expand="lg" className="border-bottom shadow-sm sticky-top">
      <div className="container-fluid px-3 px-md-4">
        <BootstrapNavbar.Brand href="#" className="fw-bold text-primary fs-6 fs-md-5">
          <i className="bi bi-gear-fill me-2"></i>
          <span className="d-none d-sm-inline">Garage Management System</span>
          <span className="d-inline d-sm-none">GMS</span>
        </BootstrapNavbar.Brand>
        
        <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" className="border-0">
          <i className="bi bi-list fs-4"></i>
        </BootstrapNavbar.Toggle>
        
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto">
            <Dropdown>
              <Dropdown.Toggle variant="outline-primary" id="dropdown-basic" className="d-flex align-items-center">
                <i className="bi bi-person-circle me-2"></i>
                <span className="d-none d-md-inline">{user?.username}</span>
                <span className="d-inline d-md-none">Profile</span>
              </Dropdown.Toggle>
              <Dropdown.Menu className="dropdown-menu-end">
                <Dropdown.ItemText className="px-3 py-2">
                  <div className="d-flex align-items-center">
                    <i className="bi bi-person-circle me-2 fs-5"></i>
                    <div>
                      <div className="fw-semibold">{user?.username}</div>
                      <small className="text-muted">{user?.email}</small>
                    </div>
                  </div>
                </Dropdown.ItemText>
                <Dropdown.Divider />
                <Dropdown.Item onClick={logout} className="d-flex align-items-center">
                  <i className="bi bi-box-arrow-right me-2"></i>
                  Logout
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </Nav>
        </BootstrapNavbar.Collapse>
      </div>
    </BootstrapNavbar>
  );
};

export default Navbar;
