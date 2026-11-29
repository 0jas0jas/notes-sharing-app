import Link from "next/link";
import {FileText} from "lucide-react";
import {createClient} from "@/lib/supabase/server";
import {redirect} from "next/navigation";
import {Suspense} from "react";


export default function Home() {
  return (
    <Suspense fallback={null}>
      <LandingPage />
    </Suspense>
  );
}

async function LandingPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }
  return (
    <main className="flex-1 flex flex-col">
      <section className="grid grid-cols-1 lg:grid-cols-2 items-center gap-8 lg:gap-12">
        <div className="px-4 lg:ml-20 lg:px-0">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mt-10 ">
            Your courses. <br/>
            Your shared notes.
          </h1>

        <p className="text-base md:text-xl text-muted-foreground mt-6">
          Find PDF notes for your courses, share your own, and learn with classmates.
        </p>

        <div className="flex gap-4 mt-8">
          <Link
          href="/auth/sign-up"
          className="bg-primary text-primary-foreground rounded-md px-8 py-3 text-center"
          >
            Create account
          </Link>

          <Link
          href="/auth/login"
          className="border border-primary rounded-md px-8 py-3 text-center"
          >
            Log in
          </Link>
        </div>
        <p className="text-muted-foreground mt-4">
          An account is required to access course notes.
        </p>
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-md bg-card border border-border rounded-lg shadow-xl p-8 mt-5">

            <div className="flex items-center gap-3 mb-4">
              <FileText size={36} className="text-primary" />
              <span className="text-muted-foreground">
                Sample Note
                </span>
            </div>
            <h2 className="text-4xl font-bold">
              COMP 307
            </h2>

            <p className="text-xl text-muted-foreground mt-1">
              HTTP & HTML forms
            </p>

            <hr className="border-border my-4" />

            <h3 className="font-bold text-lg mb-2">
              1. Form basics
            </h3>

            <div className="flex flex-col gap-2">
              <div className="h-2 w-full bg-muted-foreground/25 rounded-sm" />
              <div className="h-2 w-11/12 bg-muted-foreground/25 rounded-sm" />
              <div className="h-2 w-1/2 bg-muted-foreground/25 rounded-sm" />
            </div>

            <h3 className="font-bold text-lg mb-2 mt-2">
              2. HTTP Methods
            </h3>

            <div className="flex flex-col gap-2">
              <div className="h-2 w-full bg-muted-foreground/25 rounded-sm" />
              <div className="h-2 w-11/12 bg-muted-foreground/25 rounded-sm" />
            </div>

        </div>
        </div>
        </section>

        <section
        className="grid grid-cols-1 lg:grid-cols-3 border-t border-border mt-12 py-8 gap-6 lg:gap-0">
          <div className="flex items-start gap-5 px-2 lg:px-6 border-b lg:border-b-0 lg:border-r border-border pb-6 lg:pb-0">
            <span className="flex items-center justify-center w-12 h-12 shrink-0 rounded-full bg-primary/20 text-primary text-xl font-bold">
            1
            </span>

            <div>
              <h2 className="text-xl font-bold">
                Create an account
              </h2>
              <p className="text-muted-foreground mt-2">
                Sign up for a free CourseNotes account to get started.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-5 px-2 lg:px-6 border-b lg:border-b-0 lg:border-r border-border pb-6 lg:pb-0">
            <span className="flex items-center justify-center w-12 h-12 shrink-0 rounded-full bg-primary/20 text-primary text-xl font-bold">
              2
            </span>

            <div>
              <h2 className="text-xl font-bold">
                Find or share notes
              </h2>
              <p className="text-muted-foreground mt-2">
                Search by course or keyword, and upload your own notes.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-5 px-2 lg:px-6 border-r border-border">
            <span className="flex items-center justify-center w-12 h-12 shrink-0 rounded-full bg-primary/20 text-primary text-xl font-bold">
            3
            </span>

            <div>
              <h2 className="text-xl font-bold">
                Follow and stay updated
              </h2>
              <p className="text-muted-foreground mt-2">
                Follow your courses and easily discover new notes shared by classmates.
              </p>
            </div>
          </div>



        </section>

        <footer className="flex items-center gap-6 border-t border-border py-6">
          <span className="text-xl font-bold ml-20">
            CourseNotes
          </span>
          <div className="h-6 border-l border-border" />
          <p className="text-muted-foreground">
            A shared note platform for university courses.
          </p>
        </footer>




    </main>
  );
}
