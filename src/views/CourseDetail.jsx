import { useState, useEffect, useRef, useCallback} from "react";
import {
  Row,
  Col,
  Card,
  Button,
  Badge,
  Modal,
  Form,
  Alert, Spinner
 
} from "react-bootstrap";
import Collapse from 'react-bootstrap/Collapse';

import Hls from 'hls.js';
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { CourseApi } from "../services/api/course.api";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import LoaderOverlay from "../components/LoaderOverlay";
import { collegeApi } from "../services/api/college.api";
import { set } from "react-hook-form";
import { Play, Edit3, Trash2, Clock,ChevronDown, ChevronUp } from 'lucide-react';
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css"
/>


const CourseDetail = () => {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const { courseId } = useParams();
  const location = useLocation();
  const passedData = location.state || {};
  const navigate = useNavigate();
  const [courseVideos, setCourseVideos] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [totalVideos, setTotalVideos] = useState(0);
  const [selectedVideo, setSelectedVideo] = useState(null);
const [showModal, setShowModal] = useState(false);
const [initialLoad, setInitialLoad] = useState(true);
const [showEditVideoModal, setShowEditVideoModal] = useState(false);
const [groupedPlaylists, setGroupedPlaylists] = useState([]);
const [otherVideos, setOtherVideos] = useState([]);
const [openPlaylists, setOpenPlaylists] = useState({});

const [editVideoData, setEditVideoData] = useState({
  _id: "",
  title: "",
  description: "",
  thumbnail: "",
  video: null,
});
const [deletingVideoId, setDeletingVideoId] = useState(null);





const [course, setCourse] = useState({
  _id: courseId,
  title: passedData?.title ?? "",
  image: passedData?.image ?? "",
  price: passedData?.price ?? "",
  content: passedData?.content ?? "",
  videos: [],
});
// console.log("hii the course data is :", course)

  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editCourseData, setEditCourseData] = useState({
    title: "",
    content: "",
    price: "",
    image: "",
  });

  const [newVideo, setNewVideo] = useState({
    title: "",
    description: "",
    thumbnail: "",
    duration: "",
  });
  const videoRef = useRef();

  const handleFileSelect = (file) => {
    if (file && file.type.startsWith("video/")) {
      if (file.size > 500 * 1024 * 1024) {
        Swal.fire({
          icon: "warning",
          title: "File Too Large",
          text: "Please upload a video less than 500MB.",
          confirmButtonColor: "#ffc107",
        });
        return;
      }
      setSelectedFile(file);
    } else {
      Swal.fire({
        icon: "error",
        title: "Invalid File",
        text: "Please select a valid video file (MP4, AVI, MOV, WMV).",
        confirmButtonColor: "#dc3545",
      });
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };
const handleVideoClick = (video) => {
  console.log("Clicked video ID:", video._id);
  console.log("Video URL:", video.HLSLVideoUrl); 
  setSelectedVideo(video);
  setShowModal(true);
};


const handleCloseModal = () => {
  setShowModal(false);
  setSelectedVideo(null);

  // Optional: Clear the video stream from the player
  if (videoRef.current) {
    videoRef.current.pause();
    videoRef.current.src = "";
  }
};
const getVideoDuration = (file) => {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";

    video.onloadedmetadata = () => {
      window.URL.revokeObjectURL(video.src);
      resolve(video.duration); // in seconds
    };

    video.onerror = () => {
      reject("Failed to load video metadata.");
    };

    video.src = URL.createObjectURL(file);
  });
};

