import React from 'react'
import { Outlet } from 'react-router-dom'

// Its the view of the QaManager that is responsible for qamanager List views which is child view.
const QaManager = () => {
  return (
    <>
      <Outlet />
    </>
  )
}

export default QaManager
