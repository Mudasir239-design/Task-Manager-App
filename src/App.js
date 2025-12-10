
import React from 'react'
import Navbar from './componenets/navbar/Navbar'
import House from './componenets/house/House'
import Footer from './componenets/footer/Footer'
import About from './componenets/about/About'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Signup from './componenets/signup/Signup'
import Signin from './componenets/signup/Signin'
import Todo from './componenets/todo/Todo'
import { useEffect } from 'react'
import { authActions } from './componenets/store'
import { useDispatch } from 'react-redux'

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const id = sessionStorage.getItem("Id");
    if (id) {
      dispatch(authActions.login());

      // 🔥 Clear temporary tasks from localStorage when user is logged in
      // This ensures temporary tasks don't persist after login
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('tempTasks_temp_')) {
          localStorage.removeItem(key);
        }
      });
    } else {
      dispatch(authActions.logout());
    }
  }, [dispatch]);

  return (
    <>
      <div>
        <Router>
          <Navbar />
          <Routes>
            <Route exact path='/' element={<House />} />
            <Route path='/about' element={<About />} />
            <Route path='/todo' element={<Todo />} />
            <Route path='/signup' element={<Signup />} />
            <Route path='/signin' element={<Signin />} />
            <Route path='*' element={<Navigate to='/' />} />
          </Routes>
        </Router>
        <Footer />
      </div>
    </>
  )
}

export default App
