import { Outlet } from 'react-router'

/** Distraction-free: no navigation while an exam is running. */
export default function ExamLayout() {
  return (
    <div className="min-h-screen bg-surface">
      <Outlet />
    </div>
  )
}
