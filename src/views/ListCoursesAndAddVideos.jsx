import React, { useEffect, useState } from "react";
import { Card, Button, Row, Col, Spinner, Badge } from "react-bootstrap";
import { CourseApi } from "../services/api/course.api";
import { useNavigate } from "react-router-dom";
import LoaderOverlay from "../components/LoaderOverlay";

const AdminCourseListPage = ({
  onCreateNew,
  onUploadVideo,
  onCourseSelect = () => {},
  onDeleteCourse = () => {},
}) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedCourseId, setExpandedCourseId] = useState(null);
  const [TotalVideos, setTotalVideos] = useState(0);
  const navigate = useNavigate();

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await CourseApi.getCourses();
      setCourses(res.data || []);
      setTotalVideos(res.totalVideos || 0);
    } catch (err) {
      console.error("Error fetching courses:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleDeleteCourse = async (courseId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this course?");
    if (!confirmDelete) return;

    setIsLoading(true);
    try {
      const response = await CourseApi.deleteCourse(courseId);
      if (response.success) {
        alert("Course deleted successfully.");
        await fetchCourses(); // Refresh course list
      } else {
        alert("Failed to delete course.");
      }
    } catch (error) {
      console.error("Error deleting course:", error);
      alert("Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTogglePublish = async (courseId, newStatus) => {
    setIsLoading(true);
    try {
      const res = await CourseApi.updateCourseStatus(courseId, newStatus);
      console.log("Update Status Response:", res);
      if (res.success) {
        await fetchCourses();
      } else {
        alert("Failed to update status");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating course status");
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading courses...</p>
      </div>
    );
  }

  const totalCourses = courses.length;
  const averagePrice =
    courses.length > 0
      ? Math.round(courses.reduce((sum, c) => sum + (c.price || 0), 0) / courses.length)
      : 0;

  return (
    <>
      <LoaderOverlay isLoading={isLoading} />

      <div>
        {/* Stats Section */}
        <Row className="mb-4">
          <Col md={4}>
            <div className="stats-card text-center p-3 border rounded shadow-sm">
              <div className="stats-number h4">{totalCourses}</div>
              <div className="stats-label text-muted">Total Courses</div>
            </div>
          </Col>
          <Col md={4}>
            <div className="stats-card text-center p-3 border rounded shadow-sm">
              <div className="stats-number h4">{TotalVideos}</div>
              <div className="stats-label text-muted">Total Videos</div>
            </div>
          </Col>
          <Col md={4}>
            <div className="stats-card text-center p-3 border rounded shadow-sm">
              <div className="stats-number h4">₹{averagePrice.toLocaleString()}</div>
              <div className="stats-label text-muted">Avg Price</div>
            </div>
          </Col>
        </Row>

        <h2 className="section-title mb-4">
          <i className="bi bi-collection-play-fill me-2"></i>
          Course Management
        </h2>

        <Row>
          {courses.map((course) => (
            <Col lg={4} md={6} className="mb-4" key={course._id}>
              <Card
                className="course-card shadow-sm h-100 d-flex flex-column"
                onClick={() => onCourseSelect(course)}
                style={{ cursor: "pointer" }}
              >
                <div className="position-relative">
                  <Card.Img
                    variant="top"
                    src={course.image || "https://via.placeholder.com/300x180"}
                    className="w-100"
                    style={{
                      height: "250px",
                      objectFit: "cover",
                      borderTopLeftRadius: "0.375rem",
                      borderTopRightRadius: "0.375rem",
                    }}
                  />
                  <Badge
                    bg="success"
                    className="price-badge position-absolute top-0 end-0 m-2"
                  >
                    ₹{course.price}
                  </Badge>

                  {/* Overlay Content */}
                  <div
                    className="position-absolute bottom-0 start-0 end-0 p-2 text-white"
                    style={{
                      background: "rgba(0, 0, 0, 0.6)",
                      fontSize: "0.85rem",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span>👥 {course.enrolledStudents || 0} Enrolled</span>
                     <div className="d-flex align-items-center gap-1">
      <span className="small">
        {course.status === "Published" ? "Published" : "Draft"}
      </span>
      <div className="form-check form-switch text-white m-0">
        <input
          className="form-check-input"
          type="checkbox"
          checked={course.status === "Published"}
          onChange={(e) => {
            e.stopPropagation();
            handleTogglePublish(course._id, e.target.checked);
          }}
          title={course.status === "Published" ? "Published" : "Draft"}
        />
      </div>
    </div>
                  </div>
                </div>

                <Card.Body className="d-flex flex-column">
                  <Card.Title className="course-title fw-bold">{course.title}</Card.Title>
                  <Card.Text
                    className="text-muted mb-3"
                    style={{
                      maxHeight: expandedCourseId === course._id ? "none" : "3.6em",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      transition: "max-height 0.3s ease",
                    }}
                  >
                    {(course.content || "").length <= 80
                      ? course.content
                      : expandedCourseId === course._id
                      ? course.content
                      : `${course.content.slice(0, 80)}...`}
                    {course.content?.length > 80 && (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedCourseId(
                            expandedCourseId === course._id ? null : course._id
                          );
                        }}
                        style={{
                          color: "#007bff",
                          cursor: "pointer",
                          marginLeft: "5px",
                          fontWeight: "500",
                        }}
                      >
                        {expandedCourseId === course._id ? " Read Less" : " Read More"}
                      </span>
                    )}
                  </Card.Text>

                  <div className="mt-auto">
                    <Row>
                      <Col xs={6}>
                        <Button
                          variant="danger"
                          className="w-100 fw-semibold"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCourse(course._id);
                          }}
                          style={{
                            background: "linear-gradient(45deg, #ff416c, #ff4b2b)",
                            border: "none",
                            borderRadius: "8px",
                          }}
                        >
                          <i className="bi bi-trash-fill me-2"></i>
                          Delete
                        </Button>
                      </Col>
                      <Col xs={6}>
                        <Button
                          variant="primary"
                          className="w-100 fw-semibold"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/account/course-details/${course._id}`, {
                              state: {
                                title: course.title,
                                image: course.image,
                                price: course.price,
                                content: course.content,
                              },
                            });
                          }}
                          style={{
                            background: "linear-gradient(45deg, #667eea, #764ba2)",
                            border: "none",
                            borderRadius: "8px",
                          }}
                        >
                          <i className="bi bi-gear-fill me-2"></i>
                          Manage
                        </Button>
                      </Col>
                    </Row>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </>
  );
};

export default AdminCourseListPage;