const handleUploadVideo = async () => {
  if (
    !selectedFile ||
    !newVideo.title.trim() ||
    !newVideo.description.trim() ||
    !(newVideo.thumbnail instanceof File)
  ) {
    Swal.fire({
      icon: "warning",
      title: "Validation Error",
      text: "Please fill in all required fields including title, description, video file, and thumbnail image.",
      confirmButtonColor: "#ffc107",
    });
    return;
  }

  try {
    const duration = await getVideoDuration(selectedFile);

    const formData = new FormData();
    formData.append("courseId", course._id);
    formData.append("video", selectedFile);
    formData.append("title", newVideo.title.trim());
    formData.append("description", newVideo.description.trim());
    formData.append("thumbnail", newVideo.thumbnail);
    formData.append("duration", duration); // 👈✅ send it here

    setLoading(true);

    const res = await CourseApi.uploadVideo(formData);

    if (res.success) {
      setLoading(false);
      Swal.fire({
        icon: "success",
        title: "Video Uploaded!",
        text: "Your video was successfully uploaded.",
        confirmButtonColor: "#198754",
      });
      setShowUploadModal(false);

      setNewVideo({
        title: "",
        description: "",
        thumbnail: "",
        duration: "",
      });
      setSelectedFile(null);
    }
  } catch (error) {
    setLoading(false);
    Swal.fire({
      icon: "error",
      title: "Upload Failed",
      text: error.message || "Something went wrong. Please try again.",
      confirmButtonColor: "#dc3545",
    });
  }
};


  const resetModal = () => {
    setNewVideo({ title: "", description: "", thumbnail: "", duration: "" });
    setSelectedFile(null);
    setShowUploadModal(false);
  };
  const onBack = () => {
    navigate(-1);
  };
  const handleUpdateCourse = async (e) => {
    e.preventDefault();

    if (
      !editCourseData.title ||
      !editCourseData.content ||
      !editCourseData.price
    ) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please fill in all required fields.",
        confirmButtonColor: "#ffc107",
      });
      return;
    }
console.log("hii the couse id is :", courseId)
    const formData = new FormData();
    formData.append("courseId", courseId);
    formData.append("title", editCourseData.title);
    formData.append("content", editCourseData.content);
    formData.append("price", editCourseData.price);

    if (editCourseData.image instanceof File) {
      formData.append("image", editCourseData.image);
    }

    try {
      setLoading(true);
console.log(formData)
      const response = await CourseApi.updateCourse(formData);

      if (response.success) {
        setLoading(false);
        Swal.fire({
          icon: "success",
          title: "Course Updated!",
          text: "The course details have been successfully updated.",
          confirmButtonColor: "#0d6efd",
        });
        setShowEditModal(false);
        navigate(-1);
      } else {
        setLoading(false);
        Swal.fire({
          icon: "error",
          title: "Update Failed",
          text: error.message,
          confirmButtonColor: "#dc3545",
        });
      }
    } catch (error) {
      setLoading(false);
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: error.message,
        confirmButtonColor: "#dc3545",
      });
    } finally {
      setLoading(false);
      setLoading(false);
    }
  };

const observer = useRef(null);

const fetchVideos = async (pageNumber) => {
  try {
    setLoadingMore(true);
    setLoading(true);

    const res = await CourseApi.getCourseVideos(courseId, pageNumber, 5);
    console.log("res is :",res)
    console.log("📦 Fetched:", res);

    if (!res.success) {
      setHasMore(false);
      return;
    }

    setTotalVideos(res.totalVideos || 0);

    // Append otherVideos
    if (res.otherVideos && res.otherVideos.length > 0) {
      setOtherVideos((prev) => [...prev, ...res.otherVideos]);
    }

    // Append groupedPlaylists by merging if already exists
    if (res.groupedPlaylists && res.groupedPlaylists.length > 0) {
      setGroupedPlaylists((prev) => {
        const updated = [...prev];
        const existingIds = new Set(prev.map(p => p._id));

        res.groupedPlaylists.forEach((incoming) => {
          const existing = updated.find(p => p._id === incoming._id);
          if (existing) {
            existing.videos = [...existing.videos, ...incoming.videos];
          } else {
            updated.push(incoming);
          }
          console.log("otherVideos are :",otherVideos)
console.log("groupedPlaylists are :",groupedPlaylists)
        });

        return updated;
      });
    }

    setHasMore(res.hasMore);
  } catch (err) {
    console.error("❌ Error fetching videos", err);
    setHasMore(false);
  } finally {
    setLoading(false);
    setLoadingMore(false);
    setInitialLoad(false);
  }
};


