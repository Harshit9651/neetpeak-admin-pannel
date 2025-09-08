import React, { useEffect, useState } from "react";
import Swal from 'sweetalert2';
import { Card, Badge, Button, Image, Spinner } from "react-bootstrap";
import { Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { BlogApi } from "../services/api/blog.api";

const AdminCommentList = () => {
  const [comments, setComments] = useState([]);
  const [selectedBlog, setSelectedBlog] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const res = await BlogApi.getUserComments(); // API call
        if (res.success && res.data) {
          setComments(res.data);
        } else {
          setComments([]);
        }
      } catch (error) {
        console.error("Error fetching comments:", error);
        setComments([]);
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, []);

const handleDelete = async (id) => {
  const confirm = await Swal.fire({
    title: "Are you sure?",
    text: "This comment will be permanently deleted.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, delete it!",
  });

  if (confirm.isConfirmed) {
    try {
      const res = await BlogApi.deleteBlogcomment(id);

      if (res?.success) {
        setComments((prev) => prev.filter((c) => c._id !== id));
        Swal.fire("Deleted!", "The comment has been deleted.", "success");
      } else {
        Swal.fire("Failed!", res?.message || "Could not delete comment.", "error");
      }
    } catch (error) {
      console.error("Error deleting comment:", error);
      Swal.fire("Error!", "Something went wrong.", "error");
    }
  }
};


  // Unique blog titles from the data
  const blogTitles = [...new Set(comments.map((c) => c.blog?.title).filter(Boolean))];

  // Filter based on selected blog title
  const filteredComments =
    selectedBlog === "All"
      ? comments
      : comments.filter((c) => c.blog?.title === selectedBlog);

  return (
    <div className="p-4">
      <h4 className="fw-bold mb-4 text-primary">💬 All Blog Comments</h4>

      {/* Blog Filter */}
      <div className="mb-4 d-flex flex-wrap align-items-center gap-2">
        <strong>Filter by Blog:</strong>
        <Button
          onClick={() => setSelectedBlog("All")}
          className={`px-3 py-1 rounded-pill fw-semibold border ${
            selectedBlog === "All"
              ? "bg-light text-primary border-primary shadow-sm"
              : "bg-white text-secondary border-secondary"
          }`}
          style={{ fontSize: "0.85rem", transition: "all 0.2s ease" }}
        >
          All
        </Button>

        {blogTitles.map((title) => (
          <Button
            key={title}
            onClick={() => setSelectedBlog(title)}
            className={`px-3 py-1 rounded-pill fw-semibold text-capitalize border ${
              selectedBlog === title
                ? "bg-light text-primary border-primary shadow-sm"
                : "bg-white text-secondary border-secondary"
            }`}
            style={{ fontSize: "0.85rem", transition: "all 0.2s ease" }}
          >
            {title}
          </Button>
        ))}
      </div>

      {/* Comment List */}
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3 text-muted">Loading comments...</p>
        </div>
      ) : filteredComments.length === 0 ? (
        <div className="text-center text-muted">No comments found.</div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {filteredComments.map((comment, index) => (
            <motion.div
              key={comment._id}
              initial={{ opacity: 0, translateY: 20 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="shadow-sm border-0 rounded-4 p-3">
                <div className="d-flex align-items-start gap-3">
                  {/* Avatar */}
                  <div className="d-flex flex-column align-items-center">
                    <div
                      className="bg-primary rounded-circle d-flex align-items-center justify-content-center"
                      style={{ width: 50, height: 50 }}
                    >
                      <Image
                        src={
                          comment.author?.profilePicture ||
                          "https://i.pravatar.cc/150"
                        }
                        roundedCircle
                        style={{
                          width: 40,
                          height: 40,
                          objectFit: "cover",
                          border: "2px solid white",
                        }}
                      />
                    </div>
                  </div>

                  {/* Comment Details */}
                  <div className="flex-grow-1">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <h6 className="mb-0 fw-semibold">
                        {comment.author?.name || "Unknown"}
                      </h6>
                      <small className="text-muted">
                        {new Date(comment.createdAt).toLocaleString()}
                      </small>
                    </div>

                    <p className="text-muted mb-2">{comment.content}</p>

                    <div className="d-flex align-items-center gap-2">
                      <Badge bg="info">
                        {comment.blog?.title || "Untitled Blog"}
                      </Badge>
                      {comment.isEdited && (
                        <Badge bg="secondary">Edited</Badge>
                      )}
                    </div>

                    <div className="mt-3">
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(comment._id)}
                        className="d-flex align-items-center gap-2 px-3 py-1 rounded-pill"
                        style={{ fontWeight: "500" }}
                      >
                        <Trash2 size={16} />
                        Delete
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCommentList;
