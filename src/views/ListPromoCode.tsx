import React, { useEffect, useState } from 'react';
import { Copy, Percent, DollarSign, Users, Calendar, CheckCircle, XCircle, Plus, Search, Filter } from 'lucide-react';
import { CourseApi } from '../services/api/course.api';
import LoaderOverlay from '../components/LoaderOverlay';
import {useNavigate} from 'react-router-dom'
import { set } from 'react-hook-form';
interface PromoCode {
  _id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
  createdAt: string;
}

function PromoCodeList() {
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState<boolean | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const Nevigate = useNavigate();

  useEffect(() => {
    fetchPromoCodes();
  }, []);

const fetchPromoCodes = async () => {
  try {
    setLoading(true);
    const response = await CourseApi.getpromoCodes();

    const promoCodeData = response?.promoCodes;

    if (Array.isArray(promoCodeData) && promoCodeData.length > 0) {
      const formatted = promoCodeData.map((promo: any) => ({
        _id: promo._id,
        code: promo.code,
        discountType: promo.discountType,
        discountValue: promo.discountValue,
        usageLimit: promo.usageLimit,
        usedCount: promo.usedCount,
        expiresAt: promo.expiresAt,
        isActive: promo.isActive,
        createdAt: promo.createdAt,
      }));
      setPromoCodes(formatted);
    } else {
      // No promo codes returned
      setPromoCodes([]); // Clear the list
    }
  } catch (error) {
    console.error('Failed to fetch promo codes:', error);
    setPromoCodes([]); // Clear the list if there's an error
  } finally {
    setLoading(false);
  }
};

  const copyToClipboard = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const filteredPromoCodes = promoCodes.filter(promo => {
    const matchesSearch = promo.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterActive === null ? true : promo.isActive === filterActive;
    return matchesSearch && matchesFilter;
  });

  const getUsagePercentage = (used: number, limit: number) => {
    return Math.round((used / limit) * 100);
  };

  return (
    <>
    <LoaderOverlay loading={loading} />
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Promo Codes</h1>
              <p className="text-gray-600">Manage and monitor all your promotional codes</p>
            </div>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl flex items-center" onClick={() => Nevigate('/account/promocode')}>
              <Plus size={20} className="mr-2" />
              Create New Code
            </button>
          </div>
        </div>

        {/* Filters */}
        {/* <div className="bg-white rounded-2xl p-6 shadow-lg mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search promo codes..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setFilterActive(null)}
                className={`px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                  filterActive === null 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterActive(true)}
                className={`px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                  filterActive === true 
                    ? 'bg-green-600 text-white shadow-lg' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Active
              </button>
              <button
                onClick={() => setFilterActive(false)}
                className={`px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
                  filterActive === false 
                    ? 'bg-red-600 text-white shadow-lg' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Inactive
              </button>
            </div>
          </div>
        </div> */}

        {/* Promo Cards Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPromoCodes.map((promo) => (
            <div key={promo._id} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
              {/* Header with Status */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  {promo.isActive ? (
                    <CheckCircle size={20} className="text-green-500 mr-2" />
                  ) : (
                    <XCircle size={20} className="text-red-500 mr-2" />
                  )}
                  <span className={`text-sm font-semibold ${promo.isActive ? 'text-green-700' : 'text-red-700'}`}>
                    {promo.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
           
              </div>

              {/* Promo Code */}
              <div className="mb-6">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border-2 border-dashed border-blue-200">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-blue-900 tracking-wider">
                      {promo.code}
                    </span>
                    <button
                      onClick={() => copyToClipboard(promo.code)}
                      className={`p-2 rounded-lg transition-all duration-200 ${
                        copiedCode === promo.code
                          ? 'bg-green-500 text-white'
                          : 'bg-blue-600 hover:bg-blue-700 text-white hover:scale-105'
                      }`}
                    >
                      <Copy size={16} />
                    </button>
                  </div>
                  {copiedCode === promo.code && (
                    <div className="mt-2 text-sm text-green-700 font-medium">
                      ✓ Copied to clipboard!
                    </div>
                  )}
                </div>
              </div>

              {/* Discount Display */}
              <div className="mb-6">
                <div className={`text-center py-4 rounded-xl ${
                  promo.discountType === 'percentage' 
                    ? 'bg-gradient-to-r from-green-400 to-green-600' 
                    : 'bg-gradient-to-r from-orange-400 to-orange-600'
                } text-white`}>
                  <div className="flex items-center justify-center mb-1">
                   
                  </div>
                  <div className="text-3xl font-bold">
                    {promo.discountType === 'percentage' ? `${promo.discountValue}%` : `₹${promo.discountValue}`}
                  </div>
                  <div className="text-sm opacity-90">
                    {promo.discountType === 'percentage' ? 'OFF' : 'FLAT DISCOUNT'}
                  </div>
                </div>
              </div>

              {/* Usage Stats */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-gray-700 flex items-center">
                    <Users size={16} className="mr-1" />
                    Usage
                  </span>
                  <span className="text-sm text-gray-600">
                    {promo.usedCount} / {promo.usageLimit}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      getUsagePercentage(promo.usedCount, promo.usageLimit) >= 90 
                        ? 'bg-red-500' 
                        : getUsagePercentage(promo.usedCount, promo.usageLimit) >= 70 
                        ? 'bg-yellow-500' 
                        : 'bg-green-500'
                    }`}
                    style={{ width: `${getUsagePercentage(promo.usedCount, promo.usageLimit)}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {getUsagePercentage(promo.usedCount, promo.usageLimit)}% used
                </div>
              </div>

              {/* Dates */}
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center">
                  <Calendar size={14} className="mr-2" />
                  <span>Expires: {new Date(promo.expiresAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center">
                  <Calendar size={14} className="mr-2" />
                  <span>Created: {new Date(promo.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredPromoCodes.length === 0 && (
          <div className="text-center py-16">
            <div className="bg-white rounded-2xl p-12 shadow-lg">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Filter size={32} className="text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No promo codes found</h3>
              <p className="text-gray-600 mb-6">
                {searchTerm ? 'Try adjusting your search terms' : 'Create your first promo code to get started'}
              </p>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200">
                Create Promo Code
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  );
}

export default PromoCodeList;