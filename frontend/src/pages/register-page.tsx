import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useMainContext } from "@/hooks/main-context";
import axios from "@/lib/axiosInstance";

type FormValues = {
	name: string;
	email: string;
	password: string;
	confirmPassword: string;
};

export function RegisterPage() {
	const { setUser, setIsLoading } = useMainContext();
	const navigate = useNavigate();
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);
	const [buttonDisabled, setButtonDisabled] = useState(false);
	const [values, setValues] = useState<FormValues>({
		name: "",
		email: "",
		password: "",
		confirmPassword: "",
	});

	function registerUser(formValues: FormValues) {
		let { name, email, password, confirmPassword } = formValues;

		// backend call to create user
		return axios
			.post("/api/auth/register", { name, email, password, confirmPassword })
			.then((response) => {
				if (response.status === 201) {
					setUser({ name, emailId: email });
					setIsLoading(false);
					navigate("/tasks", { replace: true });
				}
			})
			.catch((err: any) => {
				toast.error(
					err.response?.data?.message ??
						"Unable to create account. Please try again.",
				);
			})
			.finally(() => setButtonDisabled(false));
	}

	const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (values.password !== values.confirmPassword) {
			toast.error("Passwords do not match.");
			return;
		}
		setButtonDisabled(true);
		registerUser(values);
	};

	return (
		<div>
			<div className='mb-8'>
				<p className='text-sm font-medium text-primary'>Get started</p>
				<h1 className='mt-2 font-heading text-2xl font-semibold tracking-tight text-foreground'>
					Create your account
				</h1>
				<p className='mt-2 text-sm leading-6 text-muted-foreground'>
					Set up TaskFlow and keep your work organized in one place.
				</p>
			</div>

			<form onSubmit={onSubmit} className='space-y-5'>
				<div className='space-y-2'>
					<Label htmlFor='name'>Full name</Label>
					<Input
						id='name'
						autoComplete='name'
						placeholder='Alex Morgan'
						required
						minLength={2}
						maxLength={150}
						className='h-10'
						value={values.name}
						onChange={(e) => setValues({ ...values, name: e.target.value })}
					/>
				</div>

				<div className='space-y-2'>
					<Label htmlFor='email'>Email</Label>
					<Input
						id='email'
						type='email'
						autoComplete='email'
						placeholder='you@example.com'
						required
						maxLength={255}
						className='h-10'
						value={values.email}
						onChange={(e) => setValues({ ...values, email: e.target.value })}
					/>
				</div>

				<div className='space-y-2'>
					<Label htmlFor='password'>Password</Label>
					<div className='relative'>
						<Input
							id='password'
							type={showPassword ? "text" : "password"}
							autoComplete='new-password'
							placeholder='Create a password'
							required
							minLength={8}
							maxLength={65}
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
					<p className='text-xs text-muted-foreground'>
						Must be at least 8 characters.
					</p>
				</div>

				<div className='space-y-2'>
					<Label htmlFor='confirmPassword'>Confirm password</Label>
					<div className='relative'>
						<Input
							id='confirmPassword'
							type={showConfirm ? "text" : "password"}
							autoComplete='new-password'
							placeholder='Re-enter your password'
							required
							minLength={8}
							className='h-10 pr-10'
							value={values.confirmPassword}
							onChange={(e) =>
								setValues({ ...values, confirmPassword: e.target.value })
							}
						/>
						<button
							type='button'
							onClick={() => setShowConfirm((v) => !v)}
							className='absolute right-1 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50'
							aria-label={showConfirm ? "Hide password" : "Show password"}
							aria-pressed={showConfirm}
						>
							{showConfirm ? (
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
							Creating account...
						</>
					) : (
						"Create account"
					)}
				</Button>
			</form>

			<p className='mt-6 text-center text-sm text-muted-foreground'>
				Already have an account?{" "}
				<Link
					to='/login'
					className='font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-sm'
				>
					Sign in
				</Link>
			</p>
		</div>
	);
}
