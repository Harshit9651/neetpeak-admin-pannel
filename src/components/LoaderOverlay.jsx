import Spinner from 'react-bootstrap/Spinner';

const LoaderOverlay = ({ loading }) => {
  return (
    <div style={{
      position: "fixed",
      top: 0, left: 0,
      width: "100vw",
      height: "100vh",
      backgroundColor: "rgba(0, 0, 0, 0.4)",
      backdropFilter: "blur(4px)",
      display: loading ? "flex" : "none",
      justifyContent: "center",
      alignItems: "center",
      zIndex: 9999,
      transition: "all 0.3s ease"
    }}>
      <Spinner animation="grow" variant="light" />
    </div>
  );
};

export default LoaderOverlay;
