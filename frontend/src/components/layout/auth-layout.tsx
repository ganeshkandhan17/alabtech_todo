import { CheckSquare2 } from "lucide-react"
import { Link, Outlet } from "react-router-dom"

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="grid min-h-screen lg:grid-cols-2">
        <div className="relative hidden flex-col justify-between border-r border-border bg-muted/40 p-10 lg:flex xl:p-14">
          <Link
            to="/login"
            className="flex w-fit items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-label="TaskFlow home"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <CheckSquare2 className="size-4.5" aria-hidden="true" />
            </span>
            <span className="font-heading text-lg font-semibold tracking-tight text-foreground">
              TaskFlow
            </span>
          </Link>

          <div className="max-w-md">
            <p className="mb-4 inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
              Calm, focused work
            </p>
            <h1 className="font-heading text-[32px] font-semibold leading-tight tracking-tight text-foreground xl:text-[40px]">
              Organize work.
              <br />
              <span className="text-muted-foreground">Finish what matters.</span>
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted-foreground">
              A clear space to plan tasks, track progress, and keep your day moving
              without the noise.
            </p>
          </div>

          <div className="flex items-center gap-6 text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              Simple by design
            </span>
            <span className="flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              Built for focus
            </span>
          </div>

          <div
            className="pointer-events-none absolute inset-0 -z-0 opacity-60"
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(ellipse 60% 50% at 20% 30%, color-mix(in oklch, var(--primary) 10%, transparent), transparent 70%)",
            }}
          />
        </div>

        <div className="flex min-h-screen flex-col px-4 py-6 sm:px-6">
          <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-8">
            <div className="mb-8 flex items-center gap-2.5 lg:hidden">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <CheckSquare2 className="size-4.5" aria-hidden="true" />
              </span>
              <span className="font-heading text-lg font-semibold tracking-tight text-foreground">
                TaskFlow
              </span>
            </div>
            <Outlet />
          </div>
          <p className="mx-auto py-4 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} TaskFlow. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}
