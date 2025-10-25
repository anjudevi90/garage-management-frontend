import React from 'react';
import { Row, Col, Form, Button } from 'react-bootstrap';
import CustomDropdown from './CustomDropdown';

const JobFilters = ({ 
  searchTerm, 
  setSearchTerm, 
  statusFilter, 
  setStatusFilter, 
  priorityFilter, 
  setPriorityFilter
}) => {
  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('');
    setPriorityFilter('');
  };

  return (
    <div className="mb-3">
      <Row>
        <Col md={3}>
          <Form.Group>
            <Form.Label>Search</Form.Label>
            <Form.Control
              type="text"
              placeholder="Search jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </Form.Group>
        </Col>
        <Col md={2}>
          <Form.Group>
            <Form.Label>Status</Form.Label>
            <CustomDropdown
              title={statusFilter || "All Status"}
              variant="outline-secondary"
              size="sm"
              className="w-100"
              align="start"
            >
              <div
                style={{
                  padding: '10px 16px',
                  cursor: 'pointer',
                  backgroundColor: !statusFilter ? '#e9ecef' : 'transparent',
                  fontWeight: !statusFilter ? 'bold' : 'normal'
                }}
                onClick={() => setStatusFilter('')}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                onMouseLeave={(e) => e.target.style.backgroundColor = !statusFilter ? '#e9ecef' : 'transparent'}
              >
                All Status
              </div>
              {['Pending', 'Assigned', 'In Progress', 'Completed', 'Cancelled'].map(status => (
                <div
                  key={status}
                  style={{
                    padding: '10px 16px',
                    cursor: 'pointer',
                    backgroundColor: status === statusFilter ? '#e9ecef' : 'transparent',
                    fontWeight: status === statusFilter ? 'bold' : 'normal'
                  }}
                  onClick={() => setStatusFilter(status)}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = status === statusFilter ? '#e9ecef' : 'transparent'}
                >
                  {status}
                </div>
              ))}
            </CustomDropdown>
          </Form.Group>
        </Col>
        <Col md={2}>
          <Form.Group>
            <Form.Label>Priority</Form.Label>
            <CustomDropdown
              title={priorityFilter || "All Priority"}
              variant="outline-secondary"
              size="sm"
              className="w-100"
              align="start"
            >
              <div
                style={{
                  padding: '10px 16px',
                  cursor: 'pointer',
                  backgroundColor: !priorityFilter ? '#e9ecef' : 'transparent',
                  fontWeight: !priorityFilter ? 'bold' : 'normal'
                }}
                onClick={() => setPriorityFilter('')}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                onMouseLeave={(e) => e.target.style.backgroundColor = !priorityFilter ? '#e9ecef' : 'transparent'}
              >
                All Priority
              </div>
              {['Low', 'Medium', 'Urgent'].map(priority => (
                <div
                  key={priority}
                  style={{
                    padding: '10px 16px',
                    cursor: 'pointer',
                    backgroundColor: priority === priorityFilter ? '#e9ecef' : 'transparent',
                    fontWeight: priority === priorityFilter ? 'bold' : 'normal'
                  }}
                  onClick={() => setPriorityFilter(priority)}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = priority === priorityFilter ? '#e9ecef' : 'transparent'}
                >
                  {priority}
                </div>
              ))}
            </CustomDropdown>
          </Form.Group>
        </Col>
        <Col md={3} className="d-flex mt-3 align-items-end">
          <Button 
            variant="outline-secondary" 
            onClick={clearFilters}
          >
            Clear Filters
          </Button>
        </Col>
      </Row>
    </div>
  );
};

export default JobFilters;
