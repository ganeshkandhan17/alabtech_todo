import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useCookies } from "react-cookie";
import { Loader2 } from "lucide-react";
import { useMainContext } from "@/hooks/main-context";
import axios from "@/lib/axiosInstance";

const loggedInCookieKey = import.meta.env.VITE_IS_LOGGED_IN_KEY as string;
const cookieOptions = { doNotParse: true };

export function ProtectedComponent({ children }: { children: React.ReactNode }) {
	const { user, setUser } = useMainContext();
	const [cookies] = useCookies([loggedInCookieKey], cookieOptions);
	const isLoggedIn = cookies[loggedInCookieKey] === "true";
	const [authTokenVerified, setAuthTokenVerified] = useState(false);
	const location = useLocation();

	useEffect(() => {
		// No login cookie -> no verification request needed
		if (!isLoggedIn) {
			setAuthTokenVerified(true);
			return;
		}

		axios
			.get("/api/auth/verify")
			.then(({ data }) => {
				setUser({ name: data.user.name, emailId: data.user.email });
			})
			.catch(() => setUser(null))
			.finally(() => setAuthTokenVerified(true));
	}, [isLoggedIn, setUser]);

	if (!authTokenVerified) {
		return (
			<div className='flex h-screen items-center justify-center'>
				<Loader2 className='size-6 animate-spin' aria-hidden='true' />
			</div>
		);
	}

	if (!user) {
		return <Navigate to='/login' replace state={{ from: location }} />;
	}

	return <>{children}</>;
}

export function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
	const [cookies] = useCookies([loggedInCookieKey], cookieOptions);

	if (cookies[loggedInCookieKey] === "true") {
		return <Navigate to='/tasks' replace />;
	}

	return <>{children}</>;
}
