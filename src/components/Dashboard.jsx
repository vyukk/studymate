import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, getDocs, where } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { FileText, Calendar, Plus, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const [recentNotes, setRecentNotes] = useState([]);
  const [upcomingAssignments, setUpcomingAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!auth.currentUser) return;

      try {
        // Fetch recent notes
        const notesQuery = query(
          collection(db, `users/${auth.currentUser.uid}/notes`),
          orderBy('timestamp', 'desc'),
          limit(3)
        );
        const notesSnapshot = await getDocs(notesQuery);
        const notes = notesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setRecentNotes(notes);

        // Fetch upcoming assignments
        const now = new Date();
        const assignmentsQuery = query(
          collection(db, `users/${auth.currentUser.uid}/assignments`),
          where('deadline', '>=', now.toISOString().split('T')[0]),
          orderBy('deadline', 'asc'),
          limit(3)
        );
        const assignmentsSnapshot = await getDocs(assignmentsQuery);
        const assignments = assignmentsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setUpcomingAssignments(assignments);

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return 'No date';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getDaysUntil = (dateString) => {
    if (!dateString) return null;
    const deadline = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    deadline.setHours(0, 0, 0, 0);
    const diffTime = deadline - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Welcome back to StudyMate!
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Here's what's happening with your studies today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="bg-blue-100 dark:bg-blue-900 rounded-lg p-3">
              <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Notes</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{recentNotes.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="bg-emerald-100 dark:bg-emerald-900 rounded-lg p-3">
              <Calendar className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Upcoming Assignments</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{upcomingAssignments.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="bg-purple-100 dark:bg-purple-900 rounded-lg p-3">
              <TrendingUp className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Study Streak</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">7 days</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Notes */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                <FileText className="w-5 h-5 mr-2 text-blue-600" />
                Recent Notes
              </h2>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Last {recentNotes.length} notes
              </span>
            </div>
          </div>
          <div className="p-6">
            {recentNotes.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400 mb-4">No notes yet</p>
                <p className="text-sm text-gray-400 dark:text-gray-500">
                  Create your first note to get started!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentNotes.map((note) => (
                  <div
                    key={note.id}
                    className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 hover:shadow-md transition-all duration-200"
                  >
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                      {note.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-2 line-clamp-2">
                      {note.content}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {note.timestamp && formatDate(note.timestamp.toDate?.() || note.timestamp)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Assignments */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-emerald-600" />
                Upcoming Assignments
              </h2>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Next {upcomingAssignments.length} deadlines
              </span>
            </div>
          </div>
          <div className="p-6">
            {upcomingAssignments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400 mb-4">No upcoming assignments</p>
                <p className="text-sm text-gray-400 dark:text-gray-500">
                  Add assignments to track your deadlines!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingAssignments.map((assignment) => {
                  const daysUntil = getDaysUntil(assignment.deadline);
                  const isOverdue = daysUntil < 0;
                  const isDueSoon = daysUntil <= 3 && daysUntil >= 0;

                  return (
                    <div
                      key={assignment.id}
                      className={`p-4 rounded-lg border transition-all duration-200 hover:shadow-md ${
                        isOverdue
                          ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                          : isDueSoon
                          ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                          : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {assignment.title}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                            {assignment.subject}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Due: {formatDate(assignment.deadline)}
                          </p>
                        </div>
                        <div className={`text-xs px-2 py-1 rounded-full ${
                          isOverdue
                            ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                            : isDueSoon
                            ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300'
                            : 'bg-gray-100 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                        }`}>
                          {isOverdue
                            ? 'Overdue'
                            : daysUntil === 0
                            ? 'Due Today'
                            : `${daysUntil} days left`
                          }
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;