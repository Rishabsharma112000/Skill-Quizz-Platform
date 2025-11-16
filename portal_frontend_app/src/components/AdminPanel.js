import React, { useState, useEffect } from 'react';
import QuestionManagement from './QuestionManagement';
import UserReports from './UserReports'; // Import the UserReports component

const AdminPanel = () => {
  const [showQuestionManagement, setShowQuestionManagement] = useState(() => {
    const storedView = localStorage.getItem('adminPanelView');
    return storedView === 'userReports' ? false : true; // Default to true (Manage Questions)
  });

  useEffect(() => {
    localStorage.setItem('adminPanelView', showQuestionManagement ? 'questionManagement' : 'userReports');
  }, [showQuestionManagement]);

  return (
    <div>
      <h2>Admin Panel</h2>
      
       <div>
        <button onClick={() => setShowQuestionManagement(true)}>Manage Questions</button>
        <button onClick={() => setShowQuestionManagement(false)}>View User Reports</button>
      </div>

      {showQuestionManagement ? (
        <QuestionManagement />
      ) : (
        <UserReports />
      )}
    </div>
  );
};

export default AdminPanel;
