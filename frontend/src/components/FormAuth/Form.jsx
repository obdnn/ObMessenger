import {useState} from 'react'
import api from '../../api'
import {useNavigate} from 'react-router-dom'
import {ACCESS_TOKEN, REFRESH_TOKEN} from '../../constants'
import './Form.css'
import Button from "../Button/Button.jsx"
import LoadingIndicator from "../LoadingIndicator/LoadingIndicator.jsx"
import { GoogleLogin } from '@react-oauth/google'

export default function Form({route, method}) {
    const[username, setUsername]=useState('')
    const[password, setPassword]=useState('')
    const[loading, setLoading]= useState(false)
    const navigate = useNavigate()

    const handleGoogleSuccess = async (credentialResponse) => {
        setLoading(true)
        try {
            const res = await api.post('/api/auth/google/', { token: credentialResponse.credential })
            localStorage.setItem(ACCESS_TOKEN, res.data.access)
            localStorage.setItem(REFRESH_TOKEN, res.data.refresh)
            navigate('/')
        } catch (error) {
            alert("Google login failed")
        } finally {
            setLoading(false)
        }
    }

    const handleGoogleError = () => {
        console.log("Google authorization error")
    }

    const name = method === 'login' ? 'Login' : 'Register'

    const handleSubmit = async e => {
        setLoading(true)
        e.preventDefault()

        try {
            const res = await api.post(route, {username, password})
            if (method === 'login') {
                localStorage.setItem(ACCESS_TOKEN, res.data.access)
                localStorage.setItem(REFRESH_TOKEN, res.data.refresh)
                navigate('/')
            } else {
                const loginRes = await api.post('/api/token/', {username, password})
                localStorage.setItem(ACCESS_TOKEN, loginRes.data.access)
                localStorage.setItem(REFRESH_TOKEN, loginRes.data.refresh)
                navigate('/')
            }
        }
        catch(error){
            alert(error)
        } finally {
            setLoading(false)
        }
    }

    const handleNavigation = (e) => {
        e.preventDefault()
        navigate(method === 'login' ? '/register' : '/login')
    }

    return (
        <div className="auth-page-container">
            <form onSubmit={handleSubmit} className="form-auth">
                <h1>{name}</h1>
                <input
                    className="form-auth-input"
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder={method === 'login' ? 'Username / Email / Phone' : 'Username'}
                />
                <input
                    className="form-auth-input"
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Password"
                />
                {loading && <LoadingIndicator inline/>}
                <Button type="submit" variant="action">
                    {name}
                </Button>
                <Button variant="danger" onClick={handleNavigation}>
                    {name === 'Login' ? 'Registration' : 'Logging in'}
                </Button>
                <div style={{marginTop: '20px', display: 'flex', justifyContent: 'center'}}>
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={handleGoogleError}
                        shape="pill"
                        size="large"
                        theme="filled_black"
                        width="330"
                        text="signin_with"
                    />
                </div>
            </form>
        </div>
    )
}