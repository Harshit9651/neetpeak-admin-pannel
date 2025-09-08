import React, { useContext ,useState} from 'react';
import { Dropdown } from 'react-bootstrap';
import { Config } from './ConfigProvider';
import { useNavigate } from 'react-router-dom'; 
import { toast } from 'react-toastify';
import { userAuthApi } from "../services/api/userAuth.api";
import {useAuth} from '../context/AuthContext'
import LoaderOverlay from './LoaderOverlay'


function Header() { 
    const navigate = useNavigate(); 
    const { setSidebar, BwSwal } = useContext(Config);
    const {logout: contextLogout} = useAuth();
    const [isLoading, setLoading] = useState(false);

    const logout = async () => {
        try {
            setLoading(true); 
            const res = await userAuthApi.logout(); 
            console.log("Response from logout API:", res);

          if (res?.message === "Logout successful, token invalidated.") {
  contextLogout();
  toast.success("Logout Successfully!");
  navigate("/");
} else {
  toast.error("Logout failed.");
}

        } catch (error) {
            setLoading(false);
            console.error("Logout failed:", error);
            toast.error("Something went wrong. Please try again.");
        }
    };

    return (
        <>
        <LoaderOverlay isLoading={isLoading} />
            <div className="flex items-center h-[62px] px-[15px] bg-white border-b border-gray-200 sticky top-0 z-[9]">
                <button 
                    type="button" 
                    className="btn btn-icon" 
                    data-layout="sidebar-toggle" 
                    onClick={() => setSidebar(val => !val)}
                >
                    <i className="fi fi-rr-sidebar text-[20px]"></i>
                </button>
                
                <Dropdown className="ml-auto">
                    <Dropdown.Toggle 
                        variant="link" 
                        bsPrefix=" " 
                        className="!border-gray-300 py-0 h-[40px] !flex items-center !no-underline !text-gray-500 gap-[5px]"
                    >
                        <i className="fi fi-sr-circle-user text-[24px] text-gray-500"></i>
                        <span className="align-middle">Admin</span>
                        <i className="fi fi-sr-angle-small-down"></i>
                    </Dropdown.Toggle>
                    
                    <Dropdown.Menu className="bw-dropdown">
                        <Dropdown.Item>Change Password</Dropdown.Item>
                        <Dropdown.Item as="button" onClick={() => {
                        logout();
                        }}>
                            Logout
                        </Dropdown.Item>
                    </Dropdown.Menu>
                </Dropdown>
            </div>
        </>
    );
}

export default Header;
