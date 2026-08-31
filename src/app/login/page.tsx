import { redirect } from "next/navigation"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getDisplayUser } from "@/lib/auth/session"

type LoginPageProps = {
  searchParams: Promise<{
    error?: string
    from?: string
  }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const user = await getDisplayUser()
  if (user) {
    redirect("/")
  }

  const params = await searchParams
  const loginHref = params.from
    ? `/api/auth/login?from=${encodeURIComponent(params.from)}`
    : "/api/auth/login"

  return (
    <div className="flex flex-1 items-center justify-center">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Officer sign in</CardTitle>
          <CardDescription>
            Use your invited Cognito account. Sign-up is disabled.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {params.error ? (
            <p className="text-sm text-destructive">
              Sign in failed. Ask an officer admin to confirm your account, then
              try again.
            </p>
          ) : null}
          <Button render={<a href={loginHref} />} nativeButton={false}>
            Sign in
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
