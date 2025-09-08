import { useState } from 'react';
import { Save, Upload, X, Check, AlertCircle, BookOpen, DollarSign, Clock, Tag, Star, Eye, FileText, Image as ImageIcon } from 'lucide-react';
import { CourseApi } from "../services/api/course.api.js";
import LoderOverlay from '../components/LoaderOverlay.jsx'
function AdminCourseForm({ onSubmit }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    thumbnail: null,
    price: '',
    mrp: '',
    isFree: false,
  
    validityInDays: '',
    estimatedDuration: '',
    tags: '',
    level: 'Beginner',
   
  });

  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [thumbnailPreview, setThumbnailPreview] = useState(null);

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleChange = (e) => {
    const { name, value, files, type, checked } = e.target;
    
    if (name === 'thumbnail' && files) {
      const file = files[0];
      if (file) {
        if (file.size > 5 * 1024 * 1024) {
          showNotification('error', 'Image must be less than 5MB');
          return;
        }
        
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
          showNotification('error', 'Only JPG, PNG, or WEBP images are allowed');
          return;
        }

        setFormData(prev => ({ ...prev, [name]: file }));
        
        // Create preview
        const reader = new FileReader();
        reader.onload = (e) => setThumbnailPreview(e.target.result);
        reader.readAsDataURL(file);
      }
    } else if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
      
      // Auto-generate slug from title
      if (name === 'title') {
        setFormData(prev => ({ ...prev, slug: generateSlug(value) }));
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    const imageFile = files.find(file => file.type.startsWith('image/'));
    
    if (imageFile) {
      handleChange({ target: { name: 'thumbnail', files: [imageFile] } });
    }
  };
