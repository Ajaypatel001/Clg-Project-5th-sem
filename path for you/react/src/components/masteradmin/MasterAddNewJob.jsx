// MasterAddNewJob.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import '../../css/masteradmin/MasterJobsManagement.css';
import "../../css/p&r/PnRJobDetails.css";

const MasterAddNewJob = () => {
  const navigate = useNavigate();
  const [jobDetails, setJobDetails] = useState({
    jobtitle: "",
    job_company: "",
    jobLocation: "",
    salary_LPA: "",
    experience: "",
    working_home: "",
    description: "",
    responsibility: "",
    requirements: "",
    qualification: "",
    hra: "",
    pf: "",
    esic: "",
    insurance: "",
    accommodation: "",
    other_facility: "",
    contactEmail: "",
    contactPhone: "",
  });

  const handleChange = (e) => {
    setJobDetails({
      ...jobDetails,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Here you can call your API to save the job details
    console.log('New Job Details:', jobDetails);
    // After saving, navigate back to the jobs management page
    navigate('/jobs-management');
  };

  return (
    <Container className="py-4">
      <Row className="justify-content-center">
        <Col md={8}>
          <div className="bg-white p-4 rounded shadow">
            <h2 className="text-center mb-4">Add New Job</h2>
            
            <Form onSubmit={handleSubmit}>
              <h4 className="mb-3">Basic Information</h4>
              
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Job Title</Form.Label>
                    <Form.Control
                      type="text"
                      name="jobtitle"
                      value={jobDetails.jobtitle}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Company</Form.Label>
                    <Form.Control
                      type="text"
                      name="job_company"
                      value={jobDetails.job_company}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Location</Form.Label>
                    <Form.Control
                      type="text"
                      name="jobLocation"
                      value={jobDetails.jobLocation}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Salary (LPA)</Form.Label>
                    <Form.Control
                      type="text"
                      name="salary_LPA"
                      value={jobDetails.salary_LPA}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Experience Required</Form.Label>
                    <Form.Control
                      type="text"
                      name="experience"
                      value={jobDetails.experience}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Work From Home</Form.Label>
                    <Form.Select
                      name="working_home"
                      value={jobDetails.working_home}
                      onChange={handleChange}
                    >
                      <option value="">Select Option</option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                      <option value="hybrid">Hybrid</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Job Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="description"
                  value={jobDetails.description}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Responsibilities</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="responsibility"
                  value={jobDetails.responsibility}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Requirements</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="requirements"
                  value={jobDetails.requirements}
                  onChange={handleChange}
                />
              </Form.Group>

              <h4 className="mb-3 mt-4">Benefits</h4>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>HRA</Form.Label>
                    <Form.Control
                      type="text"
                      name="hra"
                      value={jobDetails.hra}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>PF</Form.Label>
                    <Form.Control
                      type="text"
                      name="pf"
                      value={jobDetails.pf}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>ESIC</Form.Label>
                    <Form.Control
                      type="text"
                      name="esic"
                      value={jobDetails.esic}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Insurance</Form.Label>
                    <Form.Control
                      type="text"
                      name="insurance"
                      value={jobDetails.insurance}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Accommodation</Form.Label>
                <Form.Control
                  type="text"
                  name="accommodation"
                  value={jobDetails.accommodation}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>Other Facilities</Form.Label>
                <Form.Control
                  type="text"
                  name="other_facility"
                  value={jobDetails.other_facility}
                  onChange={handleChange}
                />
              </Form.Group>

              <h4 className="mb-3 mt-4">Contact Information</h4>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Email</Form.Label>
                    <Form.Control
                      type="email"
                      name="contactEmail"
                      value={jobDetails.contactEmail}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Phone</Form.Label>
                    <Form.Control
                      type="tel"
                      name="contactPhone"
                      value={jobDetails.contactPhone}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <div className="d-flex justify-content-end gap-2 mt-4">
                <Button variant="secondary" onClick={() => navigate('/jobs-management')}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  Save Job
                </Button>
              </div>
            </Form>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default MasterAddNewJob;