const lastVideoRef = useCallback(
  (node) => {
    if (loadingMore || !hasMore) return;

    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        console.log("👀 Scrolled to last, fetching next page:", page + 1);
        setPage((prev) => prev + 1);
      }
    });

    if (node) observer.current.observe(node);
  },
  [loadingMore, hasMore, page]
);


useEffect(() => {
  setCourseVideos([]);
  setPage(1);
  setHasMore(true);
  setInitialLoad(true);
}, [courseId]);

useEffect(() => {
  if (initialLoad && page !== 1) return;
  fetchVideos(page);
}, [page]);


const handleUpdateVideo = async () => {
  const formData = new FormData();

  formData.append("title", editVideoData.title);
  formData.append("description", editVideoData.description);

  if (editVideoData.thumbnail instanceof File) {
    formData.append("thumbnail", editVideoData.thumbnail);
  }

  if (editVideoData.video instanceof File) {
    formData.append("video", editVideoData.video);
  }

  try {
    setLoading(true);
    const res = await CourseApi.updateVideo(editVideoData._id, formData);
    
    if (res.success) {
      Swal.fire({
        icon: "success",
        title: "Video Updated!",
        text: "The video has been updated successfully.",
        confirmButtonColor: "#0d6efd",
      });
      setShowEditVideoModal(false);
      fetchVideos();
      setLoading(false);
    } else {
       setLoading(false);
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: res.message || "Something went wrong. Please try again.",
        confirmButtonColor: "#dc3545",
      });
    }
  } catch (err) {
     setLoading(false);
    console.error(err);
    Swal.fire({
      icon: "error",
      title: "Server Error",
      text: "Something went wrong while updating the video.",
      confirmButtonColor: "#dc3545",
    });
  }}


const handleDeleteVideo = async (videoId) => {
  const result = await Swal.fire({
    title: "Are you sure?",
    text: "This action will permanently delete the video.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
  });

  if (!result.isConfirmed) return;

  try {
    setDeletingVideoId(videoId);
    setLoading(true);

    const res = await CourseApi.deleteVideo(videoId); 

    if (res.success) {
      setLoading(false);
      Swal.fire("Deleted!", "The video has been deleted.", "success");
      setCourseVideos((prev) => prev.filter((v) => v._id !== videoId));
    } else {
      setLoading(false);
      Swal.fire("Error", res.message || "Failed to delete video.", "error");
    }
  } catch (err) {
    setLoading(false);
    console.error(err);
    Swal.fire("Error", "Server error while deleting the video.", "error");
  } finally {
        setLoading(false);
    setDeletingVideoId(null);
  }
};
useEffect(() => {
  if (selectedVideo?.HLSLVideoUrl && videoRef.current) {
    const video = videoRef.current;
    console.log("Selected video URLsssssssss:", selectedVideo.HLSLVideoUrl);

    if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(selectedVideo.HLSLVideoUrl); // ✅
      hls.attachMedia(video);
      return () => {
        hls.destroy();
      };
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = selectedVideo.HLSLVideoUrl;
    }
  }
}, [selectedVideo]);

