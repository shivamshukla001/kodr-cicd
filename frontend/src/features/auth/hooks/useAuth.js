import { login, register, getUser } from "../services/auth.service";
import { useDispatch, useSelector } from "react-redux";
import { setAuthState, setAuthError, setAuthLoading } from "../auth.slice";


const useAuth = () => {
    const dispatch = useDispatch();
    const accessToken = useSelector((state) => state.auth.accessToken);

    const registerUser = async ({ name, email, password }) => {

        const payload = { name, email, password };

        const data = await register(payload);

        dispatch(setAuthState({
            isAuthenticated: true,
            user: data.user,
            accessToken: data.accessToken,
        }));

    }

    const loginUser = async (email, password) => {

        const data = await login(email, password);

        dispatch(setAuthState({
            isAuthenticated: true,
            user: data.user,
            accessToken: data.accessToken,
        }));

    }

    const handleGetUser = async () => {
        const data = await getUser(accessToken);
        return data;
    }

    return {
        registerUser,
        loginUser,
        handleGetUser,
    }
}

export default useAuth;