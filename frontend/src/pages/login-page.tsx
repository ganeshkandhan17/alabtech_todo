import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useMainContext } from "@/hooks/main-context";
import axios from "@/lib/axiosInstance";

export function LoginPage() {
	const { setUser, setIsLoading } = useMainContext();
	const navigate = useNavigate();
	const location = useLocation();
	const [showPassword, setShowPassword] = useState(false);
	const [buttonDisabled, setButtonDisabled] = useState(false);
	const [values, setValues] = useState({ email: "", password: "" });

	const from =
		(location.state as { from?: { pathname?: string } } | null)?.from
			?.pathname || "/tasks";

	function loginUser() {
		setButtonDisabled(true);
		// Backend call to login user
		axios
			.post("/api/auth/login", values)
			.then((response) => {
				// If login successful
				setUser({
					name: response.data.user.name,
					emailId: response.data.user.email,
				});
				setIsLoading(false);
				navigate(from, { replace: true });
			})
			// If login fails, show error message
			.catch((err: any) => {
				toast.error(
					err.response?.data?.message || "Unable to sign in. Please try again.",
				);
			})
			.finally(() => setButtonDisabled(false));
	}

	const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		loginUser();
	};

	return (
		<div>
			<div className='mb-8'>
				<p className='text-sm font-medium text-primary'>Welcome back</p>
				<h1 className='mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground'>
					Sign in to TaskFlow
				</h1>
				<p className='mt-2 text-sm leading-6 text-muted-foreground'>
					Enter your details to pick up where you left off.
				</p>
			</div>

			<form onSubmit={onSubmit} className='space-y-5'>
				<div className='space-y-2'>
					<Label htmlFor='email'>Email</Label>
					<Input
						id='email'
						type='email'
						autoComplete='email'
						placeholder='you@example.com'
						required
						className='h-10'
						value={values.email}
						onChange={(e) => setValues({ ...values, email: e.target.value })}
					/>
				</div>

				<div className='space-y-2'>
					<div className='flex items-center justify-between gap-3'>
						<Label htmlFor='password'>Password</Label>
						<span className='text-xs text-muted-foreground'>
							Min. 8 characters
						</span>
					</div>
					<div className='relative'>
						<Input
							id='password'
							type={showPassword ? "text" : "password"}
							autoComplete='current-password'
							placeholder='Enter your password'
							required
							minLength={8}
							className='h-10 pr-10'
							value={values.password}
							onChange={(e) =>
								setValues({ ...values, password: e.target.value })
							}
						/>
						<button
							type='button'
							onClick={() => setShowPassword((v) => !v)}
							className='absolute right-1 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50'
							aria-label={showPassword ? "Hide password" : "Show password"}
							aria-pressed={showPassword}
						>
							{showPassword ? (
								<EyeOff className='size-4' aria-hidden='true' />
							) : (
								<Eye className='size-4' aria-hidden='true' />
							)}
						</button>
					</div>
				</div>

				<Button type='submit' className='h-10 w-full' disabled={buttonDisabled}>
					{buttonDisabled ? (
						<>
							<Loader2 className='size-4 animate-spin' aria-hidden='true' />
							Signing in...
						</>
					) : (
						"Sign in"
					)}
				</Button>
			</form>

			<p className='mt-6 text-center text-sm text-muted-foreground'>
				Don&apos;t have an account?{" "}
				<Link
					to='/register'
					className='font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm'
				>
					Create one
				</Link>
			</p>
		</div>
	);
}
