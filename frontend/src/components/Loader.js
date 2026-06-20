import React from 'react';

const Loader = ({ text = 'Loading…' }) => (
  <div className="loader-wrap">{text}</div>
);

export default Loader;
