import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate()
    async function Login(){
        try{
            await signInWithEmailAndPassword(getAuth(), email, password)
            navigate('/articles')
        } catch(e){
            setError(e.message)
        }
    }

  return (
    <>
        <div>
            <h1>Login</h1>
            {error && <p style={{color: 'red'}}>{error}</p>}
            <input placeholder="Your email address" value = {email} onChange = {(e) => setEmail(e.target.value)} />
            <input placeholder="Your password" type="password" value = {password} onChange = {(e) => setPassword(e.target.value)} />

            <button onClick={Login}>Login</button>
            <Link to="/create-account">Dont have an account? Create one here!</Link>
        </div>
    </>
  );
}
