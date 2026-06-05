import Register from "../features/auth/pages/Register";
import Login from "../features/auth/pages/Login";
import { createBrowserRouter } from "react-router";
import Home from "../features/auth/pages/Home";

const router = createBrowserRouter([
    {
        path: "/",
        element: <Home />
    } ,
    {
        path: "/login",
        element: <Login />
    },
    {
        path: "/register",
        element: <Register />
    }
])


export default router;