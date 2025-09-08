import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Tag, 
  Percent, 
  DollarSign, 
  Calendar, 
  Users, 
  Eye, 
  EyeOff,
  Save,
  X,
  Check,
  AlertCircle,
  Search,
  Filter,
  MoreVertical
} from 'lucide-react';
import {CourseApi} from "../services/api/course.api"

interface PromoCode {
  _id: string;
  code: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  applicableCourses: Course[];
  usageLimit: number;
  usedCount: number;
  expiresAt?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface Course {
  _id: string;
  title: string;
}

interface Notification {
  type: 'success' | 'error';
  message: string;
}


function App() {
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingPromo, setEditingPromo] = useState<PromoCode | null>(null);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<Notification | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');

  const [formData, setFormData] = useState({
    code: '',
    discountType: 'percentage' as 'percentage' | 'flat',
    discountValue: null,
    applicableCourses: [] as string[],
    usageLimit: null,
    expiresAt: '',
    isActive: true
  });
const generatePromoCode = () => {
  const words = ['SAVE', 'NEWUSER', 'WELCOME', 'DEAL', 'OFFER', 'JOINNOW', 'ACCESS'];
  const suffix = Math.floor(Math.random() * 900 + 100); // 3 digit random
  const randomWord = words[Math.floor(Math.random() * words.length)];
  const newCode = `${randomWord}${suffix}`;

  setFormData(prev => ({
    ...prev,
    code: newCode
  }));
};
const fetchCourses = async () => {
  try {
    const response = await CourseApi.getCourses(); 
    const courseData =  await response.data

    console.log('Full Response:', courseData);

    if (Array.isArray(courseData)) {
    
      const courses = courseData.map(course => ({
        _id: course._id,
        title: course.title
      }));
      setCourses(courses);
    } else {
      console.warn('⚠️ Unexpected response structure:', courseData);
    }
  } catch (error) {
    console.error('Error fetching courses:', error);
  }
};
const fetchPromoCodes = async () => {
  try {
    const response = await CourseApi.getpromoCodes(); 
    const promoCodeData = await response.promoCodes;

    console.log('Fetched Promo Codes:', promoCodeData);

    if (Array.isArray(promoCodeData)) {
      const formattedPromoCodes = promoCodeData.map((promo) => ({
        _id: promo._id,
        code: promo.code,
        discountType: promo.discountType,
        discountValue: promo.discountValue,
        applicableCourses: Array.isArray(promo.applicableCourses)
    ? promo.applicableCourses
        .filter(course => course && course._id && course.title) 
        .map(course => ({
          _id: course._id,
          title: course.title
        }))
    : [],
        usageLimit: promo.usageLimit,
        usedCount: promo.usedCount,
        expiresAt: new Date(promo.expiresAt),
        isActive: promo.isActive,
        createdAt: new Date(promo.createdAt),
        updatedAt: new Date(promo.updatedAt)
      }));

      setPromoCodes(formattedPromoCodes);
    } else {
      console.warn('⚠️ Unexpected promo code response structure:', promoCodeData);
    }
  } catch (error) {
    console.error('Error fetching promo codes:', error);
  }
};
  useEffect(() => {
  fetchCourses();

fetchPromoCodes()
 
  
  }, []);

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const handleChange = (
  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
) => {
  const { name, value, type } = e.target;

  if (type === 'checkbox') {
    const checked = (e.target as HTMLInputElement).checked;
    setFormData(prev => ({ ...prev, [name]: checked }));
  } else if (name === 'applicableCourses') {
    const selectedOptions = Array.from((e.target as HTMLSelectElement).selectedOptions);
    const selectedIds = selectedOptions.map(option => option.value);
    setFormData(prev => ({ ...prev, [name]: selectedIds }));
  } else if (type === 'number') {
  const numericValue = parseInt(value, 10);
  setFormData(prev => ({ ...prev, [name]: isNaN(numericValue) ? 0 : numericValue }));
}
 else {
    setFormData(prev => ({ ...prev, [name]: value }));
  }
};


const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoading(true);
console.log("🚀 Final usageLimit before sending:", formData.usageLimit, "->", Number(formData.usageLimit));

