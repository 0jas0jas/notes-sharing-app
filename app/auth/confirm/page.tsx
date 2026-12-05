import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Suspense } from "react";
import { confirmEmail } from "./actions";

type Params = { token_hash?: string; type?: string; next?: string };

const TEXT: Record<string, { title: string; description: string; button: string }> = {
  recovery: {
    title: "Reset your password",
    description: "Press the button to continue to choosing a new password.",
    button: "Continue",
  },
  email_change: {
    title: "Confirm your new email",
    description: "Press the button to finish changing your email.",
    button: "Confirm new email",
  },
};
const DEFAULT_TEXT = {
  title: "Confirm your account",
  description: "Press the button to confirm your email and finish signing up.",
  button: "Confirm my account",
};

async function ConfirmForm({ searchParams }: { searchParams: Promise<Params> }) {
  const { token_hash, type, next } = await searchParams;

  if (!token_hash || !type) {
    return (
      <p className="text-sm text-muted-foreground">
        This link is missing its confirmation code. Open the link from your email
        again, or sign up again to get a new one.
      </p>
    );
  }

  const text = TEXT[type] ?? DEFAULT_TEXT;

  return (
    <form action={confirmEmail} className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">{text.description}</p>
      <input type="hidden" name="token_hash" value={token_hash} />
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="next" value={next ?? ""} />
      <Button type="submit" className="w-full">
        {text.button}
      </Button>
    </form>
  );
}

async function Title({ searchParams }: { searchParams: Promise<Params> }) {
  const { type } = await searchParams;
  return <>{(type && TEXT[type]?.title) || DEFAULT_TEXT.title}</>;
}

export default function Page({ searchParams }: { searchParams: Promise<Params> }) {
  return (
    <div className="flex flex-1 w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">
              <Suspense fallback={DEFAULT_TEXT.title}>
                <Title searchParams={searchParams} />
              </Suspense>
            </CardTitle>
            <CardDescription>CourseNotes</CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense>
              <ConfirmForm searchParams={searchParams} />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
