import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';

function DownloadDataModal({ show, handleClose, onDownload }) {
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [allData, setAllData] = useState(false);

  const handleDownload = () => {
    if (allData) {
      onDownload({ all: true });
    } else {
      onDownload({ month, year });
    }
    resetForm();
    handleClose();
  };
   const resetForm = () => {
    setMonth('');
    setYear('');
    setAllData(false);
  };

  const monthOptions = [
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ];

  const yearOptions = Array.from({ length: 11 }, (_, i) => 2024 + i);

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>Select Month & Year</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Check
            type="checkbox"
            label="Download All Data"
            checked={allData}
            onChange={() => setAllData(!allData)}
            className="mb-3"
              disabled={allData}
          />

          {!allData && (
            <>
              <Form.Group className="mb-3">
                <Form.Label>Select Month</Form.Label>
                <Form.Select value={month} onChange={(e) => setMonth(e.target.value)}>
                  <option value="">Select Month</option>
                  {monthOptions.map((m) => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </Form.Select>
              </Form.Group>

              <Form.Group>
                <Form.Label>Select Year</Form.Label>
                <Form.Select value={year} onChange={(e) => setYear(e.target.value)}   disabled={allData}>
                  <option value="">Select Year</option>
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </>
          )}
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>Cancel</Button>
        <Button variant="primary" onClick={handleDownload}>Download</Button>
      </Modal.Footer>
    </Modal>
  );
}

export default DownloadDataModal;
