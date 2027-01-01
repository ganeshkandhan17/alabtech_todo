import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useMainContext } from "@/hooks/main-context";
import axios from "@/lib/axiosInstance";
import { Skeleton } from "@/components/ui/skeleton";

function RouteLoading() {
	return (
		<div className='flex min-h-screen items-center justify-center bg-background px-4'>
			<div
				className='w-full max-w-sm space-y-3'
				aria-label='Loading'
				role='status'
			>
				<Skeleton className='h-8 w-32' />
				<Skeleton className='h-4 w-full' />
				<Skeleton className='h-4 w-2/3' />
				<span className='sr-only'>Loading...</span>
			</div>
		</div>
	);
}

export function ProtectedComponent() {
	const { user, isLoading, setUser, setIsLoading } = useMainContext();
	const location = useLocation();

	useEffect(() => {
		let active = true;
		setIsLoading(true);
		axios.get<{ user: { name: string; email: string } }>("/api/auth/verify")
			.then(({ data }) => {
				if (!active) return;
				setUser({ name: data.user.name, emailId: data.user.email });
			})
			.catch(() => {
				if (!active) return;
				setUser(null);
			})
			.finally(() => {
				if (active) setIsLoading(false);
			});
		return () => {
			active = false;
		};
	}, [setUser, setIsLoading]);

	if (isLoading) return <RouteLoading />;
	if (!user) {
		return <Navigate to='/login' replace state={{ from: location }} />;
	}
	return <Outlet />;
}

function hasLoggedInCookie() {
	const key = import.meta.env.VITE_IS_LOGGED_IN_KEY;
	return document.cookie.split("; ").includes(`${key}=true`);
}

export function PublicOnlyRoute() {
	const { user, isLoading, setIsLoading } = useMainContext();

	useEffect(() => {
		setIsLoading(false);
	}, [setIsLoading]);

	if (isLoading) return <RouteLoading />;
	if (user || hasLoggedInCookie()) return <Navigate to='/tasks' replace />;
	return <Outlet />;
}
