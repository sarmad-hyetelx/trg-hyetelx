import React from 'react'
import { Card } from 'antd'

const GlobalCard = ({ title, className, extra, children }) => {
  return (
    <Card
      variant="borderless"
      title={title}
      extra={extra}
      className={`bg-white dark:bg-gray-900 dark:text-white rounded-xl shadow-sm items-center justify-center ${className}`}
      styles={{
        header: {
         borderBottom: 'none'
        },
      }}
    >
      {children}
    </Card>
  )
}

export default GlobalCard