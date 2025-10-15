import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import './App.css'
import HomePage from './pages/homepage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import ArticlesList from './pages/ArticlesListPage.jsx'
import ArticlePage, { loader as articleLoader } from './pages/ArticlePage.jsx'
import Layout from './Layout.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import CreateAccountPage from './pages/CreateAccountPage.jsx'
import LoginPage from './pages/LoginPage.jsx'


const router = createBrowserRouter([{
  path: '/',
  element: <Layout />,
  errorElement: <NotFoundPage />,
  children: [{
      path: '/',
      element: <HomePage />,
    },
    {
      path: '/about',
      element: <AboutPage/>,
    },
    {
      path: '/articles',
      element: <ArticlesList />,
    },
    {
      path: '/articles/:name',
      element: <ArticlePage />,
      loader: articleLoader,
    },
    {
      path: '/create-account',
      element: <CreateAccountPage />,
    },
    {
      path: '/login',
      element: <LoginPage />,
    }]
}])
function App() {

  return (
    <>
      <RouterProvider router={router} />
    </>
  )
}

export default App
