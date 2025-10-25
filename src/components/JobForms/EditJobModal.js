import React, { useState, useCallback } from 'react';
import { Modal, Form, Button, Row, Col } from 'react-bootstrap';
import CustomDropdown from './CustomDropdown';

const EditJobModal = ({ 
  show, 
  onHide, 
  jobToEdit, 
  formData, 
  setFormData, 
  handleInputChange, 
  handleUpdateJob,
  vehicleData 
}) => {
  return (
    <Modal show={show} onHide={onHide} size="xl" scrollable>
      <Modal.Header closeButton>
        <Modal.Title>Edit Job</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleUpdateJob}>
          <Row>
            <Col md={6}>
              <h6>Client Information</h6>
              <Form.Group className="mb-3">
                <Form.Label>Client Name *</Form.Label>
                <Form.Control 
                  name="clientName" 
                  value={formData.clientName}
                  onChange={handleInputChange}
                  required 
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Phone *</Form.Label>
                <Form.Control 
                  name="clientPhone" 
                  value={formData.clientPhone}
                  onChange={handleInputChange}
                  required 
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Address *</Form.Label>
                <Form.Control 
                  name="clientAddress" 
                  as="textarea" 
                  rows={2}
                  value={formData.clientAddress}
                  onChange={handleInputChange}
                  required 
                />
              </Form.Group>
            </Col>
            <Col xs={12} md={6}>
              <h6>Vehicle Information</h6>
              <Form.Group className="mb-3">
                <Form.Label>Vehicle Type *</Form.Label>
                <CustomDropdown
                  title={formData.vehicleType || "Select Vehicle Type..."}
                  variant="outline-secondary"
                  size="sm"
                  className="w-100"
                  align="start"
                >
                  {['2-Wheeler', '4-Wheeler', 'Others'].map(type => (
                    <div
                      key={type}
                      style={{
                        padding: '10px 16px',
                        cursor: 'pointer',
                        backgroundColor: type === formData.vehicleType ? '#e9ecef' : 'transparent',
                        fontWeight: type === formData.vehicleType ? 'bold' : 'normal'
                      }}
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          vehicleType: type,
                          vehicleMake: '',
                          vehicleModel: ''
                        }));
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = type === formData.vehicleType ? '#e9ecef' : 'transparent'}
                    >
                      {type}
                    </div>
                  ))}
                </CustomDropdown>
              </Form.Group>
              {formData.vehicleType === 'Others' && (
                <Form.Group className="mb-3">
                  <Form.Label>Enter Vehicle Type *</Form.Label>
                  <Form.Control 
                    name="vehicleTypeOther" 
                    value={formData.vehicleTypeOther}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              )}
              <Form.Group className="mb-3">
                <Form.Label>Brand *</Form.Label>
                <CustomDropdown
                  title={formData.vehicleMake || "Select Brand..."}
                  variant="outline-secondary"
                  size="sm"
                  className="w-100"
                  align="start"
                >
                  {formData.vehicleType && vehicleData[formData.vehicleType] && Object.keys(vehicleData[formData.vehicleType]).map(brand => (
                    <div
                      key={brand}
                      style={{
                        padding: '10px 16px',
                        cursor: 'pointer',
                        backgroundColor: brand === formData.vehicleMake ? '#e9ecef' : 'transparent',
                        fontWeight: brand === formData.vehicleMake ? 'bold' : 'normal'
                      }}
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          vehicleMake: brand,
                          vehicleModel: ''
                        }));
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = brand === formData.vehicleMake ? '#e9ecef' : 'transparent'}
                    >
                      {brand}
                    </div>
                  ))}
                  {formData.vehicleType && (
                    <div
                      key="OthersBrand"
                      style={{
                        padding: '10px 16px',
                        cursor: 'pointer',
                        backgroundColor: formData.vehicleMake === 'Others' ? '#e9ecef' : 'transparent',
                        fontWeight: formData.vehicleMake === 'Others' ? 'bold' : 'normal',
                        borderTop: '1px solid #dee2e6'
                      }}
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          vehicleMake: 'Others',
                          vehicleModel: ''
                        }));
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = formData.vehicleMake === 'Others' ? '#e9ecef' : 'transparent'}
                    >
                      Others
                    </div>
                  )}
                </CustomDropdown>
              </Form.Group>
              {(formData.vehicleType === 'Others' || formData.vehicleMake === 'Others') && (
                <Form.Group className="mb-3">
                  <Form.Label>Enter Brand *</Form.Label>
                  <Form.Control 
                    name="vehicleMakeOther" 
                    value={formData.vehicleMakeOther}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              )}
              <Form.Group className="mb-3">
                <Form.Label>Model *</Form.Label>
                <CustomDropdown
                  title={formData.vehicleModel || "Select Model..."}
                  variant="outline-secondary"
                  size="sm"
                  className="w-100"
                  align="start"
                >
                  {formData.vehicleMake && formData.vehicleType && vehicleData[formData.vehicleType] && vehicleData[formData.vehicleType][formData.vehicleMake]?.map(model => (
                    <div
                      key={model}
                      style={{
                        padding: '10px 16px',
                        cursor: 'pointer',
                        backgroundColor: model === formData.vehicleModel ? '#e9ecef' : 'transparent',
                        fontWeight: model === formData.vehicleModel ? 'bold' : 'normal'
                      }}
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          vehicleModel: model
                        }));
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = model === formData.vehicleModel ? '#e9ecef' : 'transparent'}
                    >
                      {model}
                    </div>
                  ))}
                  {(formData.vehicleMake || formData.vehicleType) && (
                    <div
                      key="OthersModel"
                      style={{
                        padding: '10px 16px',
                        cursor: 'pointer',
                        backgroundColor: formData.vehicleModel === 'Others' ? '#e9ecef' : 'transparent',
                        fontWeight: formData.vehicleModel === 'Others' ? 'bold' : 'normal',
                        borderTop: '1px solid #dee2e6'
                      }}
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          vehicleModel: 'Others'
                        }));
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = formData.vehicleModel === 'Others' ? '#e9ecef' : 'transparent'}
                    >
                      Others
                    </div>
                  )}
                </CustomDropdown>
              </Form.Group>
              {(formData.vehicleType === 'Others' || formData.vehicleMake === 'Others' || formData.vehicleModel === 'Others') && (
                <Form.Group className="mb-3">
                  <Form.Label>Enter Model *</Form.Label>
                  <Form.Control 
                    name="vehicleModelOther" 
                    value={formData.vehicleModelOther}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              )}
              <Form.Group className="mb-3">
                <Form.Label>Year *</Form.Label>
                <Form.Control 
                  name="vehicleYear" 
                  type="number"
                  value={formData.vehicleYear}
                  onChange={handleInputChange}
                  required 
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Vehicle Number *</Form.Label>
                <Form.Control 
                  name="licensePlate" 
                  value={formData.licensePlate}
                  onChange={handleInputChange}
                  required 
                />
              </Form.Group>
            </Col>
          </Row>
          <hr />
          
          {/* General Service Section */}
          <Row>
            <Col>
              <h6>General Service</h6>
              
              {/* 4-Wheeler Washing */}
              {formData.vehicleType === '4-Wheeler' && (
                <div className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Washing"
                    checked={formData.generalService?.washing?.selected || false}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        generalService: {
                          ...prev.generalService,
                          washing: {
                            ...prev.generalService?.washing,
                            selected: e.target.checked
                          }
                        }
                      }));
                    }}
                  />
                  {formData.generalService?.washing?.selected && (
                    <div className="ms-4 mt-2">
                      <CustomDropdown
                        title={formData.generalService.washing.type || "Select Washing Type..."}
                        variant="outline-secondary"
                        size="sm"
                        className="w-100"
                        align="start"
                      >
                        {['top-wash', 'full-wash', 'polish'].map(type => (
                          <div
                            key={type}
                            style={{
                              padding: '10px 16px',
                              cursor: 'pointer',
                              backgroundColor: type === formData.generalService.washing.type ? '#e9ecef' : 'transparent',
                              fontWeight: type === formData.generalService.washing.type ? 'bold' : 'normal'
                            }}
                            onClick={() => {
                              setFormData(prev => ({
                                ...prev,
                                generalService: {
                                  ...prev.generalService,
                                  washing: {
                                    ...prev.generalService.washing,
                                    type: type
                                  }
                                }
                              }));
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = type === formData.generalService.washing.type ? '#e9ecef' : 'transparent'}
                          >
                            {type === 'top-wash' ? 'Top Wash' : type === 'full-wash' ? 'Full Wash' : 'Polish'}
                          </div>
                        ))}
                      </CustomDropdown>
                    </div>
                  )}
                </div>
              )}

              {/* 2-Wheeler Services */}
              {formData.vehicleType === '2-Wheeler' && (
                <div className="mb-3">
                  <Form.Check
                    type="checkbox"
                    label="Fork Repair"
                    checked={formData.generalService?.twoWheelerServices?.forkRepair || false}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        generalService: {
                          ...prev.generalService,
                          twoWheelerServices: {
                            ...prev.generalService?.twoWheelerServices,
                            forkRepair: e.target.checked
                          }
                        }
                      }));
                    }}
                  />
                  <Form.Check
                    type="checkbox"
                    label="Welding"
                    checked={formData.generalService?.twoWheelerServices?.welding || false}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        generalService: {
                          ...prev.generalService,
                          twoWheelerServices: {
                            ...prev.generalService?.twoWheelerServices,
                            welding: e.target.checked
                          }
                        }
                      }));
                    }}
                  />
                  <Form.Check
                    type="checkbox"
                    label="Show Cup Repair"
                    checked={formData.generalService?.twoWheelerServices?.showCupRepair || false}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        generalService: {
                          ...prev.generalService,
                          twoWheelerServices: {
                            ...prev.generalService?.twoWheelerServices,
                            showCupRepair: e.target.checked
                          }
                        }
                      }));
                    }}
                  />
                  
                  {/* Tyre Change */}
                  <Form.Check
                    type="checkbox"
                    label="Tyre Change"
                    checked={formData.generalService?.twoWheelerServices?.tyreChange?.selected || false}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        generalService: {
                          ...prev.generalService,
                          twoWheelerServices: {
                            ...prev.generalService?.twoWheelerServices,
                            tyreChange: {
                              ...prev.generalService?.twoWheelerServices?.tyreChange,
                              selected: e.target.checked
                            }
                          }
                        }
                      }));
                    }}
                  />
                  {formData.generalService?.twoWheelerServices?.tyreChange?.selected && (
                    <div className="ms-4 mt-2">
                      <CustomDropdown
                        title={formData.generalService.twoWheelerServices.tyreChange.type || "Select Tyre Position..."}
                        variant="outline-secondary"
                        size="sm"
                        className="w-100"
                        align="start"
                      >
                        {['front', 'rear'].map(type => (
                          <div
                            key={type}
                            style={{
                              padding: '10px 16px',
                              cursor: 'pointer',
                              backgroundColor: type === formData.generalService.twoWheelerServices.tyreChange.type ? '#e9ecef' : 'transparent',
                              fontWeight: type === formData.generalService.twoWheelerServices.tyreChange.type ? 'bold' : 'normal'
                            }}
                            onClick={() => {
                              setFormData(prev => ({
                                ...prev,
                                generalService: {
                                  ...prev.generalService,
                                  twoWheelerServices: {
                                    ...prev.generalService.twoWheelerServices,
                                    tyreChange: {
                                      ...prev.generalService.twoWheelerServices.tyreChange,
                                      type: type
                                    }
                                  }
                                }
                              }));
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = type === formData.generalService.twoWheelerServices.tyreChange.type ? '#e9ecef' : 'transparent'}
                          >
                            {type === 'front' ? 'Front' : 'Rear'}
                          </div>
                        ))}
                      </CustomDropdown>
                    </div>
                  )}

                  {/* Battery Change */}
                  <Form.Check
                    type="checkbox"
                    label="Battery Change"
                    checked={formData.generalService?.twoWheelerServices?.batteryChange?.selected || false}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        generalService: {
                          ...prev.generalService,
                          twoWheelerServices: {
                            ...prev.generalService?.twoWheelerServices,
                            batteryChange: {
                              ...prev.generalService?.twoWheelerServices?.batteryChange,
                              selected: e.target.checked
                            }
                          }
                        }
                      }));
                    }}
                  />
                  {formData.generalService?.twoWheelerServices?.batteryChange?.selected && (
                    <div className="ms-4 mt-2">
                      <Form.Control
                        type="text"
                        placeholder="Enter Battery Company Name"
                        value={formData.generalService.twoWheelerServices.batteryChange.company || ''}
                        onChange={(e) => {
                          setFormData(prev => ({
                            ...prev,
                            generalService: {
                              ...prev.generalService,
                              twoWheelerServices: {
                                ...prev.generalService.twoWheelerServices,
                                batteryChange: {
                                  ...prev.generalService.twoWheelerServices.batteryChange,
                                  company: e.target.value
                                }
                              }
                            }
                          }));
                        }}
                      />
                    </div>
                  )}

                  <Form.Check
                    type="checkbox"
                    label="Nut & Bolt"
                    checked={formData.generalService?.twoWheelerServices?.nutBolt || false}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        generalService: {
                          ...prev.generalService,
                          twoWheelerServices: {
                            ...prev.generalService?.twoWheelerServices,
                            nutBolt: e.target.checked
                          }
                        }
                      }));
                    }}
                  />

                  {/* Custom Parts */}
                  <div className="mt-3 gap-3">
                    <label className="form-label">Custom Parts</label>
                    {(formData.generalService?.twoWheelerServices?.customParts || []).map((part, index) => (
                      <div key={index} className="d-flex gap-2 mb-2">
                        <Form.Control
                          type="text"
                          placeholder="Enter part name"
                          value={part}
                          onChange={(e) => {
                            const newParts = [...(formData.generalService?.twoWheelerServices?.customParts || [])];
                            newParts[index] = e.target.value;
                            setFormData(prev => ({
                              ...prev,
                              generalService: {
                                ...prev.generalService,
                                twoWheelerServices: {
                                  ...prev.generalService?.twoWheelerServices,
                                  customParts: newParts
                                }
                              }
                            }));
                          }}
                        />
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => {
                            const newParts = (formData.generalService?.twoWheelerServices?.customParts || []).filter((_, i) => i !== index);
                            setFormData(prev => ({
                              ...prev,
                              generalService: {
                                ...prev.generalService,
                                twoWheelerServices: {
                                  ...prev.generalService?.twoWheelerServices,
                                  customParts: newParts
                                }
                              }
                            }));
                          }}
                        >
                          <i className="bi bi-trash"></i>
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          generalService: {
                            ...prev.generalService,
                            twoWheelerServices: {
                              ...prev.generalService?.twoWheelerServices,
                              customParts: [...(prev.generalService?.twoWheelerServices?.customParts || []), '']
                            }
                          }
                        }));
                      }}
                    >
                      <i className="bi bi-plus"></i> Add Part
                    </Button>
                  </div>
                </div>
              )}

              {/* Engine Service */}
              <div className="mb-3">
                <h6>Engine Service</h6>
                <Form.Check
                  type="checkbox"
                  label="Half Engine"
                  checked={formData.generalService?.engineService?.halfEngine || false}
                  onChange={(e) => {
                    setFormData(prev => ({
                      ...prev,
                      generalService: {
                        ...prev.generalService,
                        engineService: {
                          ...prev.generalService?.engineService,
                          halfEngine: e.target.checked
                        }
                      }
                    }));
                  }}
                />
                <Form.Check
                  type="checkbox"
                  label="Full Engine"
                  checked={formData.generalService?.engineService?.fullEngine || false}
                  onChange={(e) => {
                    setFormData(prev => ({
                      ...prev,
                      generalService: {
                        ...prev.generalService,
                        engineService: {
                          ...prev.generalService?.engineService,
                          fullEngine: e.target.checked
                        }
                      }
                    }));
                  }}
                />
                
                {/* Engine Oil */}
                <Form.Check
                  type="checkbox"
                  label="Engine Oil"
                  checked={formData.generalService?.engineService?.engineOil?.selected || false}
                  onChange={(e) => {
                    setFormData(prev => ({
                      ...prev,
                      generalService: {
                        ...prev.generalService,
                        engineService: {
                          ...prev.generalService?.engineService,
                          engineOil: {
                            ...prev.generalService?.engineService?.engineOil,
                            selected: e.target.checked
                          }
                        }
                      }
                    }));
                  }}
                />
                {formData.generalService?.engineService?.engineOil?.selected && (
                  <div className="ms-4 mt-2">
                    <CustomDropdown
                      title={formData.generalService.engineService.engineOil.brand || "Select Oil Brand..."}
                      variant="outline-secondary"
                      size="sm"
                      className="w-100"
                      align="start"
                    >
                      {['Castrol', 'Shell', 'Mobil', 'Valvoline', 'Motul', 'Total', 'Gulf'].map(brand => (
                        <div
                          key={brand}
                          style={{
                            padding: '10px 16px',
                            cursor: 'pointer',
                            backgroundColor: brand === formData.generalService.engineService.engineOil.brand ? '#e9ecef' : 'transparent',
                            fontWeight: brand === formData.generalService.engineService.engineOil.brand ? 'bold' : 'normal'
                          }}
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              generalService: {
                                ...prev.generalService,
                                engineService: {
                                  ...prev.generalService.engineService,
                                  engineOil: {
                                    ...prev.generalService.engineService.engineOil,
                                    brand: brand
                                  }
                                }
                              }
                            }));
                          }}
                          onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                          onMouseLeave={(e) => e.target.style.backgroundColor = brand === formData.generalService.engineService.engineOil.brand ? '#e9ecef' : 'transparent'}
                        >
                          {brand}
                        </div>
                      ))}
                    </CustomDropdown>
                  </div>
                )}
              </div>
            </Col>
          </Row>

          <hr />
          <Row>
              <Col xs={12} md={6}>
                <h6>Job Details</h6>
              <Form.Group className="mb-3">
                <Form.Label>Priority</Form.Label>
                <CustomDropdown
                  title={formData.priority || "Select Priority..."}
                  variant="outline-secondary"
                  size="sm"
                  className="w-100"
                  align="start"
                >
                  {['Low', 'Medium', 'Urgent'].map(priority => (
                    <div
                      key={priority}
                      style={{
                        padding: '10px 16px',
                        cursor: 'pointer',
                        backgroundColor: priority === formData.priority ? '#e9ecef' : 'transparent',
                        fontWeight: priority === formData.priority ? 'bold' : 'normal'
                      }}
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          priority: priority
                        }));
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = priority === formData.priority ? '#e9ecef' : 'transparent'}
                    >
                      {priority}
                    </div>
                  ))}
                </CustomDropdown>
              </Form.Group>
              </Col>
            <Col xs={12} md={6}>
              <Form.Group className="mb-3">
                <Form.Label>Job Description *</Form.Label>
                <Form.Control 
                  name="jobDescription" 
                  as="textarea" 
                  rows={4}
                  value={formData.jobDescription}
                  onChange={handleInputChange}
                  required 
                />
              </Form.Group>
            </Col>
          </Row>

          <div className="d-flex flex-column flex-md-row justify-content-end gap-2 mt-3">
            <Button variant="secondary" onClick={onHide} className="w-100 w-md-auto">
              Cancel
            </Button>
            <Button variant="primary" type="submit" className="w-100 w-md-auto">
              Update Job
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default EditJobModal;
