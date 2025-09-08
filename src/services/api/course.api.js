
import { API_ENDPOINTS, ERROR } from "../../../utils/constants/api";
import { fetchWithAuth } from "../../../utils/helpers/fetchWithAuth";
import { fetchMultipartWithAuth } from "../../../utils/helpers/fetchWithMultipartAuth";

export const CourseApi = {
  addCourse: async (formData) => {
    try {
      const response = await fetchMultipartWithAuth(
        API_ENDPOINTS.courses.addCourses,
         { method: "POST", body: formData }  
      );

      if (!response) return;

      return response;
    } catch (error) {
      throw error;
    }
  },
  updateCourse: async (formData) => {
    try {
      const response = await fetchMultipartWithAuth(
        API_ENDPOINTS.courses.updateCourse,
        { method: "POST", body: formData } 
      );

      if (!response) return;

      return response;
    } catch (error) {
      throw error;
    }
  },
  getCourses: async () => {
    try {
      const response = await fetchWithAuth(API_ENDPOINTS.courses.getCourses, {
        method: "GET",
      });

      if (!response) return;

      return response;
    } catch (error) {
      throw error;
    }
  },
getCourseVideos: async (courseId, page = 1, limit = 5) => {
  try {
    const response = await fetchWithAuth(
      `${API_ENDPOINTS.courses.getCourseVideos}?courseId=${courseId}&page=${page}&limit=${limit}`,
      {
        method: "GET",
      }
    );

    if (!response) return;

    return response;
  } catch (error) {
    throw error;
  }
},

  uploadVideo:async (formData) => {
    try {
      const response = await fetchMultipartWithAuth(
        API_ENDPOINTS.courses.uploadVideo,
      
              { method: "POST", body: formData }
      );

      if (!response) return;

      return response;
    } catch (error) {
      throw error;
    }
  },
  AddPlayListVideo:async(formData)=>{
    try {
      const response = await fetchMultipartWithAuth(
        API_ENDPOINTS.PlayList.addVideoToPlaylist,
      
              { method: "POST", body: formData }
      );

      if (!response) return;

      return response;
    } catch (error) {
      throw error;
    }
  },
  updateVideo:async (id,formData) => {
    try {
    const response = await fetchMultipartWithAuth(
      `${API_ENDPOINTS.courses.updateVideo}/${id}`,
      {
        method: "PUT",
        body: formData,
      }
    );
    return response;
  } catch (error) {
    throw error;
  }
  },
  deleteVideo: async (videoId) => {
    try {
      const response = await fetchWithAuth(
        `${API_ENDPOINTS.courses.deleteVideo}/${videoId}`,
        {
          method: "DELETE",
        }
      );

      if (!response) return;

      return response;
    } catch (error) {
      throw error;
    }
  },
getCoursePlayList: async (courseId) => {
  try {
    const response = await fetchWithAuth(
      `${API_ENDPOINTS.PlayList.getCoursePlayList}?courseId=${courseId}`,
      {
        method: "GET",
      }
    );

    if (!response) return;

    return response;
  } catch (error) {
    throw error;
  }
},
createPlaylist: async (formData) => {
  try {
    console.log("Creating playlist formData:", formData);
    const response = await fetchMultipartWithAuth(
      API_ENDPOINTS.PlayList.createPlaylist,
    { method: "POST", body: formData }  
    );
    if (!response) return;
    return response;
  } catch (error) {
    throw error;
  }
},
  updatePlayListStatus:async (id,newstatus) => {
    try {
    const response = await fetchWithAuth(
      `${API_ENDPOINTS.PlayList.updateStatusofPlayList}?playlist_id=${id}`,
      {
        method: "PUT",
        body: JSON.stringify({ status: newstatus }),
      }
    );
    return response;
  } catch (error) {
    throw error;
  }
  },
    deletePlayList: async (playList_id) => {
    try {
      const response = await fetchWithAuth(
        `${API_ENDPOINTS.PlayList.deletePlaylist}/${playList_id}`,
        {
          method: "DELETE",
        }
      );

      if (!response) return;

      return response;
    } catch (error) {
      throw error;
    }
  },
  updatePlayList: async (formData) => {
    try {
    console.log("Creating playlist formData:", formData);
    const response = await fetchMultipartWithAuth(
      API_ENDPOINTS.PlayList.updatePlayList,
    { method: "POST", body: formData }  
    );
    if (!response) return;
    return response;
  } catch (error) {
    throw error;
  }
  },
  deleteCourse: async (courseId) => {
    try {
      const response = await fetchWithAuth(
        `${API_ENDPOINTS.courses.deleteCourse}/${courseId}`,
        {
          method: "DELETE",
        }
      );

      if (!response) return;

      return response;
    } catch (error) {
      throw error;
    }
  },
 createPromoCode: async (promoData) => {
      const token = localStorage.getItem("token");
    try {

      const response = await fetchWithAuth(API_ENDPOINTS.promoCode.createPromoCode, {
          method: "POST",
        headers: {
        Authorization: `Bearer ${token}`,  "Content-Type": "application/json"
      },
      body: JSON.stringify(promoData),
     

      });
      

      if (!response) return; 

      return response;
    } catch (error) {
      throw error;
    }
  },
  getpromoCodes: async () => {
    try {
      const response = await fetchWithAuth(API_ENDPOINTS.promoCode.listPromoCodes, {
        method: "GET",
      });

      if (!response) return;

      return response;
    } catch (error) {
      throw error;
    }
  },
  updatePromoCode: async (promoId, promoData) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetchWithAuth(
        `${API_ENDPOINTS.promoCode.updatePromoCode}/${promoId}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(promoData),
        }
      );

      if (!response) return;

      return response;
    } catch (error) {
      throw error;
    }
  },
  deletePromoCode: async (promoId) => {
    const token = localStorage.getItem("token");
    try {
      const response = await fetchWithAuth(
        `${API_ENDPOINTS.promoCode.deletePromoCode}/${promoId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response) return;

      return response;
    } catch (error) {
      throw error;
    }
  },
  updateCourseStatus: async (courseId, newStatus) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetchWithAuth(
        `${API_ENDPOINTS.courses.updateCourseStatus}/${courseId}`,
        {
          method: "PUT",
          body: JSON.stringify({ status: newStatus }),
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response) return;
      const data = await response

      return data;
    } catch (error) {
      throw error;
    }
  },
  getPurchaseCOurseData: async (courseId) => {
  try {
        const token = localStorage.getItem("token");
    const response = await fetchWithAuth(
      `${API_ENDPOINTS.payment.getpurchaseCoursedata}`,
      {
        method: "GET",
             headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
      }
    );

    if (!response) return;

    return response;
  } catch (error) {
    throw error;
  }
},
};
