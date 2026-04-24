import React, { useState, useEffect } from 'react';
import { getLessonPlans, LessonPlan, incrementLessonPlanDownloadCount } from '../lib/store';
import { FileText, Download, Filter, AlertTriangle } from 'lucide-react';

export function LessonPlans() {
  const [plans, setPlans] = useState<LessonPlan[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [category, setCategory] = useState('');
  const [grade, setGrade] = useState('');
  const [subject, setSubject] = useState('');

  useEffect(() => {
    fetchPlans();
  }, [category, grade, subject]);

  const fetchPlans = async () => {
    setLoading(true);
    try {
      const filters: any = {};
      if (category) filters.category = category;
      if (grade) filters.grade = grade;
      if (subject) filters.subject = subject;
      
      const fetchedPlans = await getLessonPlans(filters);
      setPlans(fetchedPlans);
    } catch (error) {
      console.error('Error fetching lesson plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (plan: LessonPlan) => {
    try {
      await incrementLessonPlanDownloadCount(plan.id);
      // Update local state to reflect the increment
      setPlans(plans.map(p => 
        p.id === plan.id 
          ? { ...p, downloadCount: (p.downloadCount || 0) + 1 } 
          : p
      ));
    } catch (error) {
      console.error('Error incrementing download count:', error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-4">Lesson Plans</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Download lesson plans uploaded by teachers.
        </p>
      </div>

      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4 mb-8 flex items-start gap-3">
        <AlertTriangle className="text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5" size={20} />
        <div>
          <h3 className="font-bold text-yellow-800 dark:text-yellow-400">Disclaimer & File Protection</h3>
          <p className="text-sm text-yellow-700 dark:text-yellow-500 mt-1">
            These lesson plans are provided for educational purposes only. You cannot sell or distribute these lesson plans for profit. By downloading, you agree to these terms.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Filter size={20} className="text-gray-500" />
          <h2 className="font-bold text-gray-900 dark:text-white">Filter Lesson Plans</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setGrade(''); // Reset grade when category changes
              }}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">All Categories</option>
              <option value="Primary">Primary</option>
              <option value="Junior High">Junior High</option>
              <option value="Senior High">Senior High</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Grade / Section</label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="">All Grades</option>
              {(!category || category === 'Primary') && (
                <>
                  <option value="Kinder">Kinder</option>
                  <option value="Grade 1">Grade 1</option>
                  <option value="Grade 2">Grade 2</option>
                  <option value="Grade 3">Grade 3</option>
                  <option value="Grade 4">Grade 4</option>
                  <option value="Grade 5">Grade 5</option>
                  <option value="Grade 6">Grade 6</option>
                </>
              )}
              {(!category || category === 'Junior High') && (
                <>
                  <option value="Grade 7">Grade 7</option>
                  <option value="Grade 8">Grade 8</option>
                  <option value="Grade 9">Grade 9</option>
                  <option value="Grade 10">Grade 10</option>
                </>
              )}
              {(!category || category === 'Senior High') && (
                <>
                  <option value="Grade 11">Grade 11</option>
                  <option value="Grade 12">Grade 12</option>
                </>
              )}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Math"
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : plans.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
          <FileText size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No lesson plans found</h3>
          <p className="text-gray-500 dark:text-gray-400">Try adjusting your filters or check back later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div key={plan.id} className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
              <div className="p-6 flex-grow">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                      {plan.category}
                    </span>
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300">
                      {plan.grade}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-md">
                    {(plan.downloadCount || 0).toLocaleString()} DLs
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 line-clamp-2">
                  {plan.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Subject: <span className="font-medium text-gray-900 dark:text-gray-200">{plan.subject}</span>
                </p>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-bold">
                    {plan.teacherName.charAt(0).toUpperCase()}
                  </div>
                  <span className="truncate">{plan.teacherName}</span>
                </div>
              </div>
              <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                <a
                  href={plan.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={plan.fileName}
                  onClick={() => handleDownload(plan)}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-xl transition-colors"
                >
                  <Download size={18} />
                  Download File
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