const renderVideoCard = (video) => (
  <Card
    className="video-card shadow-sm border-0 h-100 rounded-4"
    style={{
      transition: "transform 0.4s ease, box-shadow 0.4s ease",
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = "scale(1.015)";
      e.currentTarget.style.boxShadow = "0 10px 25px rgba(0,0,0,0.1)";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = "scale(1)";
      e.currentTarget.style.boxShadow = "0 0 8px rgba(0,0,0,0.05)";
    }}
  >
    <Row className="g-0">
      <Col md={4}>
        <div
          className="position-relative"
          onClick={() => handleVideoClick(video)}
          style={{
            height: "180px",
            overflow: "hidden",
            borderTopLeftRadius: "12px",
            borderBottomLeftRadius: "12px",
            cursor: "pointer",
          }}
        >
          <img
            src={video.thumbnail}
            alt={video.title}
            className="img-fluid w-100 h-100"
            style={{ objectFit: "cover" }}
          />
          <div
            className="position-absolute top-50 start-50 translate-middle bg-dark bg-opacity-75 rounded-circle d-flex align-items-center justify-content-center"
            style={{
              width: "50px",
              height: "50px",
              transition: "all 0.3s ease-in-out",
            }}
          >
            <Play color="white" size={24} />
          </div>
          {video.duration && (
            <Badge className="position-absolute bottom-0 end-0 m-2" bg="dark">
              <Clock size={14} className="me-1" />
              {video.duration}
            </Badge>
          )}
        </div>
      </Col>
      <Col md={8}>
        <Card.Body className="p-3">
          <div className="d-flex align-items-start mb-2">
            <h6
              className="mb-0 fw-semibold fs-6 text-truncate"
              title={video.title}
            >
              {video.title}
            </h6>
          </div>
          <p
            className="text-muted small mb-2"
            style={{
              fontSize: "0.85rem",
              maxHeight: "3rem",
              overflow: "hidden",
            }}
          >
            {video.description}
          </p>
          <div className="d-flex justify-content-end gap-2">
            <Button
              variant="outline-primary"
              size="sm"
              onClick={() => {
                setEditVideoData({
                  _id: video._id,
                  title: video.title,
                  description: video.description,
                  thumbnail: video.thumbnail,
                  video: null,
                });
                setShowEditVideoModal(true);
              }}
            >
              <Edit3 size={16} />
            </Button>

            <Button
              variant="outline-danger"
              size="sm"
              disabled={deletingVideoId === video._id}
              onClick={() => handleDeleteVideo(video._id)}
            >
              {deletingVideoId === video._id ? (
                <Spinner animation="border" size="sm" />
              ) : (
                <Trash2 size={16} />
              )}
            </Button>
          </div>
        </Card.Body>
      </Col>
    </Row>
  </Card>
);

  return (
    <div>
      <LoaderOverlay loading={loading} />
      <div className="d-flex align-items-center mb-4">
        <Button
          variant="light"
          onClick={onBack}
          className="me-3 border shadow-sm"
        >
          <i className="bi bi-arrow-left me-2"></i>
          Back
        </Button>
        <Button
          variant="outline-primary"
          onClick={() => {
            setEditCourseData(course);
            setShowEditModal(true);
          }}
        >
          <i className="bi bi-pencil-square me-2"></i>
          Edit Course
        </Button>
        <h2 className="section-title m-0 d-flex align-items-center gap-2">
          <i className="bi bi-play-circle-fill text-primary"></i>
          {/* {course.title} */}
        </h2>
      </div>

      <Card className="mb-5 border-0 shadow rounded-4 overflow-hidden">
        <Row className="g-0">
          <Col md={4}>
            <div style={{ height: "300px", overflow: "hidden" }}>
              <img
              src={course?.image || 'default.jpg'} alt={course?.title || "Course"} 
              
                className="img-fluid w-100 h-100"
                style={{ objectFit: "cover" }}
              />
            </div>
          </Col>
          <Col md={8}>
            <Card.Body className="p-4">
              <div className="d-flex justify-content-between align-items-start mb-3 flex-wrap">
                <h3 className="fw-bold">{course?.title}</h3>
                <Badge
                  className="fs-6 px-3 py-2 shadow-sm"
                  style={{
                    background: "linear-gradient(45deg, #007bff, #0056b3)",
                  }}
                >
                  ₹{course?.price}
                </Badge>
              </div>
              <p className="text-muted">{course?.description}</p>
              <div className="d-flex gap-4 flex-wrap my-3">
                <span className="d-flex align-items-center">
                  <i className="bi bi-play-circle-fill text-primary me-2"></i>
                  <strong>({totalVideos})</strong>  Videos
                </span>
               
                <span className="d-flex align-items-center">
                  <i className="bi bi-people-fill text-success me-2"></i>
                 
                </span>
              </div>
        <div className="flex flex-wrap gap-4 mt-4">
  <Button
    variant="success"
    className="flex items-center gap-2 px-6 py-2 rounded-xl shadow-md hover:scale-105 transition"
    onClick={() => setShowUploadModal(true)}
  >
    <i className="bi bi-cloud-upload-fill"></i>
    Upload New Video
  </Button>

  <Button
    variant="success"
    className="flex items-center gap-2 px-6 py-2 rounded-xl shadow-md hover:scale-105 transition"
    onClick={(e) => {
          e.stopPropagation();
          navigate(`/account/add-playlist/${course._id}`, {
        
          });
        }}
  
  
  >
    <i className="bi bi-play-btn-fill"></i>
    Create Playlist
  </Button>
</div>

            </Card.Body>
          </Col>
        </Row>
      </Card>

      {/* Videos Section */}
      <h4 className="mb-4">
        <i className="bi bi-collection-play me-2"></i>
        Course Videos ({totalVideos})
      </h4>

{otherVideos.length > 0 || groupedPlaylists.length > 0 ? (
  <>
<Row>
  {/* 🟨 Uncategorized Videos */}
  {otherVideos.length > 0 && (
    <>
      <h5 className="mb-3">Uncategorized Videos</h5>
      {otherVideos.map((video) => (
        <Col lg={6} md={6} sm={12} key={video._id} className="mb-4">
          {renderVideoCard(video)}
        </Col>
      ))}
    </>
  )}

  {/* 🟦 Grouped Playlists */}
  {groupedPlaylists.map((playlist) => {
    const isOpen = openPlaylists[playlist._id] || false;

    return (
      <div key={playlist._id} className="mb-4">
        <div
          className="d-flex align-items-center justify-content-between cursor-pointer bg-light p-3 rounded-3 mb-2"
          onClick={() =>
            setOpenPlaylists((prev) => ({
              ...prev,
              [playlist._id]: !isOpen,
            }))
          }
        >
          <div className="d-flex align-items-center gap-3">
            <img
              src={playlist.thumbnail}
              alt="Thumbnail"
              width={40}
              height={40}
              className="rounded"
              style={{ objectFit: "cover" }}
            />
            <h5 className="mb-0">{playlist.title}</h5>
          </div>
          {isOpen ? <ChevronUp /> : <ChevronDown />}
        </div>

        <Collapse in={isOpen}>
          <div>
            <Row>
              {playlist.videos.map((video) => (
                <Col lg={6} md={6} sm={12} key={video._id} className="mb-4">
                  {renderVideoCard(video)}
                </Col>
              ))}
            </Row>
          </div>
        </Collapse>
      </div>
    );
  })}
</Row>


    {loadingMore && (
      <div className="text-center my-4">
        <Spinner animation="border" variant="primary" />
      </div>
    )}
  </>
) : !loadingMore ? (
  <div className="text-center py-5">
    <i
      className="bi bi-camera-video"
      style={{ fontSize: "4rem", color: "#ccc" }}
    ></i>
    <h5 className="text-muted mt-3">No videos uploaded yet</h5>
    <p className="text-muted">Click "Upload New Video" to get started</p>
  </div>
) : null}


      {/* UPLOAD VIDEO */}
      <Modal show={showUploadModal} onHide={resetModal} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title className="d-flex align-items-center gap-2">
            <i className="bi bi-cloud-upload-fill text-primary fs-4"></i>
            Upload New Video
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-4">
              <Form.Label className="fw-bold">Video File *</Form.Label>
              <div
                className={`mb-3 ${dragOver ? "dragover" : ""}`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => document.getElementById("videoFile").click()}
                style={{
                  border: "2px dashed #f0ad4e",
                  padding: "40px",
                  borderRadius: "12px",
                  textAlign: "center",
                  backgroundColor: dragOver ? "#fff3cd" : "#fffdf5",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                }}
              >
                <i className="bi bi-cloud-arrow-up fs-1 text-warning mb-2"></i>
                <h5 className="fw-semibold mb-1">
                  Drag & drop your video here
                </h5>
                <p className="text-muted small mb-2">
                  or click to browse files
                </p>
                <p className="text-muted small">
                  Supported: MP4, AVI, MOV, WMV • Max size: 500MB
                </p>
                <input
                  type="file"
                  id="videoFile"
                  accept="video/*"
                  style={{ display: "none" }}
                  onChange={(e) => handleFileSelect(e.target.files[0])}
                />
              </div>

              {selectedFile && (
                <div
                  className="d-flex justify-content-between align-items-center"
                  style={{
                    backgroundColor: "#fffbea",
                    border: "1px solid #f0ad4e",
                    borderRadius: "8px",
                    padding: "10px 15px",
                    marginTop: "10px",
                  }}
                >
                  <div>
                    <i className="bi bi-file-earmark-play-fill me-2 text-success"></i>
                    <strong>{selectedFile.name}</strong>
                    <small className="text-muted ms-2">
                      ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                    </small>
                  </div>
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => setSelectedFile(null)}
                  >
                    <i className="bi bi-x-lg"></i>
                  </Button>
                </div>
              )}
            </Form.Group>

            {/* Video Title */}
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Video Title *</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter video title"
                value={newVideo.title}
                onChange={(e) =>
                  setNewVideo({ ...newVideo, title: e.target.value })
                }
              />
            </Form.Group>

            {/* Description */}
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Description *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Enter video description"
                value={newVideo.description}
                onChange={(e) =>
                  setNewVideo({ ...newVideo, description: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Thumbnail </Form.Label>
              <Form.Control
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setNewVideo({ ...newVideo, thumbnail: e.target.files[0] })
                }
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={resetModal}>
            Cancel
          </Button>
          <Button
            variant="success"
            onClick={handleUploadVideo}
            disabled={
              !selectedFile ||
              !newVideo.title ||
              !newVideo.description ||
              !(newVideo.thumbnail instanceof File)
            }
          >
            <i className="bi bi-cloud-upload-fill me-2"></i>
            Upload Video
          </Button>
        </Modal.Footer>
      </Modal>

      {/* EDIT COURSE */}
      <Modal
        show={showEditModal}
        onHide={() => setShowEditModal(false)}
        size="lg"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title className="d-flex align-items-center gap-2">
            <i className="bi bi-pencil-square text-primary fs-4"></i>
            Edit Course Details
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <Card className="p-3 shadow-sm border-0 rounded-4">
            <Row className="g-4">
              {/* Left side image preview */}
              <Col md={5}>
                <div
                  className="rounded-3 overflow-hidden border"
                  style={{
                    height: "300px",
                    backgroundColor: "#f8f9fa",
                  }}
                >
                  <img
                    src={
                      editCourseData.image ||
                      "https://via.placeholder.com/400x300?text=No+Image"
                    }
                    alt="Course Preview"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </div>
              </Col>

              {/* Right side form inputs */}
              <Col md={7}>
                <Form>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Course Title</Form.Label>
                    <Form.Control
                      type="text"
                      value={editCourseData.title}
                      onChange={(e) =>
                        setEditCourseData({
                          ...editCourseData,
                          title: e.target.value,
                        })
                      }
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Description</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      value={editCourseData.content}
                      onChange={(e) =>
                        setEditCourseData({
                          ...editCourseData,
                          content: e.target.value,
                        })
                      }
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Price (₹)</Form.Label>
                    <Form.Control
                      type="number"
                      value={editCourseData.price}
                      onChange={(e) =>
                        setEditCourseData({
                          ...editCourseData,
                          price: e.target.value,
                        })
                      }
                    />
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Change Image</Form.Label>
                    <Form.Control
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setEditCourseData({ ...editCourseData, image: file });
                        }
                      }}
                    />
                    <small className="text-muted">
                      Max size: 2MB • JPG/PNG
                    </small>
                  </Form.Group>
                </Form>
              </Col>
            </Row>
          </Card>
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdateCourse}>
            <i className="bi bi-save2 me-2"></i>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>

