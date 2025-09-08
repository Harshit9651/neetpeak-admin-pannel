import React, { useState, useEffect } from "react";
import { Table, Dropdown, Badge, Image, Spinner } from "react-bootstrap";
import { BlogApi } from "../services/api/blog.api";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import LoaderOverlay from "../components/LoaderOverlay";
import { set } from "react-hook-form";
import "../styles/BlogList.css"; 

// Utility to truncate title
const truncateTitle = (title, wordLimit = 7) => {
  const words = title.split(" ");
  return words.length <= wordLimit
    ? title
    : words.slice(0, wordLimit).join(" ") + "…";
};

const BlogList = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBlog, setSelectedBlog] = useState(null);
const [showModal, setShowModal] = useState(false);


  const navigate = useNavigate();

  const handleEdit = (blog) => {
    navigate(`/account/blog-editor/${blog._id}`);
  };

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
         setLoading(true);
        const response = await BlogApi.getBlogs();
        setBlogs(response.data);
      } catch (error) {
         setLoading(false);
        console.error("Error fetching blogs:", error);
      } finally {
        
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

const handleDelete = async (id) => {
  const result = await Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, delete it!",
  });

  if (result.isConfirmed) {
    try {
      setLoading(true);
      const res = await BlogApi.deleteBlog(id);

      if (res.success) {
         setLoading(false);
        setBlogs((prev) => prev.filter((b) => b._id !== id));
        Swal.fire("Deleted!", "Your blog has been deleted.", "success");
      } else {
         setLoading(false);
        Swal.fire("Error", "Failed to delete the blog.", "error");
      }
    } catch (error) {
      console.error("Delete failed:", error);
      Swal.fire("Error", "Something went wrong.", "error");
    }
  }
};
const handleBlogClick = (blog) => {
  let htmlContent = blog.content;

  blog.images?.forEach((url, i) => {
    htmlContent = htmlContent.replace(
      `data-placeholder="image_${i}"`,
      `src="${url}" alt="Image ${i}"`
    );
  });

  setSelectedBlog({ ...blog, processedContent: htmlContent });
  setShowModal(true);
};
useEffect(() => {
  if (showModal && selectedBlog) {
    const codeBlocks = document.querySelectorAll('.blog-content pre.ql-syntax');
    codeBlocks.forEach((block) => {
      const exists = block.querySelector('.copy-btn');
      if (!exists) {
        const copyBtn = document.createElement('button');
        copyBtn.innerText = "Copy";
        copyBtn.className = "copy-btn";
        copyBtn.style.position = "absolute";
        copyBtn.style.top = "8px";
        copyBtn.style.right = "12px";
        copyBtn.style.background = "#444";
        copyBtn.style.color = "#fff";
        copyBtn.style.border = "none";
        copyBtn.style.padding = "4px 8px";
        copyBtn.style.borderRadius = "4px";
        copyBtn.style.fontSize = "0.75rem";
        copyBtn.style.cursor = "pointer";

        copyBtn.onclick = () => {
          navigator.clipboard.writeText(block.innerText);
          copyBtn.innerText = "Copied!";
          setTimeout(() => (copyBtn.innerText = "Copy"), 1500);
        };

        block.appendChild(copyBtn);
      }
    });
  }
}, [showModal, selectedBlog]);


  return (

<>
<LoaderOverlay loading={loading} />
    <div className="bw-card shadow-sm rounded-3 p-4 bg-white">
      <h4 className="mb-4 fw-bold text-primary">📚My Blogs</h4>

      {loading ? (
        <div className="text-center py-4">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : (
        <div className="table-responsive">
          <Table className="table table-hover align-middle">
            <thead className="table-light">
              <tr>
                <th>NO.</th>
                <th>Thumbnail & Title</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {blogs.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center text-muted">
                    No blogs found.
                  </td>
                </tr>
              ) : (
                blogs.map((blog, index) => (
                  <tr key={blog._id}>
                    <td>{index + 1}</td>
                  <td
  className="d-flex align-items-center gap-3"
  style={{ cursor: "pointer" }}
  onClick={() => handleBlogClick(blog)}
>

                      <Image
                        src={blog.thumbnail}
                        rounded
                        onError={(e) => (e.target.src = "/fallback.jpg")}
                        style={{
                          width: "70px",
                          height: "50px",
                          objectFit: "cover",
                          border: "1px solid #ddd",
                        }}
                      />
                      <strong>{truncateTitle(blog.title)}</strong>
                    </td>
                    <td>
                      {blog.draft ? (
                        <Badge bg="warning" text="dark">
                          Draft
                        </Badge>
                      ) : (
                        <Badge bg="success">Posted</Badge>
                      )}
                    </td>
                    <td>
                      <Dropdown>
                        <Dropdown.Toggle
                          variant="light"
                          size="sm"
                          className="shadow-sm"
                        >
                          <i className="bi bi-three-dots-vertical"></i>
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          <Dropdown.Item onClick={() => handleEdit(blog)}>
                            <i className="bi bi-pencil-square me-2 text-primary"></i>
                            Edit
                          </Dropdown.Item>
                          <Dropdown.Item
                            onClick={() => handleDelete(blog._id)}
                            className="text-danger"
                          >
                            <i className="bi bi-trash3 me-2"></i>
                            Delete
                          </Dropdown.Item>
                        </Dropdown.Menu>
                      </Dropdown>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
      )}
      {selectedBlog && (
  <div
    className="modal fade show"
    style={{ display: showModal ? "block" : "none", backgroundColor: "rgba(0,0,0,0.5)" }}
    tabIndex="-1"
    role="dialog"
    onClick={() => setShowModal(false)}
  >
    <div
      className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="modal-content">
        <div className="modal-header">
          <h5 className="modal-title">{selectedBlog.title}</h5>
          <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
        </div>
        <div className="modal-body">
          <img
            src={selectedBlog.thumbnail}
            alt="thumbnail"
            className="img-fluid rounded mb-4"
            onError={(e) => (e.target.src = "/fallback.jpg")}
            style={{ width: "100%", maxHeight: "400px", objectFit: "cover" }}
          />
          <div
            className="blog-content"
            dangerouslySetInnerHTML={{ __html: selectedBlog.processedContent }}
          />
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
)}

    </div>
    </>
  );
};

export default BlogList;
