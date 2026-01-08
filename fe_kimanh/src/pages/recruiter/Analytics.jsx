import React, {useState, useEffect} from 'react';
import {toast} from 'react-toastify';
import servicePlanService from '../../services/servicePlanService';
import {formatDate} from '../../utils/formatters';

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [period, setPeriod] = useState('30');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, [period]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const response = await servicePlanService.getRecruiterAnalytics(period);
      setAnalytics(response.data);
    } catch (error) {
      console.error('Error loading analytics:', error);
      toast.error('Không thể tải dữ liệu thống kê');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      reviewing: 'bg-blue-100 text-blue-800',
      accepted: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      withdrawn: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: 'Chờ xử lý',
      reviewing: 'Đang xem xét',
      accepted: 'Chấp nhận',
      rejected: 'Từ chối',
      withdrawn: 'Đã rút'
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Thống kê & Phân tích</h1>
            <p className="mt-2 text-gray-600">
              Xem hiệu suất tuyển dụng và phân tích dữ liệu của bạn
            </p>
          </div>

          {/* Period Selector */}
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Thời gian:</label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="7">7 ngày qua</option>
              <option value="30">30 ngày qua</option>
              <option value="90">90 ngày qua</option>
              <option value="365">1 năm qua</option>
            </select>
          </div>
        </div>
      </div>

      {analytics && (
        <>
          {/* Application Trend Chart - ENHANCED */}
          <div className="bg-white shadow-lg rounded-xl p-6 mb-8 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Xu hướng ứng tuyển ({analytics.period})
              </h2>
              {analytics.applicationTrend && analytics.applicationTrend.length > 0 && (
                <div className="flex items-center space-x-2 text-sm">
                  {(() => {
                    const data = analytics.applicationTrend;
                    const recentAvg = data.slice(-7).reduce((sum, item) => sum + item.count, 0) / Math.min(7, data.length);
                    const olderAvg = data.slice(0, -7).reduce((sum, item) => sum + item.count, 0) / Math.max(1, data.length - 7);
                    const trend = recentAvg > olderAvg ? 'up' : recentAvg < olderAvg ? 'down' : 'stable';
                    const trendColor = trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600';
                    const trendBg = trend === 'up' ? 'bg-green-50' : trend === 'down' ? 'bg-red-50' : 'bg-gray-50';

                    return (
                      <div className={`flex items-center space-x-1 px-3 py-1 rounded-full ${trendBg}`}>
                        {trend === 'up' && (
                          <svg className={`w-4 h-4 ${trendColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                          </svg>
                        )}
                        {trend === 'down' && (
                          <svg className={`w-4 h-4 ${trendColor}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                          </svg>
                        )}
                        <span className={`font-medium ${trendColor}`}>
                          {trend === 'up' ? 'Tăng' : trend === 'down' ? 'Giảm' : 'Ổn định'}
                        </span>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            {analytics.applicationTrend && analytics.applicationTrend.length > 0 ? (
              <div className="space-y-6">
                {/* Enhanced Bar Chart */}
                <div className="relative h-48 flex items-end space-x-1">
                  {analytics.applicationTrend.map((item, index) => {
                    const maxCount = Math.max(...analytics.applicationTrend.map(d => d.count));
                    const heightPercent = maxCount > 0 ? (item.count / maxCount) * 100 : 0;

                    return (
                      <div key={item._id} className="group relative flex-1 flex flex-col items-center justify-end h-full">
                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-2 hidden group-hover:block z-10">
                          <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 whitespace-nowrap shadow-lg">
                            <div className="font-semibold">{item.count} ứng tuyền</div>
                            <div className="text-gray-300">
                              {new Date(item._id).toLocaleDateString('vi-VN', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Bar */}
                        <div
                          className="w-full rounded-t-lg transition-all duration-300 hover:opacity-80 cursor-pointer"
                          style={{
                            height: `${Math.max(heightPercent, 2)}%`,
                            background: item.count > 0
                              ? 'linear-gradient(to top, #3B82F6, #60A5FA)'
                              : '#E5E7EB'
                          }}
                        ></div>
                      </div>
                    );
                  })}
                </div>

                {/* Date Labels */}
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <span>{new Date(analytics.applicationTrend[0]._id).toLocaleDateString('vi-VN')}</span>
                  <span>{new Date(analytics.applicationTrend[analytics.applicationTrend.length - 1]._id).toLocaleDateString('vi-VN')}</span>
                </div>

                {/* Summary Cards with Gradients */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-bold text-blue-700">
                          {analytics.applicationTrend.reduce((sum, item) => sum + item.count, 0)}
                        </div>
                        <div className="text-sm text-blue-600 font-medium mt-1">Tổng ứng tuyển</div>
                      </div>
                      <div className="w-10 h-10 bg-blue-200 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-blue-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-bold text-purple-700">
                          {Math.round(analytics.applicationTrend.reduce((sum, item) => sum + item.count, 0) / analytics.applicationTrend.length)}
                        </div>
                        <div className="text-sm text-purple-600 font-medium mt-1">TB/ngày</div>
                      </div>
                      <div className="w-10 h-10 bg-purple-200 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-purple-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-bold text-green-700">
                          {Math.max(...analytics.applicationTrend.map(item => item.count))}
                        </div>
                        <div className="text-sm text-green-600 font-medium mt-1">Cao nhất</div>
                      </div>
                      <div className="w-10 h-10 bg-green-200 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 border border-orange-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-bold text-orange-700">
                          {Math.min(...analytics.applicationTrend.map(item => item.count))}
                        </div>
                        <div className="text-sm text-orange-600 font-medium mt-1">Thấp nhất</div>
                      </div>
                      <div className="w-10 h-10 bg-orange-200 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-orange-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="flex flex-col items-center justify-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Chưa có dữ liệu ứng tuyển
                  </h3>
                  <p className="text-gray-500 text-sm max-w-sm text-center">
                    Hãy đăng tin tuyển dụng để bắt đầu nhận ứng tuyển và theo dõi xu hướng
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Applications by Status & Top Jobs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Applications by Status - ENHANCED */}
            <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Phân bố theo trạng thái
              </h2>

              {analytics.applicationsByStatus && analytics.applicationsByStatus.length > 0 ? (
                <div className="space-y-4">
                  {analytics.applicationsByStatus.map((item) => {
                    const total = analytics.applicationsByStatus.reduce((sum, status) => sum + status.count, 0);
                    const percentage = total > 0 ? (item.count / total) * 100 : 0;

                    return (
                      <div key={item._id} className="group p-3 rounded-lg hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-3">
                            <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full ${getStatusColor(item._id)}`}>
                              {getStatusLabel(item._id)}
                            </span>
                            <span className="text-sm font-medium text-gray-900">
                              {item.count} ứng tuyển
                            </span>
                          </div>
                          <span className="text-sm font-bold text-gray-900">
                            {percentage.toFixed(1)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-blue-500 to-blue-600 h-2.5 rounded-full transition-all duration-500"
                            style={{width: `${percentage}%`}}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-3">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <p className="text-gray-500 text-sm">Chưa có đữ liệu ứng tuyển</p>
                  </div>
                </div>
              )}
            </div>

            {/* Top Performing Jobs - ENHANCED */}
            <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-100">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Tin tuyển dụng hiệu quả nhất
              </h2>

              {analytics.topJobs && analytics.topJobs.length > 0 ? (
                <div className="space-y-3">
                  {analytics.topJobs.map((job, index) => (
                    <div key={job._id} className="group p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                          <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-500 text-white' :
                            index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-white' :
                              index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-500 text-white' :
                                'bg-gradient-to-br from-blue-400 to-blue-500 text-white'
                            }`}>
                            {index + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate">
                              {job.title}
                            </p>
                            <p className="text-sm text-gray-500 flex items-center space-x-1 mt-0.5">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              <span>{job.views_count || 0} lượt xem</span>
                            </p>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0 ml-4">
                          <div className="text-xl font-bold text-blue-600">
                            {job.applicationCount}
                          </div>
                          <div className="text-xs text-gray-500">ứng tuyển</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-purple-200 rounded-full flex items-center justify-center mb-3">
                      <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                      </svg>
                    </div>
                    <p className="text-gray-500 text-sm">Chưa có dữ liệu tin tuyển dụng</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Summary Cards - ENHANCED */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center shadow-sm">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Tổng ứng tuyển</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">
                    {analytics.applicationTrend ?
                      analytics.applicationTrend.reduce((sum, item) => sum + item.count, 0) : 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-200 rounded-xl flex items-center justify-center shadow-sm">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Được chấp nhận</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">
                    {analytics.applicationsByStatus ?
                      (analytics.applicationsByStatus.find(s => s._id === 'accepted')?.count || 0) : 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-yellow-100 to-yellow-200 rounded-xl flex items-center justify-center shadow-sm">
                    <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Đang xử lý</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">
                    {analytics.applicationsByStatus ?
                      (analytics.applicationsByStatus.find(s => s._id === 'pending')?.count || 0) +
                      (analytics.applicationsByStatus.find(s => s._id === 'reviewing')?.count || 0) : 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-100 hover:shadow-xl transition-shadow">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl flex items-center justify-center shadow-sm">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Tin hiệu quả nhất</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">
                    {analytics.topJobs && analytics.topJobs.length > 0 ?
                      analytics.topJobs[0].applicationCount : 0}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
