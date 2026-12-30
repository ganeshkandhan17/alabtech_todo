import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useMainContext } from "@/hooks/main-context";
import { http } from "@/lib/axiosInstance";
import { getAuthError } from "@/lib/auth-api";

const schema = z
	.object({
		name: z
			.string()
			.trim()
			.min(1, "Name is required.")
			.min(2, "Name is too short.")
			.max(150, "Name must be 150 characters or less."),
		email: z
			.string()
			.trim()
			.min(1, "Email is required.")
			.email("Enter a valid email address.")
			.max(255, "Email must be 255 characters or less."),
		password: z
			.string()
			.min(8, "Password must be at least 8 characters.")
			.max(65, "Password must be 65 characters or less."),
		confirmPassword: z.string().min(1, "Please confirm your password."),
	})
	.refine((v) => v.password === v.confirmPassword, {
		message: "Passwords do not match.",
		path: ["confirmPassword"],
	});

type FormValues = z.infer<typeof schema>;

export function RegisterPage() {
	const { setUser, setIsLoading } = useMainContext();
	const navigate = useNavigate();
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);
	const [serverError, setServerError] = useState<string | null>(null);
	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isSubmitting },
	} = useForm<FormValues>({
		resolver: zodResolver(schema),
		defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
	});

	function registerUser(values: FormValues) {
		let { name, email, password, confirmPassword } = values;

		// backend call to create user
		return http
			.post<{ user: { name: string; email: string }; token: string }>("/api/auth/register", {
				name,
				email,
				password,
				confirmPassword,
			})
			.then((response) => {
				let { status, data } = response;
				if (status === 201) {
					setUser({ name: data.user.name, emailId: data.user.email });
					setIsLoading(false);
					navigate("/tasks", { replace: true });
				}
			})
			.catch((err: unknown) => {
				const info = getAuthError(
					err,
					"Unable to create account. Please try again.",
				);
				for (const item of info.errors ?? []) {
					if (item.field && item.field in values) {
						setError(item.field as keyof FormValues, {
							message: item.message,
						});
					}
				}
				setServerError(
					info.message ?? "Unable to create account. Please try again.",
				);
			});
	}

	const onSubmit = (values: FormValues) => {
		setServerError(null);
		return registerUser(values);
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

			{serverError && (
				<Alert
					variant='destructive'
					className='mb-5 border-destructive/20 bg-destructive/5 text-destructive'
				>
					<AlertDescription className='text-destructive'>
						{serverError}
					</AlertDescription>
				</Alert>
			)}

			<form onSubmit={handleSubmit(onSubmit)} className='space-y-5' noValidate>
				<div className='space-y-2'>
					<Label htmlFor='name'>Full name</Label>
					<Input
						id='name'
						autoComplete='name'
						placeholder='Alex Morgan'
						aria-invalid={!!errors.name}
						aria-describedby={errors.name ? "name-error" : undefined}
						className='h-10'
						{...register("name")}
					/>
					{errors.name && (
						<p
							id='name-error'
							className='text-xs text-destructive'
							role='alert'
						>
							{errors.name.message}
						</p>
					)}
				</div>

				<div className='space-y-2'>
					<Label htmlFor='email'>Email</Label>
					<Input
						id='email'
						type='email'
						autoComplete='email'
						placeholder='you@example.com'
						aria-invalid={!!errors.email}
						aria-describedby={errors.email ? "email-error" : undefined}
						className='h-10'
						{...register("email")}
					/>
					{errors.email && (
						<p
							id='email-error'
							className='text-xs text-destructive'
							role='alert'
						>
							{errors.email.message}
						</p>
					)}
				</div>

				<div className='space-y-2'>
					<Label htmlFor='password'>Password</Label>
					<div className='relative'>
						<Input
							id='password'
							type={showPassword ? "text" : "password"}
							autoComplete='new-password'
							placeholder='Create a password'
							aria-invalid={!!errors.password}
							aria-describedby={
								errors.password ? "password-error" : "password-hint"
							}
							className='h-10 pr-10'
							{...register("password")}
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
					{errors.password ? (
						<p
							id='password-error'
							className='text-xs text-destructive'
							role='alert'
						>
							{errors.password.message}
						</p>
					) : (
						<p id='password-hint' className='text-xs text-muted-foreground'>
							Must be at least 8 characters.
						</p>
					)}
				</div>

				<div className='space-y-2'>
					<Label htmlFor='confirmPassword'>Confirm password</Label>
					<div className='relative'>
						<Input
							id='confirmPassword'
							type={showConfirm ? "text" : "password"}
							autoComplete='new-password'
							placeholder='Re-enter your password'
							aria-invalid={!!errors.confirmPassword}
							aria-describedby={
								errors.confirmPassword ? "confirm-error" : undefined
							}
							className='h-10 pr-10'
							{...register("confirmPassword")}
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
					{errors.confirmPassword && (
						<p
							id='confirm-error'
							className='text-xs text-destructive'
							role='alert'
						>
							{errors.confirmPassword.message}
						</p>
					)}
				</div>

				<Button type='submit' className='h-10 w-full' disabled={isSubmitting}>
					{isSubmitting ? (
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
