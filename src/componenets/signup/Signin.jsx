
import React from 'react'
import './Signup.css'
import Heading from './Heading'
import axios from 'axios'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { authActions } from '../store'
function Signin() {
    const dispatch = useDispatch();
    const history = useNavigate();
    const [Inputs, setInputs] = useState({ "email": "", "password": "" });
    const change = (e) => {
        const { name, value } = e.target;
        setInputs({ ...Inputs, [name]: value });
    }
    const submit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post("http://localhost:1000/api/v1/signin", Inputs);

            // ✅ Debug: Check what's in the response
            console.log("Signin response:", res.data);

            if (res.data && res.data.others && res.data.others._id) {
                // ✅ Original format: res.data.others._id
                sessionStorage.setItem("Id", res.data.others._id);
                dispatch(authActions.login());
                history('/todo');
            } else {
                console.error("Unexpected response format:", res.data);
                alert("Login failed: Invalid response format");
            }
        } catch (error) {
            console.error("Login error:", error);
            if (error.response && error.response.data && error.response.data.message) {
                alert(error.response.data.message);
            } else {
                alert("Login failed. Please check console for details.");
            }
        }
    }
    return (
        <div className='signup'>
            <div className="container">
                <div className="row">
                    <div className="col-lg-4 column  d-flex justify-content-center align-items-center">
                        <Heading first="Sign" second="In" />
                    </div>
                    <div className="col-lg-8 column d-flex justify-content-center align-items-center">

                        <div className='d-flex flex-column w-100 p-5'>
                            <input className='p-2 my-3 input-signup' name='email' type="email" placeholder='Enter your Email' value={Inputs.email} onChange={change} />

                            <input className='p-2 my-3 input-signup' name='password' type="password" value={Inputs.password} placeholder='Enter your Password' onChange={change} />
                            <button className='btn-signup p-2' onClick={submit}>Sign In</button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    )
}


export default Signin
