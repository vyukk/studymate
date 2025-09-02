import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { Calendar, Plus, Trash2, BookOpen, Clock, AlertTriangle } from 'lucide-react';
import AddAssignment from './AddAssignment';

const AssignmentsList = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddAssignment, setShowAddAssignment] = useState(false);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    if (!auth.currentUser) return;

    try {
      const assignmentsQuery = query(
        collection(db, `users/${auth.currentUser.uid}/assignments`),
        orderBy('deadline', 'asc')
      );
      const assignmentsSnapshot = await getDocs(assignmentsQuery);
      const assignmentsData = assignmentsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setAssignments(assignmentsData);
    } catch (error) {
      console.error('Error fetching assignments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAssignment = async (assignmentId) => {
    if (!window.confirm('Are you sure you want to delete this assignment?')) return;

    try {
      await deleteDoc(doc(db, `users/${auth.currentUser.uid}/assignments`, assignmentId));
      setAssignments(assignments.filter(assignment => assignment.id !== assignmentId));
    } catch (error) {
      console.error('Error deleting assignment:', error);
    }
  };

  const handleAssignmentAdded = () => {
    setShowAddAssignment(false);
    fetchAssignments();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No date';
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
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

  const getUrgencyColor = (daysUntil) => {
    if (daysUntil < 0) return 'red'; // Overdue
    if (daysUntil <= 3) return 'yellow'; // Due soon
    if (daysUntil <= 7) return 'orange'; // Due this week
    return 'green'; // Future
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Assignments</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Track deadlines and stay on top of your coursework
          </p>
        </div>
        <button
          onClick={() => setShowAddAssignment(true)}
          className="mt-4 sm:mt-0 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-all duration-200 transform hover:scale-105"
        >
          <Plus className="w-5 h-5" />
          <span>Add Assignment</span>
        </button>
      </div>

      {/* Assignments List */}
      {assignments.length === 0 ? (
        <div className="text-center py-12">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No assignments yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Add your first assignment to start tracking deadlines!
          </p>
          <button
            onClick={() => setShowAddAssignment(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 mx-auto transition-all duration-200"
          >
            <Plus className="w-5 h-5" />
            <span>Add Your First Assignment</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((assignment) => {
            const daysUntil = getDaysUntil(assignment.deadline);
            const urgencyColor = getUrgencyColor(daysUntil);
            const isOverdue = daysUntil < 0;
            const isDueSoon = daysUntil <= 3 && daysUntil >= 0;

            return (
              <div
                key={assignment.id}
                className={`bg-white dark:bg-gray-800 rounded-xl shadow-lg border transition-all duration-200 hover:shadow-xl transform hover:-translate-y-1 ${
                  isOverdue
                    ? 'border-red-300 dark:border-red-700'
                    : isDueSoon
                    ? 'border-yellow-300 dark:border-yellow-700'
                    : 'border-gray-200 dark:border-gray-700'
                }`}
              >
                <div className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <BookOpen className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                          {assignment.subject}
                        </span>
                      </div>
                      
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        {assignment.title}
                      </h3>
                      
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600 dark:text-gray-300">
                            Due: {formatDate(assignment.deadline)}
                          </span>
                        </div>
                        
                        <div className={`flex items-center space-x-1 px-2 py-1 rounded-full ${
                          isOverdue
                            ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                            : isDueSoon
                            ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300'
                            : 'bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300'
                        }`}>
                          {isOverdue && <AlertTriangle className="w-3 h-3" />}
                          {isDueSoon && <Clock className="w-3 h-3" />}
                          <span className="text-xs font-medium">
                            {isOverdue
                              ? `Overdue by ${Math.abs(daysUntil)} day${Math.abs(daysUntil) !== 1 ? 's' : ''}`
                              : daysUntil === 0
                              ? 'Due Today'
                              : `${daysUntil} day${daysUntil !== 1 ? 's' : ''} left`
                            }
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteAssignment(assignment.id)}
                      className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/50 rounded-lg transition-all duration-200"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Assignment Modal */}
      {showAddAssignment && (
        <AddAssignment
          onClose={() => setShowAddAssignment(false)}
          onAssignmentAdded={handleAssignmentAdded}
        />
      )}
    </div>
  );
};

export default AssignmentsList;