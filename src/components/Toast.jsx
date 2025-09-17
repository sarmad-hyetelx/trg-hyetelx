import React from 'react';

import { ToastContainer, toast } from 'react-toastify';

function GlobalToaster() {
  const notify = () => toast("Wow so easy!");

  return (
    <>
      <button onClick={notify}>Notify!</button>
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  );
}

export default GlobalToaster;
