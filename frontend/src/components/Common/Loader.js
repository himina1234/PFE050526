import React from 'react';

const Loader = () => (
  <div className="flex justify-center items-center h-screen bg-gray-50">
    <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#0055a2]"></div>
  </div>
);

export default Loader;