  try {
    const promoData = {
      code: formData.code,
      discountType: formData.discountType,
      discountValue: Number(formData.discountValue),
      applicableCourses: formData.applicableCourses, 
      usageLimit: formData.usageLimit,
      expiresAt: formData.expiresAt ? new Date(formData.expiresAt) : undefined,
      isActive: formData.isActive
    };

    if (editingPromo) {
      await CourseApi.updatePromoCode(editingPromo._id, promoData);
      showNotification('success', 'Promo code updated successfully!');
       fetchPromoCodes();
      fetchCourses();
    } else {
      await CourseApi.createPromoCode(promoData); 
      showNotification('success', 'Promo code created successfully!');
      fetchPromoCodes();
      fetchCourses();
    }
    resetForm();
  } catch (error) {
    console.error(error);
    showNotification('error', 'Something went wrong. Please try again.');
  } finally {
    setLoading(false);
  }
};


  const resetForm = () => {
    setFormData({
      code: '',
      discountType: 'percentage',
      discountValue: 0,
      applicableCourses: [],
      usageLimit: 1,
      expiresAt: '',
      isActive: true
    });
    setShowForm(false);
    setEditingPromo(null);
  };

  const handleEdit = (promo: PromoCode) => {
    setEditingPromo(promo);
    setFormData({
      code: promo.code,
      discountType: promo.discountType,
      discountValue: promo.discountValue,
      applicableCourses: promo.applicableCourses.map(course => course._id),
      usageLimit: promo.usageLimit,
      expiresAt: promo.expiresAt ? promo.expiresAt.toISOString().split('T')[0] : '',
      isActive: promo.isActive
    });
    setShowForm(true);
  };

  const handleDelete = async (promoId: string) => {
    if (!confirm('Are you sure you want to delete this promo code?')) return;
    console.log("Deleting promo code with ID:", promoId);
    
    setLoading(true);
    try {
      await CourseApi.deletePromoCode(promoId);
      setPromoCodes(prev => prev.filter(promo => promo._id !== promoId));
      showNotification('success', 'Promo code deleted successfully!');
    } catch (error) {
      showNotification('error', 'Failed to delete promo code.');
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (promoId: string) => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setPromoCodes(prev => prev.map(promo => 
        promo._id === promoId 
          ? { ...promo, isActive: !promo.isActive, updatedAt: new Date() }
          : promo
      ));
      showNotification('success', 'Promo code status updated!');
    } catch (error) {
      showNotification('error', 'Failed to update status.');
    } finally {
      setLoading(false);
    }
  };

  const filteredPromoCodes = promoCodes.filter(promo => {
    const matchesSearch = promo.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || 
      (filterStatus === 'active' && promo.isActive) ||
      (filterStatus === 'inactive' && !promo.isActive);
    return matchesSearch && matchesFilter;
  });

  const getUsagePercentage = (promo: PromoCode) => {
    return Math.round((promo.usedCount / promo.usageLimit) * 100);
  };

  const isExpired = (promo: PromoCode) => {
    return promo.expiresAt && new Date() > promo.expiresAt;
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
              <span className="text-lg font-medium text-gray-700">Processing...</span>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">Promo Code Management</h1>
              <p className="text-gray-600">Create and manage discount codes for your courses</p>
            </div>
        <button
  onClick={() => setShowForm(!showForm)}
  className="btn btn-gradient d-inline-flex align-items-center px-4 py-2 fw-semibold text-white shadow-sm"
  style={{
    background: 'linear-gradient(to right, #2563eb, #7c3aed)', // from-blue-600 to-purple-600
    borderRadius: '0.75rem',
    transition: 'all 0.3s ease-in-out',
    transform: 'scale(1)',
  }}
  onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
  onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
>
  <Plus size={18} className="me-2" />
  {showForm ? 'Cancel' : 'Create Promo Code'}
</button>

          </div>
        </div>

        {/* Form */}
    {showForm && (
  <form onSubmit={handleSubmit} className="mb-8">
    <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
      {/* Form Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-6">
        <h2 className="text-2xl font-bold text-white flex items-center">
          <Tag className="mr-3" size={24} />
          {editingPromo ? 'Edit Promo Code' : 'Create New Promo Code'}
        </h2>
      </div>

      <div className="p-8 space-y-6">
        {/* Code and Discount Type */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Promo Code *
            </label>
            <input
              type="text"
              name="code"
              value={formData.code}
              onChange={handleChange}
              placeholder="e.g., WELCOME50"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 uppercase"
              required
            />
            <div className="flex justify-between items-center mt-1">
              <p className="text-xs text-gray-500">Code must be unique and uppercase.</p>
              <button
                type="button"
                onClick={generatePromoCode}
                className="text-sm text-blue-600 hover:underline"
              >
                Generate Code
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Discount Type *
            </label>
            <select
              name="discountType"
              value={formData.discountType}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
            >
              <option value="percentage">Percentage (%)</option>
              {/* <option value="flat">Flat (₹)</option> -- Enable if needed */}
            </select>
          </div>
        </div>

        {/* Discount Value and Usage Limit */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <div className="flex items-center">
                {formData.discountType === 'percentage' ? (
                  <Percent size={16} className="mr-1" />
                ) : (
                  <DollarSign size={16} className="mr-1" />
                )}
                Discount Value *
              </div>
            </label>
            <input
              type="number"
              name="discountValue"
              value={formData.discountValue}
              onChange={handleChange}
              placeholder={formData.discountType === 'percentage' ? '50' : '1000'}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              min="0"
              max={formData.discountType === 'percentage' ? '100' : undefined}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Users className="inline mr-1" size={16} />
              Usage Limit *
            </label>
            <input
              type="number"
              name="usageLimit"
              value={formData.usageLimit}
              onChange={handleChange}
              placeholder="100"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              min="1"
              required
            />
          </div>
        </div>

        {/* Applicable Courses */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Applicable Courses (Leave empty for all courses)
          </label>
          <select
            name="applicableCourses"
            multiple
            value={formData.applicableCourses}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 h-32"
          >
            {courses.map(course => (
              <option key={course._id} value={course._id}>
                {course.title}
              </option>
            ))}
          </select>
          <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple courses</p>
        </div>

        {/* Expiry and Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Calendar className="inline mr-1" size={16} />
              Expiry Date (Optional)
            </label>
            <input
              type="date"
              name="expiresAt"
              value={formData.expiresAt}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
            />
          </div>

          <div className="flex items-end">
            <div className="flex items-center h-12">
              <input
                type="checkbox"
                id="isActive"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="isActive" className="ml-2 text-sm font-medium text-gray-700">
                Active promo code
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Form Buttons */}
     <div className="bg-light px-4 py-3 d-flex justify-content-end gap-3">
  <button
    type="button"
    onClick={resetForm}
    className="btn btn-outline-secondary px-4 py-2 rounded-pill fw-semibold"
  >
    Cancel
  </button>

  <button
    type="submit"
    disabled={loading}
    className="btn d-flex align-items-center text-white fw-semibold px-4 py-2 rounded-pill"
    style={{
      background: 'linear-gradient(to right, #2563eb, #7c3aed)',
      border: 'none',
      transition: 'all 0.3s ease-in-out',
      transform: 'scale(1)',
      opacity: loading ? 0.6 : 1,
      cursor: loading ? 'not-allowed' : 'pointer'
    }}
    onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.05)')}
    onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
  >
    <Save size={16} className="me-2" />
    {editingPromo ? 'Update Promo Code' : 'Create Promo Code'}
  </button>
</div>

    </div>
  </form>
)}


        {/* Search and Filter */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search promo codes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              />
            </div>
            
            <div className="flex items-center space-x-4">
              <Filter className="text-gray-400" size={20} />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as 'all' | 'active' | 'inactive')}
                className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
              >
                <option value="all">All Status</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
          </div>
        </div>

        {/* Promo Codes Table */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">
              Promo Codes ({filteredPromoCodes.length})
            </h3>
          </div>

          {filteredPromoCodes.length === 0 ? (
            <div className="p-12 text-center">
              <Tag className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500 text-lg">No promo codes found</p>
              <p className="text-gray-400 mt-2">Create your first promo code to get started</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Discount</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usage</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Courses</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expires</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredPromoCodes.map((promo) => (
                    <tr key={promo._id} className="hover:bg-gray-50 transition-colors duration-150">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                            <Tag className="text-white" size={16} />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{promo.code}</div>
                            <div className="text-sm text-gray-500">
                              Created {promo.createdAt.toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {promo.discountType === 'percentage' ? (
                            <Percent className="text-green-500 mr-1" size={16} />
                          ) : (
                            <DollarSign className="text-green-500 mr-1" size={16} />
                          )}
                          <span className="text-sm font-medium text-gray-900">
                            {promo.discountValue}{promo.discountType === 'percentage' ? '%' : '₹'} off
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <div className="text-sm text-gray-900">
                            {promo.usedCount} / {promo.usageLimit}
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full transition-all duration-300 ${
                                getUsagePercentage(promo) >= 90 ? 'bg-red-500' :
                                getUsagePercentage(promo) >= 70 ? 'bg-yellow-500' : 'bg-green-500'
                              }`}
                              style={{ width: `${getUsagePercentage(promo)}%` }}
                            />
                          </div>
                          <div className="text-xs text-gray-500">
                            {getUsagePercentage(promo)}% used
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900">
                          {promo.applicableCourses.length === 0 ? (
                            <span className="text-blue-600 font-medium">All Courses</span>
                          ) : (
                            <div className="space-y-1">
                              {promo.applicableCourses.slice(0, 2).map(course => (
                                <div key={course._id} className="text-xs text-gray-600">
                                  {course.title}
                                </div>
                              ))}
                              {promo.applicableCourses.length > 2 && (
                                <div className="text-xs text-blue-600">
                                  +{promo.applicableCourses.length - 2} more
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {promo.expiresAt ? (
                            <div className={`${isExpired(promo) ? 'text-red-600' : 'text-gray-900'}`}>
                              {promo.expiresAt.toLocaleDateString()}
                              {isExpired(promo) && (
                                <div className="text-xs text-red-500">Expired</div>
                              )}
                            </div>
                          ) : (
                            <span className="text-green-600">No expiry</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => toggleStatus(promo._id)}
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
                            promo.isActive && !isExpired(promo)
                              ? 'bg-green-100 text-green-800 hover:bg-green-200'
                              : 'bg-red-100 text-red-800 hover:bg-red-200'
                          }`}
                        >
                          {promo.isActive && !isExpired(promo) ? (
                            <>
                              <Eye size={12} className="mr-1" />
                              Active
                            </>
                          ) : (
                            <>
                              <EyeOff size={12} className="mr-1" />
                              {isExpired(promo) ? 'Expired' : 'Inactive'}
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEdit(promo)}
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-all duration-200"
                            title="Edit"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(promo._id)}
                            className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-all duration-200"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;