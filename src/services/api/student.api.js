import { API_ENDPOINTS, ERROR } from "../../../utils/constants/api";
import { fetchWithAuth } from "../../../utils/helpers/fetchWithAuth";

export const studentApi = {
  addStudent: async (formData) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetchWithAuth(API_ENDPOINTS.college.add, {
        method: "POST",
        body: JSON.stringify(formData),
         headers: {
        Authorization: `Bearer ${token}`,
      },
      });

      if (!response) return; 

      return response;
    } catch (error) {
      throw error;
    }
},
getStudents: async () => {
  try {
    let url = API_ENDPOINTS.student.get;
 

    const response = await fetchWithAuth(url, {
      method: "GET",
    });

    if (!response) return;
    console.log("Response from getStudents:", response);

    return response;
  } catch (error) {
    throw error;
  }
},
addStudent: async (formData) => {
    try {
      const response = await fetch(API_ENDPOINTS.student.addStudent, {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error("Bulk upload error:", error);
      throw error;
    }
},
getStudentsByCollege:async (collegeId) => {
  try {
    const response = await fetchWithAuth(`${API_ENDPOINTS.student.getStudentsByCollege}?collegeId=${collegeId}`, {
      method: "GET",
    });

    if (!response) return;

    return response;
  } catch (error) {
    throw error;
  } 
},
assignRepresentatives: async (collegeId, studentIds) => {
  try {
    console.log("Assigning representatives for collegeId:", collegeId, "with studentIds:", studentIds);
    const response = await fetchWithAuth(`${API_ENDPOINTS.student.assignRepresentatives}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ studentIds,collegeId }),
    });

    if (!response) return;

    return response;
  } catch (error) {
    throw error;
  }
}
,
downloadStudentData : async(data)=>{
  try {
     const token = localStorage.getItem("token");
    const res= await fetchWithAuth(API_ENDPOINTS.student.downloadStudnetData, {
      method: "POST",
        headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
       
    });
    if (!res.success) {
      throw new Error("Failed to download file");
    }

    return res;
  } catch (error) {
    throw error;
  }
},
listRepresantative : async()=>{
  try {
    const response = await fetchWithAuth(API_ENDPOINTS.student.listRepresantatives, {
      method: "GET",
    });

    if (!response) return;

    return response;
  } catch (error) {
    throw error;
  }
}
,
deleteRepresentative: async (representativeId) => {
  try {
    const response = await fetchWithAuth(API_ENDPOINTS.student.deleteRepresentative, {
      method: "DELETE",
          headers: {
        "Content-Type": "application/json",
        // Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({representativeId: representativeId}),

    });

    if (!response) return;

    return response;
  } catch (error) {
    throw error;
  }
},
updateStudent: async ( formData) => {
    try {
      const response = await fetchWithAuth(API_ENDPOINTS.student.updateStudent, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response) return;

      return response;
    } catch (error) {
      throw error;
    }
} ,
switchToCollege:async(payload)=>{
  try{
    const response = await fetchWithAuth(API_ENDPOINTS.student.switchToCollege, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify( payload),

    });

    if (!response) return;

    return response;
  }
catch (error) {
    throw error;
  
  } 
},
getRepresentativesByCollege: async (collegeId) => {
  try {
    console.log("for repsreshbdybyd d college is id :",collegeId )
    const response = await fetchWithAuth(API_ENDPOINTS.student.getRepresentativesByCollege, {
      method: "POST",
          headers: {
        "Content-Type": "application/json",
        // Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({collegeId:collegeId}),

    });

    if (!response) return;
console.log("repersntive res is :",response)
    return response;
  } catch (error) {
    throw error;
  }
},
uploadAttedance:async(formData)=>{
 try {
      const response = await fetch(API_ENDPOINTS.student.uploadAttedance, {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error("Bulk upload error:", error);
      throw error;
    }
},
getSessionsByDate:async({collegeId, date})=>{
 try {
      const response = await fetch(API_ENDPOINTS.student.getSessionByDate, {
        method: "POST",
          headers: {
    "Content-Type": "application/json",
  },
       body: JSON.stringify({ collegeId, date }),
      });

      const result = await response.json()
      console.log("the data for fetch session is ",result)
      return result;
    } catch (error) {
      console.error("Bulk upload error:", error);
      throw error;
    }
},
fetchStudnetAttendance:async(user)=>{

 try {
    let url = API_ENDPOINTS.student.fetchStudentAttendance;
    if (user.role === "collegeadmin" && user.id) {
      url += `?collegeId=${user.id}`;
    }

    const response = await fetchWithAuth(url, {
      method: "GET",
    });

    if (!response) return;
    console.log("Response from getfetchStudentsAttendance:", response);

    return response;
  } catch (error) {
    throw error;
  }
},
deleteStudent: async (studentId) => {
  try {
    const token = localStorage.getItem("token");
    const response = await fetchWithAuth(API_ENDPOINTS.student.deletStudent, {
      method: "DELETE",
          headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({studentId: studentId}),

    });

    if (!response) return;
    console.log("Delete student response:", response);

    return response;
  } catch (error) {
    throw error;
  }
},


};
