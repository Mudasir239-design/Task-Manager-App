
import React, { useEffect, useState } from 'react'
import './Todo.css'
import TodoCards from './TodoCards';
import { ToastContainer, toast } from 'react-toastify';
import Update from './Update';
import 'react-toastify/dist/ReactToastify.css';
import { useSelector } from 'react-redux';
import axios from 'axios';

const Todo = () => {
    const [Inputs, setInputs] = useState({ title: '', body: '' });
    const [Array, setArray] = useState([]);
    const [tempSessionId, setTempSessionId] = useState(null);

    const isLoggedIn = useSelector((state) => state.isLoggedIn);
    const userId = sessionStorage.getItem("Id");

    // 🔥 Initialize temp session ID for non-logged in users
    useEffect(() => {
        if (!userId && !tempSessionId) {
            const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            setTempSessionId(tempId);

            // Load temporary tasks from localStorage
            const savedTempTasks = localStorage.getItem(`tempTasks_${tempId}`);
            if (savedTempTasks) {
                setArray(JSON.parse(savedTempTasks));
            }
        }
    }, [userId, tempSessionId]);

    // 🔥 Fetch tasks for logged in users
    useEffect(() => {
        const fetchTasks = async () => {
            if (userId) {
                try {
                    console.log("Fetching tasks for user ID:", userId);
                    const response = await axios.get(`http://localhost:1000/api/v2/getTasks/${userId}`);
                    console.log("Tasks fetched from API:", response.data.lists);
                    setArray(response.data.lists || []);
                } catch (error) {
                    console.error("Error fetching tasks:", error);
                    toast.error("Failed to load tasks");
                }
            }
        };

        fetchTasks();
    }, [userId]);

    // 🔥 Save temporary tasks to localStorage whenever Array changes for non-logged in users
    useEffect(() => {
        if (tempSessionId && !userId && Array.length > 0) {
            localStorage.setItem(`tempTasks_${tempSessionId}`, JSON.stringify(Array));
        }
    }, [Array, tempSessionId, userId]);

    const [updateIndex, setUpdateIndex] = useState(null);
    const [updateData, setUpdateData] = useState({ title: '', body: '' });

    // 🔥 Save temporary tasks when user logs in
    useEffect(() => {
        const saveTempTasksOnLogin = async () => {
            if (userId && tempSessionId && Array.length > 0) {
                // Check if any tasks are temporary
                const tempTasks = Array.filter(task => task._id && task._id.startsWith('temp_'));

                if (tempTasks.length > 0) {
                    try {
                        const response = await axios.post('http://localhost:1000/api/v2/saveTempTasks', {
                            userId,
                            tempTasks
                        });

                        if (response.data.savedTasks) {
                            // Replace temporary tasks with saved ones
                            const nonTempTasks = Array.filter(task => !task._id || !task._id.startsWith('temp_'));
                            const updatedArray = [...nonTempTasks, ...response.data.savedTasks];
                            setArray(updatedArray);

                            // Clear localStorage
                            localStorage.removeItem(`tempTasks_${tempSessionId}`);
                            setTempSessionId(null);

                            toast.success("Your temporary tasks have been saved to database!");
                        }
                    } catch (error) {
                        console.error("Error saving temporary tasks:", error);
                    }
                }
            }
        };

        if (userId && Array.some(task => task._id && task._id.startsWith('temp_'))) {
            saveTempTasksOnLogin();
        }
    }, [userId, tempSessionId, Array]);

    const show = () => {
        document.getElementById('textarea').style.display = 'block';
    };

    const change = (e) => {
        const { name, value } = e.target;
        setInputs({ ...Inputs, [name]: value });
    };

    const submit = async () => {
        if (Inputs.title === '' || Inputs.body === '') {
            toast.error('Please Fill All The Fields');
            return;
        }

        console.log("Submitting task, User ID:", userId);

        if (userId) {
            // 🔥 Logged in user - save to database
            try {
                const response = await axios.post('http://localhost:1000/api/v2/addTask', {
                    title: Inputs.title,
                    body: Inputs.body,
                    id: userId
                });

                console.log("Add task response:", response.data);

                if (response.data.savedToDB) {
                    setArray([...Array, response.data.list]);
                    setInputs({ title: '', body: '' });
                    toast.success("Your Todo Task Is Added Successfully to Database!");
                }
            } catch (error) {
                console.error("Error adding task:", error);
                toast.error("Failed to add task to database");
            }
        } else {
            // 🔥 Non-logged in user - temporary task
            const tempTask = {
                title: Inputs.title,
                body: Inputs.body,
                _id: `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                createdAt: new Date(),
                isTemporary: true
            };

            setArray([...Array, tempTask]);
            setInputs({ title: '', body: '' });
            toast.success("Your Todo Task Is Added Successfully!");
            toast.warning('Your Todo Task Is Not Saved to Database! Please Sign In to save permanently.');
        }
    };

    const del = async (index) => {
        const taskToDelete = Array[index];
        console.log("Deleting task:", taskToDelete);

        if (userId && taskToDelete._id && !taskToDelete._id.startsWith('temp_')) {
            // 🔥 Delete from database for logged in users
            try {
                await axios.delete(`http://localhost:1000/api/v2/deleteTask/${taskToDelete._id}`, {
                    data: { userId }
                });
                console.log("Task deleted from DB");
            } catch (error) {
                console.error("Error deleting task from DB:", error);
            }
        }

        // Remove from local array
        const newArray = [...Array];
        newArray.splice(index, 1);
        setArray(newArray);

        toast.success("Task deleted!");
    };

    const dis = (value, index = null) => {
        document.getElementById('todo-update').style.display = value;
        if (value === 'block' && index !== null) {
            setUpdateIndex(index);
            setUpdateData({ title: Array[index].title, body: Array[index].body });
        }
    };

    const updateChange = (e) => {
        const { name, value } = e.target;
        setUpdateData({ ...updateData, [name]: value });
    };

    const updateTodo = async () => {
        if (updateData.title === '' || updateData.body === '') {
            toast.error('Please Fill All The Fields');
            return;
        }

        const taskToUpdate = Array[updateIndex];
        console.log("Updating task:", taskToUpdate);

        if (userId && taskToUpdate._id && !taskToUpdate._id.startsWith('temp_')) {
            // 🔥 Update in database for logged in users
            try {
                await axios.put(`http://localhost:1000/api/v2/updateTask/${taskToUpdate._id}`, {
                    title: updateData.title,
                    body: updateData.body,
                    userId
                });
                console.log("Task updated in DB");
            } catch (error) {
                console.error("Error updating task in DB:", error);
            }
        }

        // Update local array
        const newArray = [...Array];
        newArray[updateIndex] = { ...newArray[updateIndex], ...updateData };
        setArray(newArray);

        document.getElementById('todo-update').style.display = 'none';
        toast.success("Todo Updated Successfully!");
    };

    return (
        <>
            <div className='todo'>
                <ToastContainer />

                <div className="container todo-main d-flex justify-content-center align-items-center my-4 flex-column">
                    <div className='d-flex flex-column todo-inputs-div w-50 p-1'>
                        <input
                            type="text"
                            placeholder='TITLE'
                            className='my-2 p-2 todo-inputs'
                            onClick={show}
                            onChange={change}
                            name='title'
                            value={Inputs.title}
                        />

                        <textarea
                            id='textarea'
                            type="text"
                            placeholder='BODY'
                            className='todo-inputs p-2'
                            onChange={change}
                            name='body'
                            value={Inputs.body}
                        />
                    </div>

                    <div className='w-50 d-flex justify-content-end my-3'>
                        <button className='home-btn px-2 py-1' onClick={submit}>Add</button>
                    </div>

                    {/* 🔥 Display login status */}
                    <div className='w-50 my-2'>
                        {userId ? (
                            <div className="alert alert-success p-2">
                                ✅ Logged in - Tasks saved to database
                            </div>
                        ) : (
                            <div className="alert alert-warning p-2">
                                ⚠️ Not logged in - Tasks are temporary (will disappear on refresh)
                            </div>
                        )}
                    </div>
                </div>

                <div className="todo-body">
                    <div className="container-fluid">
                        <div className="row">
                            {Array.map((item, index) => (
                                <div className="col-lg-3 col-10 mx-5 my-2" key={item._id || index}>
                                    <TodoCards
                                        title={item.title}
                                        body={item.body}
                                        id={index}
                                        delid={del}
                                        openUpdate={(val) => dis(val, index)}
                                    />
                                    {item._id && item._id.startsWith('temp_') && (
                                        <small className="text-muted d-block mt-1">⚠️ Temporary (not saved)</small>
                                    )}
                                    {item._id && !item._id.startsWith('temp_') && (
                                        <small className="text-success d-block mt-1">✅ Saved to database</small>
                                    )}
                                </div>
                            ))}
                            {Array.length === 0 && (
                                <div className="col-12 text-center my-5">
                                    <h4>No tasks yet. Add your first task!</h4>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Update Modal */}
            <div className="todo-update" id='todo-update' style={{ display: 'none' }}>
                <div className="container update1">
                    <Update
                        openUpdate={dis}
                        updateData={updateData}
                        updateChange={updateChange}
                        updateTodo={updateTodo}
                    />
                </div>
            </div>
        </>
    )
}

export default Todo