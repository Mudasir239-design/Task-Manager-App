


import React from 'react'
import { AiFillDelete } from "react-icons/ai";
import { RxUpdate } from "react-icons/rx";

const TodoCards = ({ title, body, id, delid, openUpdate }) => {
    return (
        <div className='p-3 todo-cards'>
            <div>
                <h5>{title.slice(0, 27)}...</h5>
                <p className='todo-cards-p'>
                    {body.slice(0, 35)}...
                </p>
            </div>

            <div className='d-flex justify-content-around '>
                {/* UPDATE BUTTON */}
                <div
                    className='d-flex justify-content-center align-items-center card-icon-head px-2 py-1'
                    onClick={() => openUpdate("block")}
                >
                    <RxUpdate className='card-icons update' /> Update
                </div>

                {/* DELETE BUTTON */}
                <div
                    className='d-flex justify-content-center align-items-center card-icon-head px-2 py-1 text-danger'
                    onClick={() => delid(id)}
                >
                    <AiFillDelete className='card-icons del' /> Delete
                </div>
            </div>
        </div>
    )
}

export default TodoCards
