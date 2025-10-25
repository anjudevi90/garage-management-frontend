import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login, register } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = isRegister 
        ? await register({ ...formData, username: formData.email.split('@')[0] })
        : await login(formData.email, formData.password);

      if (result.success) {
        toast.success(isRegister ? 'Registration successful!' : 'Login successful!');
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center bg-light">
      <Container fluid className="px-3">
        <Row className="justify-content-center">
          <Col xs={12} sm={10} md={8} lg={6} xl={4}>
            <Card className="shadow-lg border-0">
              <Card.Body className="p-4 p-md-5">
                <div className="text-center mb-4">
                  <h2 className="fw-bold text-primary mb-2">Garage Management</h2>
                  <p className="text-muted mb-0">
                    {isRegister ? 'Create your account' : 'Sign in to your account'}
                  </p>
                </div>

                <Form onSubmit={handleSubmit}>
                  {isRegister && (
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-semibold">Username</Form.Label>
                      <Form.Control
                        type="text"
                        name="username"
                        value={formData.email.split('@')[0]}
                        onChange={handleChange}
                        required
                        placeholder="Enter username"
                        className="form-control-lg"
                      />
                    </Form.Group>
                  )}

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Email</Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder="Enter email"
                      className="form-control-lg"
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Password</Form.Label>
                    <div className="position-relative">
                      <Form.Control
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        placeholder="Enter password"
                        minLength="6"
                        className="form-control-lg pe-5"
                      />
                      <Button
                        type="button"
                        variant="link"
                        className="position-absolute top-50 end-0 translate-middle-y p-0 me-2"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{ border: 'none', background: 'none' }}
                      >
                        <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'} text-muted fs-5`}></i>
                      </Button>
                    </div>
                  </Form.Group>

                  <Button 
                    type="submit" 
                    variant="primary" 
                    className="w-100 mb-3 py-3"
                    disabled={loading}
                    size="lg"
                  >
                    {loading ? 'Please wait...' : (isRegister ? 'Register' : 'Sign In')}
                  </Button>
                </Form>

                <div className="text-center">
                  <Button
                    variant="link"
                    onClick={() => setIsRegister(!isRegister)}
                    className="text-decoration-none fw-semibold"
                  >
                    {isRegister 
                      ? 'Already have an account? Sign in' 
                      : "Don't have an account? Register"
                    }
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Login;
