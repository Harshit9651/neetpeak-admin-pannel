import React, { useEffect, useState } from "react";
import { Table, Image, Spinner, Badge, Button } from "react-bootstrap";
import Swal from "sweetalert2";
import { BlogApi } from "../services/api/blog.api";
import { ArrowLeftRight } from "lucide-react";
import LoaderOverlay from "../components/LoaderOverlay";

const DraftBlogList = () => {
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDrafts = async () => {
      try {
        setLoading(true);
        const res = await BlogApi.getBlogs();
        if (res.success) {
          const onlyDrafts = res.data.filter((blog) => blog.draft === true);
          setDrafts(onlyDrafts);
        }
      } catch (err) {
        console.error("Failed to fetch drafts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDrafts();
  }, []);

  const toggleStatus = async (blog) => {
    try {
      const result = await Swal.fire({
        title: `Make this blog ${blog.draft ? "Public" : "Draft"}?`,
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Yes",
      });

      if (!result.isConfirmed) return;

      const formData = new FormData();
      formData.append("title", blog.title);
      formData.append("content", blog.content);
      formData.append("wordCount", blog.wordCount);
      formData.append("charCount", blog.charCount);
      formData.append("draft", !blog.draft); 
setLoading(true)
      const res = await BlogApi.swapToPublic(blog._id);

      if (res.success) {
        setLoading(false)
        Swal.fire("Success", "Blog status updated!", "success");
        setDrafts((prev) => prev.filter((b) => b._id !== blog._id));
      } else {
         setLoading(false)
        throw new Error("Failed to update status");
      }
    } catch (err) {
         setLoading(false)
      console.error(err);
      Swal.fire("Error", "Could not update blog status.", "error");
    }
  };

  return (
    <>
      <LoaderOverlay loading={loading} />
      <div className="bw-card shadow-sm rounded-3 p-4 bg-white">
        <h4 className="mb-4 fw-bold text-warning">📝 Draft Blogs</h4>

        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" variant="warning" />
          </div>
        ) : (
          <div className="table-responsive">
            <Table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>NO.</th>
                  <th>Thumbnail & Title</th>
                  <th>Status</th>
                  <th>Swap to Public</th>
                </tr>
              </thead>
              <tbody>
                {drafts.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center text-muted">
                      No draft blogs found.
                    </td>
                  </tr>
                ) : (
                  drafts.map((blog, index) => (
                    <tr key={blog._id}>
                      <td>{index + 1}</td>
                      <td className="d-flex align-items-center gap-3">
                        <Image
                          src={blog.thumbnail || "/fallback.jpg"}
                          rounded
                          style={{
                            width: "70px",
                            height: "50px",
                            objectFit: "cover",
                            border: "1px solid #ddd",
                          }}
                        />
                        <strong>{blog.title}</strong>
                      </td>
                      <td>
                        <Badge bg="warning" text="dark">
                          Draft
                        </Badge>
                      </td>
                      <td>
                        <Button
                          size="sm"
                          variant="outline-primary"
                          className="d-flex align-items-center gap-1"
                          onClick={() => toggleStatus(blog)}
                        >
                          <ArrowLeftRight size={16} />
                          <span>Make Public</span>
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>
        )}
      </div>
    </>
  );
};

export default DraftBlogList;
