import { API_ENDPOINTS, ERROR } from "../../../utils/constants/api";
import { fetchWithAuth } from "../../../utils/helpers/fetchWithAuth";
import { fetchMultipartWithAuth } from "../../../utils/helpers/fetchWithMultipartAuth";

export const BlogApi = {
  addNewBlog: async (formData) => {
    try {
      const response = await fetchMultipartWithAuth(API_ENDPOINTS.blog.addNewBlog, {  method: "POST",
        body: formData,}
    

      );

      if (!response) return; 

      return response;
    } catch (error) {
      throw error;
    }
  },

  getBlogs: async () => {
    try {
      const response = await fetchWithAuth(API_ENDPOINTS.blog.getBlogs, {
        method: "GET",
      });

      if (!response) return; 

      return response;
    } catch (error) {
      throw error;
    }
  },
  getBlogById:async (blogId) => {
    try {
      const response = await fetchWithAuth(`${API_ENDPOINTS.blog.getMyBlog}/${blogId}`, {
        method: "GET",
      });

      if (!response) return; 

      return response;
    } catch (error) {
      throw error;
    }
  },
updateBlog: async (blogId, formData) => {
  try {
    const response = await fetchMultipartWithAuth(
      `${API_ENDPOINTS.blog.updateBlog}/${blogId}`,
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


  deleteBlog: async (blogId) => {
    try {
      const response = await fetchWithAuth(`${API_ENDPOINTS.blog.deleteBlog}/${blogId}`, {
        method: "DELETE",
      });

      if (!response) return;

      return response;
    } catch (error) {
      throw error;
    }
  },
swapToPublic:async(blogId)=>{
       try {
      const response = await fetchWithAuth(`${API_ENDPOINTS.blog.swapToPublic}/${blogId}`, {
        method: "GET",
      });

      if (!response) return; 

      return response;
    } catch (error) {
      throw error;
    }
},
getUserComments:async()=>{
  try {
      const response = await fetchWithAuth(API_ENDPOINTS.blog.ListUserComments, {
        method: "GET",
      });

      if (!response) return; 

      return response;
    } catch (error) {
      throw error;
    }
},
  deleteBlogcomment: async (commentId) => {
    try {
      const response = await fetchWithAuth(`${API_ENDPOINTS.blog.deleteBlogComment}/${commentId}`, {
        method: "DELETE",
      });

      if (!response) return;

      return response;
    } catch (error) {
      throw error;
    }
  },
//   updateCollege: async (collegeId, formData) => {
//     try {
//       const response = await fetchWithAuth(`${API_ENDPOINTS.college.update}/${collegeId}`, {
//         method: "PUT",
//         body: JSON.stringify(formData),
//       });

//       if (!response) return; 

//       return response;
//     } catch (error) {
//       throw error;
//     }
//   },

//   addAttendance: async (collegeId, isOn) => {
//     try {
//       const response = await fetchWithAuth(API_ENDPOINTS.college.attandance, {
//         method: "POST",
//         body: JSON.stringify({ collegeId, isOn }),
//       });

//       if (!response) return; 

//       return response;
//     } catch (error) {
//       throw error;
//     }
//   },
};
