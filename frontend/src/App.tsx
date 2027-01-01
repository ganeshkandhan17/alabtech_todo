import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "@/hooks/use-theme";
import { MainContextProvider } from "@/hooks/main-context";
import {
	ProtectedComponent,
	PublicOnlyRoute,
} from "@/components/auth/route-guards";
import { Navbar } from "@/components/layout/navbar";
import { AuthLayout } from "@/components/layout/auth-layout";
import { LoginPage } from "@/pages/login-page";
import { RegisterPage } from "@/pages/register-page";
import { TasksPage } from "@/pages/tasks-page";
import { Toaster } from "@/components/ui/sonner";

export default function App() {
	return (
		<ThemeProvider>
			<MainContextProvider>
				<BrowserRouter>
					<Routes>
						<Route
							element={
								<PublicOnlyRoute>
									<AuthLayout />
								</PublicOnlyRoute>
							}
						>
							<Route path='/login' element={<LoginPage />} />
							<Route path='/register' element={<RegisterPage />} />
						</Route>

						<Route element={<Navbar />}>
							<Route
								path='/tasks'
								element={
									<ProtectedComponent>
										<TasksPage />
									</ProtectedComponent>
								}
							/>
						</Route>

						<Route path='/' element={<Navigate to='/tasks' replace />} />
						<Route path='*' element={<Navigate to='/tasks' replace />} />
					</Routes>
				</BrowserRouter>
				<Toaster position='top-right' closeButton />
			</MainContextProvider>
		</ThemeProvider>
	);
}
