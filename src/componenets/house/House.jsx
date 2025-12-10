import React from 'react'
import { useNavigate } from 'react-router-dom'
import './House.css'
function House() {
    const navigate = useNavigate();
    const goTodo = () => {
        navigate("/todo")
    }
    return (
        <div className='home d-flex justify-content-center align-items-center'>
            <div className="container d-flex justify-content-center align-items-center flex-column">
                <h1 className='text-center'>
                    Organize Your <br /> Work and Life with <br /> Our Task Manager App!
                </h1>
                <p>Become focused, organized, and calm with <br />Task manager app. The World's #1 task manager app</p>
                <button className='home-btn p-2' onClick={goTodo}>Make Todo List</button>
            </div>
        </div>
    )
}

export default House