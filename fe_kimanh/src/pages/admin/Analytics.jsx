import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import {useEffect, useState} from 'react';
import {Bar, Doughnut, Line} from 'react-chartjs-2';
import {toast} from 'react-toastify';
import adminService from '../../services/adminService';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Analytics = () => {
  const [timeRange, setTimeRange] = useState('7days');
  const [loading, setLoading] = useState(true);
  const [exportLoading, setExportLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState({
    userGrowth: {labels: [], datasets: []},
    jobStats: {labels: [], datasets: []},
    applicationStats: {labels: [], datasets: []},
    userDistribution: {labels: [], datasets: []},
    revenueStats: {labels: [], datasets: []}
  });
  const [keyMetrics, setKeyMetrics] = useState({
    userGrowthPercent: 0,
    newJobsCount: 0,
    applicationRate: 0,
    monthlyRevenue: 0
  });
  const [summaryStats, setSummaryStats] = useState({
    topSkills: [],
    topLocations: [],
    salaryRanges: []
  });

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);

      const [
        analyticsResponse,
        userGrowthResponse,
        jobStatsResponse,
        applicationStatsResponse,
        revenueStatsResponse
      ] = await Promise.all([
        adminService.getAnalytics({timeRange}),
        adminService.getUserGrowthData(timeRange),
        adminService.getJobStatistics(timeRange),
        adminService.getApplicationStatistics(timeRange),
        adminService.getRevenueStatistics(timeRange)
      ]);

      if (analyticsResponse?.success) {
        const data = analyticsResponse.data;
        setKeyMetrics({
          userGrowthPercent: data.userGrowthPercent || 0,
          newJobsCount: data.newJobsCount || 0,
          jobGrowthPercent: data.jobGrowthPercent || 0,
          applicationRate: data.applicationRate || 0,
          applicationGrowthPercent: data.applicationGrowthPercent || 0,
          monthlyRevenue: data.monthlyRevenue || 0,
          revenueGrowthPercent: data.revenueGrowthPercent || 0
        });

        setSummaryStats({
          topSkills: data.topSkills || [],
          topLocations: data.topLocations || [],
          salaryRanges: data.salaryRanges || []
        });
      }

      const chartData = {};

      if (userGrowthResponse?.success) {
        const data = userGrowthResponse.data;
        chartData.userGrowth = {
          labels: data.labels || [],
          datasets: [
            {
              label: 'Ứng viên',
              data: data.candidates || [],
              borderColor: 'rgb(99, 102, 241)',
              backgroundColor: 'rgba(99, 102, 241, 0.1)',
              tension: 0.4,
              fill: true,
            },
            {
              label: 'Nhà tuyển dụng',
              data: data.recruiters || [],
              borderColor: 'rgb(236, 72, 153)',
              backgroundColor: 'rgba(236, 72, 153, 0.1)',
              tension: 0.4,
              fill: true,
            },
          ],
        };
      }

      if (jobStatsResponse?.success) {
        const data = jobStatsResponse.data;
        chartData.jobStats = {
          labels: data.labels || [],
          datasets: [
            {
              label: 'Số lượng việc làm',
              data: data.values || [],
              backgroundColor: [
                'rgba(99, 102, 241, 0.8)',
                'rgba(236, 72, 153, 0.8)',
                'rgba(251, 146, 60, 0.8)',
                'rgba(34, 197, 94, 0.8)',
                'rgba(168, 85, 247, 0.8)',
                'rgba(59, 130, 246, 0.8)',
              ],
              borderRadius: 8,
            },
          ],
        };
      }

      if (applicationStatsResponse?.success) {
        const data = applicationStatsResponse.data;
        chartData.applicationStats = {
          labels: data.labels || [],
          datasets: [
            {
              label: 'Đơn ứng tuyển',
              data: data.applications || [],
              backgroundColor: 'rgba(168, 85, 247, 0.8)',
              borderRadius: 6,
            },
            {
              label: 'Đơn được chấp nhận',
              data: data.accepted || [],
              backgroundColor: 'rgba(34, 197, 94, 0.8)',
              borderRadius: 6,
            },
          ],
        };
      }

      if (revenueStatsResponse?.success) {
        const data = revenueStatsResponse.data;
        chartData.revenueStats = {
          labels: data.labels || [],
          datasets: [
            {
              label: 'Doanh thu (triệu VNĐ)',
              data: data.values || [],
              borderColor: 'rgb(34, 197, 94)',
              backgroundColor: 'rgba(34, 197, 94, 0.1)',
              tension: 0.4,
              fill: true,
            },
          ],
        };
      }

      if (analyticsResponse?.success && analyticsResponse.data?.userDistribution) {
        const dist = analyticsResponse.data.userDistribution;
        chartData.userDistribution = {
          labels: ['Ứng viên', 'Nhà tuyển dụng', 'Admin'],
          datasets: [
            {
              data: [dist.candidates || 0, dist.recruiters || 0, dist.admins || 0],
              backgroundColor: [
                'rgba(99, 102, 241, 0.9)',
                'rgba(236, 72, 153, 0.9)',
                'rgba(251, 146, 60, 0.9)',
              ],
              borderWidth: 0,
            },
          ],
        };
      }

      setAnalyticsData(prevData => ({...prevData, ...chartData}));

    } catch (error) {
      console.error('Error fetching analytics data:', error);
      toast.error('Không thể tải dữ liệu phân tích');
      loadMockData();
    } finally {
      setLoading(false);
    }
  };

  const loadMockData = () => {
    setAnalyticsData({
      userGrowth: {
        labels: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
        datasets: [
          {
            label: 'Ứng viên',
            data: [12, 19, 8, 15, 20, 25, 18],
            borderColor: 'rgb(99, 102, 241)',
            backgroundColor: 'rgba(99, 102, 241, 0.1)',
            tension: 0.4,
            fill: true,
          },
          {
            label: 'Nhà tuyển dụng',
            data: [3, 5, 2, 4, 6, 8, 5],
            borderColor: 'rgb(236, 72, 153)',
            backgroundColor: 'rgba(236, 72, 153, 0.1)',
            tension: 0.4,
            fill: true,
          },
        ],
      },
      jobStats: {
        labels: ['Frontend', 'Backend', 'Full Stack', 'DevOps', 'Mobile', 'AI/ML'],
        datasets: [
          {
            label: 'Số lượng việc làm',
            data: [45, 38, 25, 15, 22, 12],
            backgroundColor: [
              'rgba(99, 102, 241, 0.8)',
              'rgba(236, 72, 153, 0.8)',
              'rgba(251, 146, 60, 0.8)',
              'rgba(34, 197, 94, 0.8)',
              'rgba(168, 85, 247, 0.8)',
              'rgba(59, 130, 246, 0.8)',
            ],
            borderRadius: 8,
          },
        ],
      },
      applicationStats: {
        labels: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
        datasets: [
          {
            label: 'Đơn ứng tuyển',
            data: [65, 78, 45, 89, 67, 92, 55],
            backgroundColor: 'rgba(168, 85, 247, 0.8)',
            borderRadius: 6,
          },
          {
            label: 'Đơn được chấp nhận',
            data: [15, 22, 12, 25, 18, 28, 16],
            backgroundColor: 'rgba(34, 197, 94, 0.8)',
            borderRadius: 6,
          },
        ],
      },
      userDistribution: {
        labels: ['Ứng viên', 'Nhà tuyển dụng', 'Admin'],
        datasets: [
          {
            data: [756, 123, 5],
            backgroundColor: [
              'rgba(99, 102, 241, 0.9)',
              'rgba(236, 72, 153, 0.9)',
              'rgba(251, 146, 60, 0.9)',
            ],
            borderWidth: 0,
          },
        ],
      },
      revenueStats: {
        labels: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6'],
        datasets: [
          {
            label: 'Doanh thu (triệu VNĐ)',
            data: [45, 52, 38, 65, 58, 72],
            borderColor: 'rgb(34, 197, 94)',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            tension: 0.4,
            fill: true,
          },
        ],
      }
    });

    setKeyMetrics({
      userGrowthPercent: 15.3,
      newJobsCount: 23,
      applicationRate: 67.8,
      monthlyRevenue: 72
    });

    setSummaryStats({
      topSkills: [
        {skill: 'React', count: 145, percent: 85},
        {skill: 'Node.js', count: 128, percent: 75},
        {skill: 'Python', count: 98, percent: 57},
        {skill: 'Java', count: 87, percent: 51},
        {skill: 'TypeScript', count: 76, percent: 44}
      ],
      topLocations: [
        {location: 'TP. Hồ Chí Minh', count: 234, percent: 100},
        {location: 'Hà Nội', count: 198, percent: 85},
        {location: 'Đà Nẵng', count: 67, percent: 29},
        {location: 'Cần Thơ', count: 23, percent: 10},
        {location: 'Hải Phòng', count: 15, percent: 6}
      ],
      salaryRanges: [
        {range: '10-15M VNĐ', count: 89, percent: 100},
        {range: '15-25M VNĐ', count: 76, percent: 85},
        {range: '25-40M VNĐ', count: 45, percent: 51},
        {range: '40-60M VNĐ', count: 23, percent: 26},
        {range: '60M+ VNĐ', count: 12, percent: 13}
      ]
    });
  };

  const handleExportReport = async () => {
    try {
      setExportLoading(true);

      const reportDate = new Date().toLocaleDateString('vi-VN');
      const timeRangeLabel = timeRange === '7days' ? '7 ngày' :
        timeRange === '30days' ? '30 ngày' :
          timeRange === '90days' ? '90 ngày' : '12 tháng';

      const summaryHeaders = ['Thông tin báo cáo', 'Giá trị'];
      const summaryRows = [
        ['Ngày xuất báo cáo', reportDate],
        ['Khoảng thời gian', timeRangeLabel],
        ['Tăng trưởng người dùng (%)', keyMetrics.userGrowthPercent],
        ['Số việc làm mới', keyMetrics.newJobsCount],
        ['Tỷ lệ ứng tuyển (%)', keyMetrics.applicationRate],
        ['Doanh thu tháng (triệu VNĐ)', keyMetrics.monthlyRevenue]
      ];

      const skillsHeaders = ['Kỹ năng', 'Số lượng', 'Tỷ lệ (%)'];
      const skillsRows = summaryStats.topSkills.map(item => [item.skill, item.count, item.percent]);

      const locationsHeaders = ['Địa điểm', 'Số lượng', 'Tỷ lệ (%)'];
      const locationsRows = summaryStats.topLocations.map(item => [
        typeof item.location === 'object' ? (item.location?.city || 'N/A') : item.location,
        item.count,
        item.percent
      ]);

      const salaryHeaders = ['Mức lương', 'Số lượng', 'Tỷ lệ (%)'];
      const salaryRows = summaryStats.salaryRanges.map(item => [item.range, item.count, item.percent]);

      const BOM = '\uFEFF';
      const csvContent = BOM +
        'BÁO CÁO PHÂN TÍCH\n\n' +
        'TỔNG QUAN\n' +
        [summaryHeaders, ...summaryRows].map(row =>
          row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        ).join('\n') +
        '\n\nKỸ NĂNG PHỔ BIẾN\n' +
        [skillsHeaders, ...skillsRows].map(row =>
          row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        ).join('\n') +
        '\n\nĐỊA ĐIỂM PHỔ BIẾN\n' +
        [locationsHeaders, ...locationsRows].map(row =>
          row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        ).join('\n') +
        '\n\nMỨC LƯƠNG\n' +
        [salaryHeaders, ...salaryRows].map(row =>
          row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        ).join('\n');

      const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bao_cao_phan_tich_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);

      toast.success('Xuất báo cáo Excel thành công');
    } catch (error) {
      console.error('Error exporting report:', error);
      toast.error('Không thể xuất báo cáo');
    } finally {
      setExportLoading(false);
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 15,
          font: {size: 12, weight: '500'}
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        borderRadius: 8,
        titleFont: {size: 13, weight: '600'},
        bodyFont: {size: 12}
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {color: 'rgba(0, 0, 0, 0.05)'},
        ticks: {font: {size: 11}}
      },
      x: {
        grid: {display: false},
        ticks: {font: {size: 11}}
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {size: 12, weight: '500'}
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        borderRadius: 8
      }
    },
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-10 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 bg-gradient-to-br from-gray-200 to-gray-300 rounded-2xl"></div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-96 bg-gradient-to-br from-gray-200 to-gray-300 rounded-2xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Modern Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-3xl shadow-2xl p-8 text-white">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold flex items-center">
                <svg className="w-10 h-10 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Dashboard Analytics
              </h1>
              <p className="text-indigo-100 text-lg">Theo dõi hiệu suất và xu hướng của hệ thống</p>
            </div>
            <div className="mt-6 lg:mt-0 flex items-center space-x-4">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-5 py-3 bg-white/20 backdrop-blur-lg border-2 border-white/30 rounded-xl text-white font-medium focus:outline-none focus:ring-2 focus:ring-white/50 cursor-pointer"
              >
                <option value="7days" className="text-gray-900">📅 7 ngày qua</option>
                <option value="30days" className="text-gray-900">📅 30 ngày qua</option>
                <option value="90days" className="text-gray-900">📅 90 ngày qua</option>
                <option value="1year" className="text-gray-900">📅 1 năm qua</option>
              </select>
              <button
                onClick={handleExportReport}
                disabled={exportLoading}
                className="px-6 py-3 bg-white text-indigo-600 font-semibold rounded-xl hover:bg-indigo-50 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                {exportLoading ? 'Đang xuất...' : 'Xuất báo cáo'}
              </button>
            </div>
          </div>
        </div>

        {/* Key Metrics - Glassmorphism Cards */}
        {/* Key Metrics - Professional Minimalist Design */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Candidates Card */}
          <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 p-6 border border-gray-100 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-indigo-50 rounded-xl group-hover:bg-indigo-100 transition-colors">
                <svg className="w-8 h-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <div className={`px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center ${keyMetrics.userGrowthPercent >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {keyMetrics.userGrowthPercent >= 0 ? (
                  <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                ) : (
                  <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                  </svg>
                )}
                {Math.abs(keyMetrics.userGrowthPercent) > 999 ? '>999%' : `${Math.abs(keyMetrics.userGrowthPercent)}%`}
              </div>
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium mb-1">Tăng trưởng người dùng</p>
              <h3 className="text-3xl font-bold text-gray-900">{keyMetrics.userGrowthPercent > 0 ? '+' : ''}{keyMetrics.userGrowthPercent}%</h3>
            </div>
          </div>

          {/* Jobs Card */}
          <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 p-6 border border-gray-100 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-emerald-50 rounded-xl group-hover:bg-emerald-100 transition-colors">
                <svg className="w-8 h-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div className={`px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center ${keyMetrics.jobGrowthPercent >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {keyMetrics.jobGrowthPercent >= 0 ? (
                  <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                ) : (
                  <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                  </svg>
                )}
                {Math.abs(keyMetrics.jobGrowthPercent) > 999 ? 'Mới' : `${Math.abs(keyMetrics.jobGrowthPercent)}%`}
              </div>
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium mb-1">Việc làm mới</p>
              <h3 className="text-3xl font-bold text-gray-900">{keyMetrics.newJobsCount}</h3>
            </div>
          </div>

          {/* Applications Card */}
          <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 p-6 border border-gray-100 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-purple-50 rounded-xl group-hover:bg-purple-100 transition-colors">
                <svg className="w-8 h-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className={`px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center ${keyMetrics.applicationGrowthPercent >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {keyMetrics.applicationGrowthPercent >= 0 ? (
                  <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                ) : (
                  <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                  </svg>
                )}
                {Math.abs(keyMetrics.applicationGrowthPercent) > 999 ? '>999%' : `${Math.abs(keyMetrics.applicationGrowthPercent)}%`}
              </div>
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium mb-1">Tỷ lệ ứng tuyển</p>
              <h3 className="text-3xl font-bold text-gray-900">{keyMetrics.applicationRate}%</h3>
            </div>
          </div>

          {/* Revenue Card */}
          <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 p-6 border border-gray-100 group">
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-orange-50 rounded-xl group-hover:bg-orange-100 transition-colors">
                <svg className="w-8 h-8 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className={`px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center ${keyMetrics.revenueGrowthPercent >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {keyMetrics.revenueGrowthPercent >= 0 ? (
                  <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                ) : (
                  <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                  </svg>
                )}
                {Math.abs(keyMetrics.revenueGrowthPercent) > 999 ? '>999%' : `${Math.abs(keyMetrics.revenueGrowthPercent)}%`}
              </div>
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium mb-1">Doanh thu</p>
              <h3 className="text-3xl font-bold text-gray-900">
                {keyMetrics.monthlyRevenue === 0 ? '0 đ' : `${keyMetrics.monthlyRevenue}M`}
              </h3>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* User Growth Chart */}
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/50 p-6 hover:shadow-2xl transition-all">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 flex items-center">
                <span className="mr-2">📈</span>
                Tăng trưởng người dùng
              </h3>
            </div>
            <div className="h-80">
              {analyticsData.userGrowth?.labels?.length > 0 ? (
                <Line data={analyticsData.userGrowth} options={chartOptions} />
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <p>Không có dữ liệu</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Job Categories Chart */}
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/50 p-6 hover:shadow-2xl transition-all">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 flex items-center">
                <span className="mr-2">💼</span>
                Việc làm theo danh mục
              </h3>
            </div>
            <div className="h-80">
              {analyticsData.jobStats?.labels?.length > 0 ? (
                <Bar data={analyticsData.jobStats} options={chartOptions} />
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <p>Không có dữ liệu</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Application Stats Chart */}
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/50 p-6 hover:shadow-2xl transition-all">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 flex items-center">
                <span className="mr-2">📋</span>
                Thống kê ứng tuyển
              </h3>
            </div>
            <div className="h-80">
              {analyticsData.applicationStats?.labels?.length > 0 ? (
                <Bar data={analyticsData.applicationStats} options={chartOptions} />
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <p>Không có dữ liệu</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* User Distribution Chart */}
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/50 p-6 hover:shadow-2xl transition-all">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900 flex items-center">
                <span className="mr-2">🥧</span>
                Phân bố người dùng
              </h3>
            </div>
            <div className="h-80">
              {analyticsData.userDistribution?.labels?.length > 0 &&
                analyticsData.userDistribution?.datasets?.[0]?.data?.some(d => d > 0) ? (
                <Doughnut data={analyticsData.userDistribution} options={doughnutOptions} />
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
                    </svg>
                    <p>Không có dữ liệu</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Revenue Chart - Full Width */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-gray-200/50 p-6 hover:shadow-2xl transition-all">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900 flex items-center">
              <span className="mr-2">💵</span>
              Doanh thu theo tháng
            </h3>
          </div>
          <div className="h-80">
            {analyticsData.revenueStats?.labels?.length > 0 ? (
              <Line data={analyticsData.revenueStats} options={chartOptions} />
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                <div className="text-center">
                  <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <p>Không có dữ liệu doanh thu</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl shadow-lg border border-indigo-200/50 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <span className="mr-2">🏆</span>
              Top 5 Kỹ năng
            </h3>
            <div className="space-y-4">
              {summaryStats.topSkills?.length > 0 ? (
                summaryStats.topSkills.map((item, index) => (
                  <div key={index} className="group">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-semibold text-gray-900">{item.skill}</span>
                      <span className="text-gray-600">{item.count} jobs</span>
                    </div>
                    <div className="bg-white rounded-full h-3 overflow-hidden shadow-inner">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500 group-hover:from-indigo-600 group-hover:to-purple-700"
                        style={{width: `${item.percent}%`}}
                      ></div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">Không có dữ liệu</p>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl shadow-lg border border-green-200/50 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <span className="mr-2">📍</span>
              Địa điểm hot nhất
            </h3>
            <div className="space-y-4">
              {summaryStats.topLocations?.length > 0 ? (
                summaryStats.topLocations.map((item, index) => {
                  const locationName = typeof item.location === 'object'
                    ? (item.location?.city || 'Không xác định')
                    : (item.location || 'Không xác định');

                  return (
                    <div key={index} className="group">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-semibold text-gray-900">{locationName}</span>
                        <span className="text-gray-600">{item.count} jobs</span>
                      </div>
                      <div className="bg-white rounded-full h-3 overflow-hidden shadow-inner">
                        <div
                          className="h-full bg-gradient-to-r from-green-500 to-emerald-600 rounded-full transition-all duration-500 group-hover:from-green-600 group-hover:to-emerald-700"
                          style={{width: `${item.percent}%`}}
                        ></div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-gray-500 text-center py-4">Không có dữ liệu</p>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl shadow-lg border border-amber-200/50 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <span className="mr-2">💸</span>
              Mức lương phổ biến
            </h3>
            <div className="space-y-4">
              {summaryStats.salaryRanges?.length > 0 ? (
                summaryStats.salaryRanges.map((item, index) => (
                  <div key={index} className="group">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-semibold text-gray-900">{item.range}</span>
                      <span className="text-gray-600">{item.count} jobs</span>
                    </div>
                    <div className="bg-white rounded-full h-3 overflow-hidden shadow-inner">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-orange-600 rounded-full transition-all duration-500 group-hover:from-amber-600 group-hover:to-orange-700"
                        style={{width: `${item.percent}%`}}
                      ></div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">Không có dữ liệu</p>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Analytics;
