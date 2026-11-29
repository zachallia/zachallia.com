import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { Layout } from './components/Layout'
import { GalleryPage } from './pages/GalleryPage'
import { Home } from './pages/Home'
import { License } from './pages/License'
import { NotFound } from './pages/NotFound'

export const routes = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/license', element: <License /> },
      { path: '/:slug', element: <GalleryPage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]

const router = createBrowserRouter(routes)

export default function App() {
  return <RouterProvider router={router} />
}