const isValidForm = () => {
  const {
    title,
    description,
    thumbnail,
    price,
    mrp,
    validityInDays,
    estimatedDuration
  } = formData;

  // Trim & check required fields
  console.log("tittle", title, "description", description, "thumbnail", thumbnail, "estimatedDuration", estimatedDuration, "validityInDays", validityInDays);
  if (
    !title.trim() ||
    !description.trim() ||
    !thumbnail ||
    !estimatedDuration.trim() ||
    !validityInDays.toString().trim()
  ) {
    showNotification('error', 'Please fill in all required fields');
    return false;
  }

  if (!formData.isFree) {
    if (
      !price.toString().trim() ||
      !mrp.toString().trim()
    ) {
      showNotification('error', 'Price and MRP are required for paid courses');
      return false;
    }

    if (
      isNaN(Number(price)) || isNaN(Number(mrp)) ||
      Number(price) < 0 || Number(mrp) < 0
    ) {
      showNotification('error', 'Price and MRP must be positive numbers');
      return false;
    }

    if (Number(price) > Number(mrp)) {
      showNotification('error', 'Price cannot be higher than MRP');
      return false;
    }
  }

const allowedValidity = ['Free', '6 Months', '1 Year', 'Lifetime'];
if (!allowedValidity.includes(validityInDays)) {
  showNotification('error', 'Please select a valid course validity');
  return false;
}

  return true;
};

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      thumbnail: null,
      price: '',
      mrp: '',
      isFree: false,
      status: 'draft',
      validityInDays: '',
      estimatedDuration: '',
      tags: '',
      level: 'Beginner',
    
    });
    setThumbnailPreview(null);
    
    const imageInput = document.getElementById("thumbnailInput");
    if (imageInput) {
      imageInput.value = "";
    }
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  if (!isValidForm()) return;

  const courseData = new FormData();

  Object.keys(formData).forEach(key => {
    if (key === 'tags') {
      courseData.append(key, JSON.stringify(
        formData[key].split(',').map(tag => tag.trim()).filter(tag => tag)
      ));
    } else if (key === 'thumbnail') {
      // 👇 Append it as 'image' to match backend multer config
      courseData.append('image', formData.thumbnail);
    } else {
      courseData.append(key, formData[key]);
    }
  });

  // Optional debug
  for (let pair of courseData.entries()) {
    console.log(pair[0] + ':', pair[1]);
  }

  try {
    setLoading(true);
    await CourseApi.addCourse(courseData); 
    setLoading(false);
    showNotification('success', 'Course created successfully!');
    resetForm();
  } catch (error) {
    setLoading(false);
    console.error("Course API error:", error);
    showNotification('error', 'Failed to create course. Please try again.');
  }
};



  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-6 right-6 z-50 px-6 py-4 rounded-xl shadow-2xl transition-all duration-500 transform ${
          notification.type === 'success' 
            ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' 
            : 'bg-gradient-to-r from-red-500 to-pink-500 text-white'
        }`}>
          <div className="flex items-center space-x-3">
            {notification.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
            <span className="font-medium">{notification.message}</span>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-8 shadow-2xl">
            <div className="flex items-center space-x-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="text-lg font-medium text-gray-700">Creating course...</span>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto">
  
        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
            {/* Form Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-6">
              <h2 className="text-2xl font-bold text-white flex items-center">
                <FileText className="mr-3" size={24} />
                Course Information
              </h2>
            </div>

            <div className="p-8 space-y-6">
              {/* Title and Slug Row */}
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  {/* Course Title */}
  <div>
    <label className="block text-sm font-semibold text-gray-700 mb-2">
      Course Title *
    </label>
    <input
      type="text"
      name="title"
      value={formData.title}
      onChange={handleChange}
      placeholder="e.g., Complete Web Development Bootcamp"
      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
      required
    />
  </div>

  {/* Tags */}
  <div>
    <label className="block text-sm font-semibold text-gray-700 mb-2">
      <Tag className="inline mr-1" size={16} />
      Tags (comma separated)
    </label>
    <input
      type="text"
      name="tags"
      value={formData.tags}
      onChange={handleChange}
      placeholder="web development, javascript, react"
      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
    />
  </div>
</div>


              {/* Description */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Course Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe what students will learn in this course..."
                  rows={5}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 resize-none"
                  required
                />
              </div>

              {/* Thumbnail Upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Course Thumbnail *
                </label>
                <div
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 ${
                    dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
                  }`}
                  onDrop={handleDrop}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                >
                  {thumbnailPreview ? (
                    <div className="relative">
                      <img
                        src={thumbnailPreview}
                        alt="Thumbnail preview"
                        className="mx-auto h-48 w-auto rounded-lg shadow-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setThumbnailPreview(null);
                          setFormData(prev => ({ ...prev, thumbnail: null }));
                        }}
                        className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors duration-200"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <ImageIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                      <p className="text-gray-600 mb-2">
                        Drag and drop your thumbnail here, or
                      </p>
                      <label className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg cursor-pointer hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105">
                    
                        Choose File
                        <input
                          type="file"
                          id="thumbnailInput"
                          name="thumbnail"
                          accept="image/*"
                          onChange={handleChange}
                          className="hidden"
                          required
                        />
                      </label>
                      <p className="text-xs text-gray-500 mt-2">PNG, JPG, WEBP up to 5MB</p>
                    </>
                  )}
                </div>
              </div>

              {/* Pricing Section */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <DollarSign className="mr-2 text-green-600" size={20} />
                  Pricing Information
                </h3>
                
                <div className="flex items-center mb-4">
                  <input
                    type="checkbox"
                    id="isFree"
                    name="isFree"
                    checked={formData.isFree}
                    onChange={handleChange}
                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="isFree" className="ml-2 text-sm font-medium text-gray-700">
                    This is a free course
                  </label>
                </div>

                {!formData.isFree && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Course Price (₹) *
                      </label>
                      <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleChange}
                        placeholder="2999"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                        min="0"
                        required={!formData.isFree}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        MRP (₹) *
                      </label>
                      <input
                        type="number"
                        name="mrp"
                        value={formData.mrp}
                        onChange={handleChange}
                        placeholder="4999"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200"
                        min="0"
                        required={!formData.isFree}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Course Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <Clock className="inline mr-1" size={16} />
                    Estimated Duration *
                  </label>
                  <input
                    type="text"
                    name="estimatedDuration"
                    value={formData.estimatedDuration}
                    onChange={handleChange}
                    placeholder="e.g., 40 hours"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    <Star className="inline mr-1" size={16} />
                    Course Level
                  </label>
                  <select
                    name="level"
                    value={formData.level}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

              <div>
  <label className="block text-sm font-semibold text-gray-700 mb-2">
    Validity *
  </label>
  <select
  name="validityInDays"
  value={formData.validityInDays}
  onChange={handleChange}
    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
    required
  >
    <option value="">Select Validity</option>
    <option value="Free">Free</option>
    <option value="6 Months">6 Months</option>
    <option value="1 Year">1 Year</option>
    <option value="Lifetime">Lifetime</option>
  </select>
</div>

              </div>

              {/* Tags and Status */}
        
            </div>
          </div>

          {/* Submit Button */}
          <div className="text-center">
            <button
              type="submit"
              disabled={loading}
              className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-purple-600 text-white px-12 py-4 rounded-2xl font-bold text-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-purple-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative flex items-center justify-center space-x-3">
                <Save size={20} />
                <span>{loading ? 'Creating Course...' : 'Create Course'}</span>
              </div>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AdminCourseForm;