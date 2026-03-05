import Form from "../components/FormAuth/Form.jsx";

export default function Login() {
    return (
        <Form route='api/token/' method='login'/>
    )
}