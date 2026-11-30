// Authors: Grace Liu & Eric Li
"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import placeholders from "./placeholders.json";
import { useEffect, useState } from "react";

type Placeholder = {
  "course-code": string;
  "resource-title": string;
  description: {
    section: string;
    text: string;
  }[];
};

export default function Home() {
  const [placeholder, setPlaceholder] = useState<Placeholder | null>(null);

  useEffect(() => {
    const samples = placeholders["sample-texts"];

    const randomPlaceholder =
      samples[Math.floor(Math.random() * samples.length)];

    setPlaceholder(randomPlaceholder);
  }, []);

  return (
    <main className="flex-1 flex flex-col">
      <section
        className="flex-1 w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-6 lg:px-12 py-4 lg:py-6
      grid grid-cols-1 lg:grid-cols-2 items-center gap-8 lg:gap-12"
      >
        <div className="min-w-0">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl 2xl:text-7xl font-bold leading-tight">
            Your courses. <br />
            Your shared notes.
          </h1>

          <p className="text-base md:text-xl 2xl:text-2xl text-muted-foreground mt-6">
            Find PDF notes for your courses, share your own, and learn with
            classmates.
          </p>

          <div className="flex gap-4 mt-8">
            <Link
              href="/auth/sign-up"
              className="bg-primary text-primary-foreground rounded-md px-4 sm:px-8 py-3 text-center whitespace-nowrap"
            >
              Create account
            </Link>

            <Link
              href="/auth/login"
              className="border border-primary rounded-md px-4 sm:px-8 py-3 text-center whitespace-nowrap"
            >
              Log in
            </Link>
          </div>
          <p className="text-muted-foreground mt-4">
            An account is required to access course notes.
          </p>
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-md 2xl:max-w-2xl bg-card border border-border rounded-lg shadow-xl p-8 2xl:p-16">
            {placeholder ? (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <FileText className="w-9 h-9 2xl:w-12 2xl:h-12 text-primary" />
                  <span className="2xl:text-lg text-muted-foreground">
                    Sample Note
                  </span>
                </div>
                <h2 className="text-4xl 2xl:text-3xl font-bold">
                  {placeholder["course-code"]}
                </h2>

                <p className="text-xl 2xl:text-3xl text-muted-foreground mt-1">
                  {placeholder["resource-title"]}
                </p>

                <hr className="border-border my-4" />

                {placeholder.description.map((item, index) => (
                  <div key={item.section}>
                    <h3 className="font-bold text-lg 2xl:text-2xl mb-2 mt-4">
                      {item.section}
                    </h3>

                    <p className="whitespace-pre-line text-sm 2xl:text-lg text-muted-foreground leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                ))}
              </>
            ) : (
              <div className="text-muted-foreground">
                Loading sample note...
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 border-t border-border mt-6 py-8 gap-6 lg:gap-0">
        <div className="flex items-start gap-5 px-2 lg:px-6 border-b lg:border-b-0 lg:border-r border-border pb-6 lg:pb-0">
          <span className="flex items-center justify-center w-12 h-12 shrink-0 rounded-full bg-primary/20 text-primary text-xl font-bold">
            1
          </span>

          <div>
            <h2 className="text-xl font-bold">Create an account</h2>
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
            <h2 className="text-xl font-bold">Find or share notes</h2>
            <p className="text-muted-foreground mt-2">
              Search by course or keyword, and upload your own notes.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-5 px-2 lg:px-6">
          <span className="flex items-center justify-center w-12 h-12 shrink-0 rounded-full bg-primary/20 text-primary text-xl font-bold">
            3
          </span>

          <div>
            <h2 className="text-xl font-bold">Follow and stay updated</h2>
            <p className="text-muted-foreground mt-2">
              Follow your courses and easily discover new notes shared by
              classmates.
            </p>
          </div>
        </div>
      </section>

      <footer className="mt-auto flex items-center gap-3 md:gap-6 border-t border-border py-6 px-4 lg:px-20">
        <span className="text-lg md:text-xl font-bold shrink-0">
          CourseNotes
        </span>
        <div className="h-6 border-l border-border shrink-0" />
        <p className="text-sm md:text-base text-muted-foreground">
          A shared note platform for university courses.
        </p>
      </footer>
    </main>
  );
}
