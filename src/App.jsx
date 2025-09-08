import { Navigate, Route, Routes } from "react-router"
import AuthLayout from "./layouts/AuthLayout"
import Dashboard from "./views/Dashboard"
import Login from "./views/Login"
import Students from "./views/Students"
import AdminLayout from "./layouts/AdminLayout"
import Courses from "./views/Courses"
import Unauthorized from "./views/Unauthorized"
import EmployeeAccess from "./views/employeeAccess"
import AddCourses from './views/AddCourses'
import ListCoursesAndVideos from './views/ListCoursesAndAddVideos'
import CourseDetailsPage from './views/CourseDetail'
import BlogEditor from './views/BlogEditor'
import ListBlogs from './views/BlogList'
import DraftBlogList from "./views/DraftBlogList"
import ProtectedRoute from "./components/ProtectedRoute"
import BlogComments from "./views/BlogComments"
import AdminQueryList from "./views/AdminQuaryList"
import UnderDevelopmentPage from './views/UnderDevelopmentPage'
import PlaylistCreator from "./views/PlayListCreator"
import TestAddCourse from "./views/TestAddCoursr"
import Promocode from "./views/Promocode"
import ListPromoCode from "./views/ListPromoCode"
import PaidStudent from "./views/PaidStudens"

function App() {
  return (
    <Routes>
       <Route path="/Under-process" element={<UnderDevelopmentPage/>} />
      <Route path="/" element={<AuthLayout />}>
        <Route index element={<Login />} />
       
      </Route>
      {/* <Route path="/playlist-creator" element={<PlaylistCreator />} /> */}
      <Route path="/test-add-course" element={<TestAddCourse />} />
    
 

      <Route path="account" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />

        <Route
          path="dashboard"
          element={
            <ProtectedRoute allowedRoles={["superadmin", "admin", "collegeadmin", "user","tech","content"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />


        <Route
          path="courses"
          element={
            <ProtectedRoute allowedRoles={["superadmin", "admin"]}>
              <Courses />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="add-courses"
          element={
            <ProtectedRoute allowedRoles={["superadmin", "admin"]}>
              <AddCourses />
            </ProtectedRoute>
          }
        />
    
        <Route
          path="manage-courses"
          element={
            <ProtectedRoute allowedRoles={["superadmin", "admin"]}>
             <ListCoursesAndVideos/>
            </ProtectedRoute>
          }
        />
           <Route
          path="promocode"
          element={
            <ProtectedRoute allowedRoles={["superadmin", "admin"]}>
             <Promocode/>
            </ProtectedRoute>
          }
        />
              <Route
          path="list-promocode"
          element={
            <ProtectedRoute allowedRoles={["superadmin", "admin"]}>
           <ListPromoCode/>
            </ProtectedRoute>
          }
        />
        


         <Route path="course-details/:courseId" element={
            <ProtectedRoute allowedRoles={["superadmin", "admin"]}>
            <CourseDetailsPage />
            </ProtectedRoute>
        } />
                <Route
          path="add-playlist/:courseId"
          element={
            <ProtectedRoute allowedRoles={["superadmin", "admin"]}>
         <PlaylistCreator/>
            </ProtectedRoute>
          }
        />

        <Route
          path="students"
          element={
            <ProtectedRoute allowedRoles={["superadmin", "admin", "collegeadmin"]}>
              <Students />
            </ProtectedRoute>
          }
        />
          <Route
          path="paidstudents"
          element={
            <ProtectedRoute allowedRoles={["superadmin", "admin", "collegeadmin"]}>
              <PaidStudent />
            </ProtectedRoute>
          }
        />

       <Route
          path="EmployeeAcess"
          element={
            <ProtectedRoute allowedRoles={["superadmin", "admin","tech"]}>
             <EmployeeAccess></EmployeeAccess>
            </ProtectedRoute>
          }
        />
          <Route
          path="UserQuaries"
          element={
            <ProtectedRoute allowedRoles={["superadmin", "admin","tech"]}>
            <AdminQueryList/>
            </ProtectedRoute>
          }
        />

  <Route
    path="blog-editor/:id?"
    element={
      <ProtectedRoute allowedRoles={["superadmin","content"]}>
        <BlogEditor />
      </ProtectedRoute>
    }
  />

       <Route
          path="list-blogs"
          element={
            <ProtectedRoute allowedRoles={["superadmin","content"]}>
          <ListBlogs/>
            </ProtectedRoute>
          }
        />
             <Route
          path="Draft-blogs"
          element={
            <ProtectedRoute allowedRoles={["superadmin","content"]}>
      <DraftBlogList/>
            </ProtectedRoute>
          }
        />
               <Route
          path="Blog-comments"
          element={
            <ProtectedRoute allowedRoles={["superadmin","content"]}>
      <BlogComments/>
            </ProtectedRoute>
          }
        />



      </Route>
      
      


      <Route path="/unauthorized" element={<Unauthorized />} />
    </Routes>
  );
}

export default App;