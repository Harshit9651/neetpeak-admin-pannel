import React, { useEffect, useState } from "react";
import { Table, Spinner, Badge } from "react-bootstrap";
import { CourseApi } from "../services/api/course.api";
import LoaderOverlay from "../components/LoaderOverlay";
import { toast } from "react-toastify";
import Navigation from "../components/Navigation";
import { useAuth } from "../context/AuthContext";
import Search from "../components/Search";

function PurchasedStudents() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [purchasedData, setPurchasedData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  useEffect(() => {
    if (user) fetchPurchaseData();
  }, [user]);

  const fetchPurchaseData = async () => {
    try {
      setLoading(true);
      const res = await CourseApi.getPurchaseCOurseData();
      if (res?.success) {
        setPurchasedData(res.data || []);
      } else {
        setPurchasedData([]);
        toast.error("Failed to load data");
      }
    } catch (error) {
      toast.error("Server Error");
      console.error(error);
      setPurchasedData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value) => {
    setSearchTerm(value.toLowerCase());
    setCurrentPage(1);
  };

  const filteredData = purchasedData.filter((item) =>
    item.studentName?.toLowerCase().includes(searchTerm) ||
    item.studentEmail?.toLowerCase().includes(searchTerm) ||
    item.courseTitle?.toLowerCase().includes(searchTerm)
  );

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentData = filteredData.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  const handlePageChange = (page) => setCurrentPage(page);
  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  return (
    <>
      <LoaderOverlay loading={loading} />
{user.role !== "collegeadmin" && (
  <Navigation
    items={[
      { label: "Students", endpoint: "/account/students" },
      { label: "Paid Students", endpoint: "/account/paidstudents" },
    ]}
  />
)}
      <div className="flex-col flex md:flex-row md:items-center mb-[20px] gap-[10px]">
        <div className="text-[20px] font-bold flex-auto">Purchased Students</div>
        <Search onSearch={handleSearch} />
      </div>

      <div className="table-responsive bw-card">
        {loading ? (
          <div className="text-center py-4">
            <Spinner animation="border" role="status" />
          </div>
        ) : currentData.length === 0 ? (
          <div className="text-center py-4 text-muted">No purchase records found.</div>
        ) : (
          <Table className="table table-hover bw-table m-0">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Student Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Course Title</th>
                <th>Course Duration</th>
                <th>Course Price</th>
                <th>Price Paid</th>
                <th>Promo Code</th>
                <th>Order ID</th>
                <th>Payment ID</th>
                <th>Purchase Date</th>
                <th>Validity End</th>
              </tr>
            </thead>
            <tbody>
              {currentData.map((item, index) => (
                <tr key={index}>
                  <td>{indexOfFirst + index + 1}</td>
                  <td>{item.studentName || "N/A"}</td>
                  <td>{item.studentEmail || "N/A"}</td>
                  <td>{item.studentPhone || "N/A"}</td>
                  <td>{item.courseTitle || "N/A"}</td>
                  <td>{item.courseDuration || "N/A"}</td>
                  <td>₹{item.coursePrice || 0}</td>
                  <td>
                    <Badge bg="success">₹{item.pricePaid || 0}</Badge>
                  </td>
                  <td>
                    <Badge bg="primary">{item.promoCodeUsed || "N/A"}</Badge>
                  </td>
                  <td>{item.orderId || "N/A"}</td>
                  <td>
                    <Badge bg="secondary">{item.paymentId || "N/A"}</Badge>
                  </td>
                  <td>{item.purchaseDate ? new Date(item.purchaseDate).toLocaleDateString() : "N/A"}</td>
                  <td>{item.validityEndDate ? new Date(item.validityEndDate).toLocaleDateString() : "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>

      {!loading && filteredData.length > 0 && (
        <div className="flex-col flex md:flex-row items-center gap-[10px] mt-[10px]">
          <div className="flex items-center gap-[10px] mr-auto">
            <select
              className="form-select form-select-sm"
              value={itemsPerPage}
              onChange={handleItemsPerPageChange}
            >
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="75">75</option>
              <option value="100">100</option>
            </select>
            <span className="whitespace-nowrap">
              {filteredData.length > 0
                ? `Showing ${indexOfFirst + 1} to ${Math.min(indexOfLast, filteredData.length)} of ${filteredData.length} entries`
                : "Showing 0 to 0 of 0 entries"}
            </span>
          </div>
          <nav>
            <ul className="pagination bw-card m-0">
              <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => handlePageChange(currentPage - 1)}>
                  <i className="fi fi-br-angle-left"></i>
                </button>
              </li>
              {Array.from({ length: totalPages }, (_, i) => (
                <li key={i} className={`page-item ${currentPage === i + 1 ? "active" : ""}`}>
                  <button className="page-link" onClick={() => handlePageChange(i + 1)}>
                    {i + 1}
                  </button>
                </li>
              ))}
              <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => handlePageChange(currentPage + 1)}>
                  <i className="fi fi-br-angle-right"></i>
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </>
  );
}

export default PurchasedStudents;
