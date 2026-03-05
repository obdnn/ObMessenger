import { useNavigate } from 'react-router-dom'
import './NotFound.css'
import Button from "../components/Button/Button.jsx";

export default function NotFound() {
    const navigate = useNavigate()

    return (
        <div className="not-found-container">
            <div className="not-found-content">
                <div className="error-code">
                    <span className="digit">4</span>
                    <span className="digit rotating">0</span>
                    <span className="digit">4</span>
                </div>

                <div className="astronaut">
                    <div className="helmet">
                        <div className="face">
                            <div className="eyes">
                                <span className="eye"></span>
                                <span className="eye"></span>
                            </div>
                            <div className="mouth"></div>
                        </div>
                    </div>
                </div>

                <h1 className="error-title">Oops! Lost in Space</h1>
                <p className="error-message">
                    The page you're looking for has drifted into the void...
                </p>

                <div className="stars">
                    <div className="star"></div>
                    <div className="star"></div>
                    <div className="star"></div>
                    <div className="star"></div>
                    <div className="star"></div>
                </div>

                <Button
                    onClick={() => navigate('/')}
                    variant="danger"
                >
                    <span>🚀</span> Back to Home
                </Button>
            </div>
        </div>
    )
}