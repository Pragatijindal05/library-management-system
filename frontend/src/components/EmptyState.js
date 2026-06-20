import React from 'react';

const EmptyState = ({ title, subtitle }) => (
  <div className="empty-state">
    <span className="mark">&#128218;</span>
    <h3>{title}</h3>
    <p>{subtitle}</p>
  </div>
);

export default EmptyState;
