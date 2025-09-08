import React, { useContext, useEffect, useState } from "react";
import Navigation from "../components/Navigation";
import Search from "../components/Search";
import { Button, Dropdown, Modal, Table } from "react-bootstrap";
import { Config } from "../components/ConfigProvider";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { studentApi } from "../services/api/student.api";
import LoaderOverlay from "../components/LoaderOverlay";

function Students() {
  const { user } = useAuth();
  const { BwSwal } = useContext(Config);

  const [studentData, setStudentData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [editModal, setEditModal] = useState(false);
  const [studentToEdit, setStudentToEdit] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [studentsPerPage, setStudentsPerPage] = useState(25);

  useEffect(() => {
    if (user) fetchStudentdata();
  }, [user]);

  const fetchStudentdata = async () => {
    try {
      setLoading(true);
      const res = await studentApi.getStudents();
      if (res?.status === 200 || res?.success || res?.status === 201) {
        setStudentData(res.data || []);
      } else {
        setStudentData([]);
      }
    } catch (error) {
      toast.error("Failed to fetch students");
      setStudentData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value) => {
    setSearchTerm(value.toLowerCase());
    setCurrentPage(1);
  };

  const filteredStudents = studentData.filter((student) => {
    return (
      student?.collegeName?.toLowerCase().includes(searchTerm) ||
      student?.name?.toLowerCase().includes(searchTerm) ||
      student?.First_name?.toLowerCase().includes(searchTerm) ||
      student?.email?.toLowerCase().includes(searchTerm)
    );
  });

  const indexOfLastStudent = currentPage * studentsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
  const currentStudents = filteredStudents.slice(indexOfFirstStudent, indexOfLastStudent);
  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);

  const handleStudentsPerPageChange = (e) => {
    setStudentsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleEditClick = (student) => {
    const normalized = {
      ...student,
      phone: student.phone || student.mobile || "",
      email: student.email || student.Email || "",
    };
    setStudentToEdit(normalized);
    setEditModal(true);
  };

  const handleEditSubmit = async () => {
    try {
      const phoneRegex = /^\d{10}$/;
      const { type, phone, email, First_name, Last_name, name } = studentToEdit;

      if (type === "college") {
        if (!First_name?.trim() || !Last_name?.trim()) {
          toast.error("First Name and Last Name are required");
          return;
        }
      } else if (!name?.trim()) {
        toast.error("Name is required");
        return;
      }

      if (!phoneRegex.test(phone || "")) {
        toast.error("Phone must be 10 digits");
        return;
      }

      const dataToSend = {
        ...studentToEdit,
        name: undefined,
        First_name: type === "college" ? First_name : undefined,
        Last_name: type === "college" ? Last_name : undefined,
        mobile: phone,
        Email: email,
      };

      setLoading(true);
      const res = await studentApi.updateStudent(JSON.parse(JSON.stringify(dataToSend)));
      if (res.success || res.status === 200) {
        toast.success("Student updated successfully");
        setEditModal(false);
        fetchStudentdata();
      } else {
        toast.error("Failed to update student");
      }
    } catch (err) {
      toast.error("Server error while updating student");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
const handleDelete = async (id) => {
  try {
    const result = await BwSwal.fire({
      text: `Are you sure you want to delete?`,
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "No",
      icon: "warning",
    });

    if (result.isConfirmed) {
      console.log("deleting id is :",id)
      await studentApi.deleteStudent(id);
      toast.success("Deleted Successfully!");
      fetchStudentdata(); 
    }
  } catch (error) {
    toast.error("Failed to delete!");
    console.error(error);
  }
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
        <div className="text-[20px] font-bold flex-auto">Students</div>
        <Search onSearch={handleSearch} />
      </div>
      <div className="table-responsive bw-card">
       <Table className="table table-hover bw-table m-0">
  <thead>
    <tr>
      <th>S.No</th>
      <th>Name</th>
      <th>Email</th>
      <th>Phone</th>
      <th>Student Type</th>
      {user.role === "superadmin" && <th>Actions</th>}
    </tr>
  </thead>
  <tbody>
    {currentStudents.map((item, index) => (
      <tr key={index}>
        <td>{indexOfFirstStudent + index + 1}</td>
        <td>{item.name || item.First_name || "N/A"}</td>
        <td>{item.email || item.Email || "N/A"}</td>
        <td>
          {item.phone || item.mobile ? (
            item.phone || item.mobile
          ) : (
            <span className="badge bg-warning text-dark">N/A</span>
          )}
        </td>
        <td>
          {item.paymentStatus === "paid" ? (
            <span className="badge bg-success">Paid</span>
          ) : (
            <span className="badge bg-danger">Unpaid</span>
          )}
        </td>
     {user.role === "superadmin" && (
  <td>
    <Dropdown autoClose="outside">
      <Dropdown.Toggle
        variant="outline-secondary"
        size="sm"
        className="bw-btn"
      >
        Actions
      </Dropdown.Toggle>
      <Dropdown.Menu className="bw-dropdown">
        <Dropdown.Item as="button" onClick={() => handleEditClick(item)}>
          <i className="fi fi-sr-edit"></i> Edit
        </Dropdown.Item>
        <Dropdown.Item as="button" onClick={() => handleDelete(item._id)}>
          <i className="fi fi-sr-trash"></i> Delete
        </Dropdown.Item>
      </Dropdown.Menu>
    </Dropdown>
  </td>
)}

      </tr>
    ))}
  </tbody>
</Table>

      </div>
    <div className="flex-col flex md:flex-row items-center gap-[10px] mt-[10px]">
  <div className="flex items-center gap-[10px] mr-auto">
    <select
      className="form-select form-select-sm"
      value={studentsPerPage}
      onChange={handleStudentsPerPageChange}
    >
      <option value="25">25</option>
      <option value="50">50</option>
      <option value="75">75</option>
      <option value="100">100</option>
    </select>
    <span className="whitespace-nowrap">
      {studentData.length > 0
        ? `Showing ${indexOfFirstStudent + 1} to ${Math.min(
            indexOfLastStudent,
            studentData.length
          )} of ${studentData.length} entries`
        : "Showing 0 to 0 of 0 entries"}
    </span>
  </div>

  {/* Pagination UI */}
  <nav>
    <ul className="pagination bw-card m-0">
      <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
        <button
          className="page-link"
          onClick={() => handlePageChange(currentPage - 1)}
        >
          <i className="fi fi-br-angle-left"></i>
        </button>
      </li>

      {Array.from({ length: totalPages }, (_, i) => (
        <li
          key={i}
          className={`page-item ${currentPage === i + 1 ? "active" : ""}`}
        >
          <button
            className="page-link"
            onClick={() => handlePageChange(i + 1)}
          >
            {i + 1}
          </button>
        </li>
      ))}

      <li
        className={`page-item ${
          currentPage === totalPages ? "disabled" : ""
        }`}
      >
        <button
          className="page-link"
          onClick={() => handlePageChange(currentPage + 1)}
        >
          <i className="fi fi-br-angle-right"></i>
        </button>
      </li>
    </ul>
  </nav>
</div>

      <Modal show={editModal} onHide={() => setEditModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Edit Student</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {studentToEdit && (
            <form>
              {studentToEdit.type === "college" ? (
                <>
                  <div className="mb-3">
                    <label>First Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={studentToEdit.First_name || ""}
                      onChange={(e) =>
                        setStudentToEdit({ ...studentToEdit, First_name: e.target.value })
                      }
                    />
                  </div>
                  <div className="mb-3">
                    <label>Last Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={studentToEdit.Last_name || ""}
                      onChange={(e) =>
                        setStudentToEdit({ ...studentToEdit, Last_name: e.target.value })
                      }
                    />
                  </div>
                </>
              ) : (
                <div className="mb-3">
                  <label>Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={studentToEdit.name || ""}
                    onChange={(e) => setStudentToEdit({ ...studentToEdit, name: e.target.value })}
                  />
                </div>
              )}
              <div className="mb-3">
                <label>Phone</label>
                <input
                  type="text"
                  className="form-control"
                  value={studentToEdit.phone || ""}
                  onChange={(e) => setStudentToEdit({ ...studentToEdit, phone: e.target.value })}
                />
              </div>
              <div className="mb-3">
                <label>Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={studentToEdit.email || ""}
                  onChange={(e) => setStudentToEdit({ ...studentToEdit, email: e.target.value })}
                />
              </div>
            </form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setEditModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleEditSubmit}>
            Save Changes
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default Students;