{/* VIDEO MODEL  */}
   <Modal show={showModal} onHide={handleCloseModal} size="xl" centered>
  <Modal.Header closeButton>
    <Modal.Title>{selectedVideo?.title}</Modal.Title>
  </Modal.Header>
  <Modal.Body className="p-0">
    <div className="ratio ratio-16x9">
      <video
        ref={videoRef}
        controls
        className="w-100 h-100"
        style={{ objectFit: "cover" }}
      />
    </div>
  </Modal.Body>
</Modal>


{/* Edit video model  */}

<Modal show={showEditVideoModal} onHide={() => setShowEditVideoModal(false)} size="lg" centered>
  <Modal.Header closeButton>
    <Modal.Title className="d-flex align-items-center gap-2">
      <i className="bi bi-pencil-square text-primary fs-4"></i>
      Edit Video Details
    </Modal.Title>
  </Modal.Header>

  <Modal.Body>
    <Card className="p-3 shadow-sm border-0 rounded-4">
      <Row className="g-4">
        {/* Left side video/thumbnail preview */}
        <Col md={5}>
          <div
            className="rounded-3 overflow-hidden border"
            style={{
              height: "300px",
              backgroundColor: "#f8f9fa",
            }}
          >
            {editVideoData.thumbnail ? (
              <img
                src={
                  typeof editVideoData.thumbnail === "string"
                    ? editVideoData.thumbnail
                    : URL.createObjectURL(editVideoData.thumbnail)
                }
                alt="Thumbnail Preview"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            ) : (
              <div className="d-flex justify-content-center align-items-center h-100 text-muted">
                No Thumbnail
              </div>
            )}
          </div>
        </Col>

        {/* Right side inputs */}
        <Col md={7}>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Video Title</Form.Label>
              <Form.Control
                type="text"
                value={editVideoData.title}
                onChange={(e) =>
                  setEditVideoData({ ...editVideoData, title: e.target.value })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={editVideoData.description}
                onChange={(e) =>
                  setEditVideoData({
                    ...editVideoData,
                    description: e.target.value,
                  })
                }
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Replace Video (optional)</Form.Label>
              <Form.Control
                type="file"
                accept="video/*"
                onChange={(e) =>
                  setEditVideoData({ ...editVideoData, video: e.target.files[0] })
                }
              />
              <small className="text-muted">MP4, MOV, AVI • Max 500MB</small>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Replace Thumbnail (optional)</Form.Label>
              <Form.Control
                type="file"
                accept="image/*"
                onChange={(e) =>
                  setEditVideoData({ ...editVideoData, thumbnail: e.target.files[0] })
                }
              />
              <small className="text-muted">JPG, PNG, WEBP • Max 2MB</small>
            </Form.Group>
          </Form>
        </Col>
      </Row>
    </Card>
  </Modal.Body>

  <Modal.Footer>
    <Button variant="secondary" onClick={() => setShowEditVideoModal(false)}>
      Cancel
    </Button>
    <Button variant="primary" onClick={handleUpdateVideo}>
      <i className="bi bi-save2 me-2"></i>
      Save Changes
    </Button>
  </Modal.Footer>
</Modal>


    </div>
  );
};

export default CourseDetail;
