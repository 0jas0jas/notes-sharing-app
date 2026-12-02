// Author: Alan Yu

import Link from "next/link";
import { ShareResourceForm } from "@/components/share/share-resource-form";
import { Suspense } from "react"

export default function SharePage() {
    return (
        <main className = "mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
            <Link
                href = "/dashboard"
                className = "text-sm font-medium text-primary hover:underline"
            >
                Back to dashboard
            </Link>

            <header className = "mt-5 space-y-2">
                <h1 className = "text-3xl font-bold tracking-tight">
                    Share a resource
                </h1>
                <p className = "text-muted-foreground">
                    Keep the file in your Drive. Share the link here.
                </p>
            </header>

            <div className = "mt-8 grid gap-8 lg:grid-cols-[2fr_1fr]">
                <Suspense fallback = {
                    <p role = "status">
                        Loading share form..
                    </p>
                }>
                    <ShareResourceForm />
                </Suspense>

                <aside
                    aria-labelledby = "share-guidance"
                    className = "min-w-0 border-t pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
                >
                    <h2 id = "share-guidance" className = "text-xl font-semibold">
                        Before you share
                    </h2>
                    <ol className = "mt-4 list-decimal space-y-2 pl-5 text-base text-muted-foreground">
                        <li>
                            Upload the file to your own Google Drive.
                        </li>
                        <li>
                            Set General access to Anyone with the link and choose Viewer.
                        </li>
                        <li>
                            Copy the sharing link and paste it into the form.
                        </li>
                    </ol>
                </aside>
            </div>
        </main>
    );
}