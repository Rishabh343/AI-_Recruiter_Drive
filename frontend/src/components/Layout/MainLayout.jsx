import React from 'react'
import SideBar from './SideBar'
import { Outlet } from 'react-router-dom'
import Header from './Header'

export default function MainLayout() {
  // const [open, setOpen] = useState(true);
  return (
    <>
      <SideBar />
      {/* <Header/> */}
      <Outlet/>
    </>
  )
}
