import React, { useEffect, useState } from "react";
import { Card, Button, Spinner, Collapse } from "react-bootstrap";
import { userAuthApi } from '../services/api/userAuth.api';
import {
  Mail,
  User,
  CalendarDays,
  MessageSquare,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { motion } from "framer-motion";

// API Function (Replace with your actual service)
const fetchQueries = async () => {
  const res = await userAuthApi.getUserQuaries() 
const data = res.data; 
  console.log("API Result:", data);
  return Array.isArray(data) ? data : [];
};

const AdminQueryList = () => {
  const [queries, setQueries] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const queriesPerPage = 5;

  useEffect(() => {
    const loadQueries = async () => {
      setLoading(true);
      try {
        const data = await fetchQueries();
        const sorted = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setQueries(sorted);
        console.log(queries)
      } catch (err) {
        console.error("Failed to fetch queries", err);
      }
      setLoading(false);
    };

    loadQueries();
  }, []);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const totalPages = Math.ceil(queries.length / queriesPerPage);
  const indexOfLastQuery = currentPage * queriesPerPage;
  const indexOfFirstQuery = indexOfLastQuery - queriesPerPage;
  const currentQueries = queries.slice(indexOfFirstQuery, indexOfLastQuery);

  return (
    <div className="container py-5">
      <h2 className="fw-bold text-center text-primary mb-5">📩 User Queries</h2>

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="text-muted mt-3">Loading user queries...</p>
        </div>
      ) : (
        <>
          <div className="row g-4">
            {currentQueries.map((query, index) => (
              <motion.div
                key={query._id}
                className="col-md-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="shadow-lg border-0 rounded-4">
                  <Card.Body>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <h5 className="mb-0 text-primary d-flex align-items-center">
                        <User size={18} className="me-2" /> {query.name}
                      </h5>
                      <span className="badge bg-light text-dark border px-3 py-1">
                        <CalendarDays size={16} className="me-1" />
                        {new Date(query.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mb-1 text-muted d-flex align-items-center">
                      <Mail size={16} className="me-2" /> {query.email}
                    </p>
                    <p className="mb-2 fw-semibold d-flex align-items-center">
                      <MessageSquare size={16} className="me-2" /> Subject:{" "}
                      {query.subject}
                    </p>

                    <Collapse in={expandedId === query._id}>
                      <div className="text-secondary mb-2" style={{ whiteSpace: "pre-wrap" }}>
                        {query.message}
                      </div>
                    </Collapse>

                    <Button
                      variant="outline-primary"
                      size="sm"
                      className="mt-2 rounded-pill d-flex align-items-center gap-1"
                      onClick={() => toggleExpand(query._id)}
                    >
                      {expandedId === query._id ? (
                        <>
                          <ChevronUp size={16} /> Hide Message
                        </>
                      ) : (
                        <>
                          <ChevronDown size={16} /> View Message
                        </>
                      )}
                    </Button>
                  </Card.Body>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="d-flex justify-content-center mt-5 gap-2 flex-wrap">
              {[...Array(totalPages)].map((_, i) => (
                <Button
                  key={i}
                  variant={currentPage === i + 1 ? "primary" : "outline-primary"}
                  className="rounded-pill px-3 fw-semibold"
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </Button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminQueryList;
