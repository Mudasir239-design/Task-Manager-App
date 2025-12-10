
import React from 'react'

const Update = ({ openUpdate, updateData, updateChange, updateTodo }) => {
    return (
        <div className='p-5 d-flex justify-content-center align-items-start flex-column update1'>
            <h3>Update Your Task</h3>

            <input
                type="text"
                className='todo-inputs my-4 w-100 p-3'
                name='title'
                value={updateData.title}
                onChange={updateChange}
            />

            <textarea
                className='todo-inputs w-100 p-3'
                name='body'
                value={updateData.body}
                onChange={updateChange}
            />

            <div>
                <button className="btn btn-dark my-4" onClick={updateTodo}>Update</button>

                <button
                    className="btn btn-danger my-4 mx-3"
                    onClick={() => openUpdate("none")}
                >
                    Close
                </button>
            </div>
        </div>
    )
}

export default Update
