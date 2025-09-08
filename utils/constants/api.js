export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
// export const API_URL = 'https://brainwiz-1.onrender.com'
export const Student_pannel_url =  'https://aquamarine-tiramisu-783d8b.netlify.app/CollegeStudentSignup?collegeId='


export const API_ENDPOINTS = {
  user: {
    userLogin: `${API_URL}/api/v1/admin/Auth_Admin/login`,
    userSignup: `${API_URL}/api/v1/admin/Auth_Admin/signup`,
    editUser:`${API_URL}/api/v1/admin/Auth_Admin/editUser`,
    deleteUser:`${API_URL}/api/v1/admin/Auth_Admin/deleteUser`,
    userLogout: `${API_URL}/api/v1/admin/Auth_Admin/logout`,
    getUsers: `${API_URL}/api/v1/admin/Auth_Admin/getUsers`,
    userQuaries:`${API_URL}/api/v1/admin/Auth_Admin/getAllUserQuary`,

  },
  college: {
    add: `${API_URL}/api/v1/college/college/addcollege`,
    get: `${API_URL}/api/v1/college/college/getcolleges`,
    delete: `${API_URL}/api/v1/college/college/deletecollege`,
    update: `${API_URL}/api/v1/college/college/updatecollege`,
    attandance: `${API_URL}/api/v1/college/college/toggleAttendance`,
  },
  student :{
     get:`${API_URL}/api/v1/student/student/getstudents`,
     addStudent:`${API_URL}/api/v1/student/student/addstudent`,
     getStudentsByCollege:`${API_URL}/api/v1/student/student/getstudentsbycollege`,
     assignRepresentatives:`${API_URL}/api/v1/admin/Admin_Repersntative/assignrepresentatives`,
     downloadStudnetData :`${API_URL}/api/v1/admin/studentManagement/downloadstudentdata`,
     listRepresantatives:`${API_URL}/api/v1/admin/Admin_Repersntative/listrepresentatives`,
     deleteRepresentative:`${API_URL}/api/v1/admin/Admin_Repersntative/deleterepresentative`,
     updateStudent:`${API_URL}/api/v1/student/student/updatestudent`,
     switchToCollege:`${API_URL}/api/v1/student/student/switchtocollege`,
     getRepresentativesByCollege:`${API_URL}/api/v1/admin/Admin_Repersntative/getRepresentativesByCollege`,
     uploadAttedance:`${API_URL}/api/v1/admin/studentManagement/uploadAttendace`,
     getSessionByDate:`${API_URL}/api/v1/admin/studentManagement/getSessionByDate`,
     fetchStudentAttendance:`${API_URL}/api/v1/admin/studentManagement/AttendanceStudentList`,
      deletStudent:`${API_URL}/api/v1/student/student/deleteStudent`,
  },
  courses:{
    addCourses:`${API_URL}/api/v1/courses/ManageCourses/addCourses`,
    updateCourse:`${API_URL}/api/v1/courses/ManageCourses/updateCourse`,
    getCourses:`${API_URL}/api/v1/courses/ManageCourses/getCourses`,
    getCourseVideos:`${API_URL}/api/v1/courses/ManageCourses/getCourseVideos`,
    uploadVideo:`${API_URL}/api/v1/courses/ManageCourses/uploadVideo`,
    updateVideo:`${API_URL}/api/v1/courses/ManageCourses/updateVideo`,
    deleteVideo:`${API_URL}/api/v1/courses/ManageCourses/deleteVideo`,
    deleteCourse:`${API_URL}/api/v1/courses/ManageCourses/deleteCourse`,
    updateCourseStatus:`${API_URL}/api/v1/courses/ManageCourses/updateCourseStatus`,
  
  },
  PlayList:{
  getCoursePlayList:`${API_URL}/api/v1/courses/ManageCourses/getCoursePlayList`,
  createPlaylist:`${API_URL}/api/v1/courses/ManageCourses/addPlaylist`,
  addVideoToPlaylist:`${API_URL}/api/v1/courses/ManageCourses/addVideoToPlaylist`,
  updateStatusofPlayList:`${API_URL}/api/v1/courses/ManageCourses/updateStatusofPlayList`,
  deletePlaylist:`${API_URL}/api/v1/courses/ManageCourses/deletePlaylist`,
  updatePlayList:`${API_URL}/api/v1/courses/ManageCourses/updatePlayList`,
  },
  promoCode:{
  createPromoCode:`${API_URL}/api/v1/PromoCode/ManagePromocode/addPromoCode`,
  listPromoCodes:`${API_URL}/api/v1/PromoCode/ManagePromocode/getPromoCodes`,
  updatePromoCode:`${API_URL}/api/v1/PromoCode/ManagePromocode/updatePromoCode`,
  deletePromoCode:`${API_URL}/api/v1/PromoCode/ManagePromocode/deletePromoCode`,
  },
  blog: {
    addNewBlog: `${API_URL}/api/v1/Blogs/Manage-Blogs/Create-blog`,
    getBlogs: `${API_URL}/api/v1/Blogs/Manage-Blogs/List-blogs`,
    deleteBlog: `${API_URL}/api/v1/Blogs/Manage-Blogs/deleteBlog`,
    updateBlog:`${API_URL}/api/v1/Blogs/Manage-Blogs/updateBlog`,
    getMyBlog: `${API_URL}/api/v1/Blogs/Manage-Blogs/getMyBlog`,
    swapToPublic:`${API_URL}/api/v1/Blogs/Manage-Blogs/swapToPublic`,
    ListUserComments:`${API_URL}/api/v1/Comments/Manage-Comments/list-comments`,
    deleteBlogComment:`${API_URL}/api/v1/Comments/Manage-Comments/deletBlogComment`,
  },
  payment:{
    getpurchaseCoursedata:`${API_URL}/api/v1/Payment/ManagePayment/getpurchaseCoursedata`

  },
  Outer_api:{
  Redirect_to_Signup:Student_pannel_url 
  }
};

export const ERROR = {
  LOGIN_FAILED: "Login failed. Please check your credentials.",
  SIGNUP_FAILED: "Signup failed. Please try again.",
};
