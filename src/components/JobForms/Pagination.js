import React from 'react';
import { Button } from 'react-bootstrap';

const Pagination = ({ pagination, setPagination }) => {
  if (pagination.totalPages <= 1) return null;

  return (
    <div className="d-flex justify-content-between align-items-center mt-3 px-3">
      <small className="text-muted">
        Showing {((pagination.currentPage - 1) * pagination.limit) + 1} to {Math.min(pagination.currentPage * pagination.limit, pagination.totalItems)} of {pagination.totalItems} jobs
      </small>
      <div className="d-flex gap-2">
        <Button
          variant="outline-secondary"
          size="sm"
          disabled={!pagination.hasPrev}
          onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 }))}
        >
          <i className="bi bi-chevron-left"></i> Previous
        </Button>
        <span className="d-flex align-items-center px-3">
          Page {pagination.currentPage} of {pagination.totalPages}
        </span>
        <Button
          variant="outline-secondary"
          size="sm"
          disabled={!pagination.hasNext}
          onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage + 1 }))}
        >
          Next <i className="bi bi-chevron-right"></i>
        </Button>
      </div>
    </div>
  );
};

export default Pagination;
