
import React, { useState } from 'react'
import './Signup.css'
import Heading from './Heading'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'


const Signup = () => {
    const history = useNavigate();
    const [Inputs, setInputs] = useState({ "email": "", "username": "", "password": "" });
    const change = (e) => {
        const { name, value } = e.target;
        setInputs({ ...Inputs, [name]: value });
    }
    const submit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post("http://localhost:1000/api/v1/register", Inputs);

            if (res.data.message === "User Already Exists") {
                alert(res.data.message);
            } else {
                alert(res.data.message);
                setInputs({ "email": "", "username": "", "password": "" });
                history('/signin');
            }
        } catch (error) {
            console.error("Signup error:", error);
            alert("Signup failed. Please try again.");
        }
    }


    return (
        <div className='signup'>
            <div className="container">
                <div className="row">
                    <div className="col-lg-8 column d-flex justify-content-center align-items-center">

                        <div className='d-flex flex-column w-100 p-5'>
                            <input className='p-2 my-3 input-signup' name='email' type="email" placeholder='Enter your email' onChange={change} value={Inputs.email} />
                            <input className='p-2 my-3 input-signup' name='username' type="username" placeholder='Enter your Username' onChange={change} value={Inputs.username} />
                            <input className='p-2 my-3 input-signup' name='password' type="password" placeholder='Enter your Password' onChange={change} value={Inputs.password} />
                            <button className='btn-signup p-2' onClick={submit}>Sign Up</button>
                        </div>
                    </div>
                    <div className="col-lg-4 column  d-flex justify-content-center align-items-center">
                        <Heading first="Sign" second="Up" />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Signup
