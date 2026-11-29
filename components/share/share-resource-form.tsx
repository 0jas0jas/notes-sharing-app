// Author Alan Yu

"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useRouter, useSearchParams } from "next/navigation";

type Course = {
    id: number;
    code: string;
};

// Keep these values in sync with the resource creation API.
const fileTypes = ["PDF", "DOCX", "PPTX", "ZIP", "IMAGE", "FOLDER", "OTHER"];
const selectClassName = `
                        h-10 w-full rounded-md border border-input bg-background
                        px-3 text-sm focus-visible:outline-none
                        focus-visible:ring-2 focus-visible:ring-ring
                        `;

type FieldErrors = {
    courseId?: string;
    title?: string;
    fileType?: string;
    url?: string;
};

type PublishState =
    | { status: "idle" | "pending" }
    | { status: "error"; message: string };

type CreateResourceResponse = {
    resource?: { id: number };
    error?: string;
};

// Use the same URL rules for the preview and form submission.
function parseSharingLink(value: string): URL | null {
    const url = value.trim();

    if (!/^https?:\/\//i.test(url)) return null;

    try {
        return new URL(url);
    } catch {
        return null;
    }
}

export function ShareResourceForm() {
    const router = useRouter();
    const [errors, setErrors] = useState<FieldErrors>({});
    const [sharingLink, setSharingLink] = useState("");
    const previewUrl = parseSharingLink(sharingLink);
    const urlError = errors.url;
    const [courses, setCourses] = useState<Course[] | null>(null);
    const [courseLoadError, setCourseLoadError] = useState("");
    const [publish, setPublish] = useState<PublishState>({ status: "idle" });
    const isPublishing = publish.status === "pending";

    useEffect(() => {
    const controller = new AbortController();

    async function loadCourses() {
        try {
        const response = await fetch("/api/courses", {
            signal: controller.signal,
        });

        if (!response.ok) throw new Error("Courses request failed.");

        const data: { courses: Course[] } = await response.json();

        if (!Array.isArray(data.courses)) {
            throw new Error("Unexpected courses response.");
        }

        if (!controller.signal.aborted) {
            setCourses(data.courses);
        }
        } catch {
        if (!controller.signal.aborted) {
            setCourseLoadError("Could not load courses. Refresh the page to try again.");
        }
        }
    }

    void loadCourses();

    // Cancel the request if the form unmounts.
    return () => controller.abort();
    }, []);

    const requestedCourseId = useSearchParams().get("courseId") ?? "";

    // Only preselect a course once it appears in the loaded options.
    const defaultCourseId = courses?.some(
        (course) => String(course.id) === requestedCourseId,
    )
        ? requestedCourseId
        : "";

    let coursePlaceholder = "Select a course";

    if (courseLoadError) {
    coursePlaceholder = "Courses unavailable";
    } else if (courses === null) {
    coursePlaceholder = "Loading courses...";
    } else if (courses.length === 0) {
    coursePlaceholder = "No courses available";
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isPublishing) return;

        setPublish({ status: "idle" });

        const form = event.currentTarget;
        const data = new FormData(form);
        const courseId = Number(data.get("courseId"));
        const title = String(data.get("title") ?? "").trim();
        const fileType = String(data.get("fileType") ?? "");
        const url = String(data.get("url") ?? "").trim();
        const description = String(data.get("description") ?? "");

        const nextErrors: FieldErrors = {};

        if (!Number.isSafeInteger(courseId) || courseId < 1) {
            nextErrors.courseId = "Select a course.";
        }

        if (!title) {
            nextErrors.title = "Enter a title.";
        } else if (Array.from(title).length > 120) {
            nextErrors.title = "Use 120 characters or fewer.";
        }

        if (!fileTypes.includes(fileType)) {
            nextErrors.fileType = "Select a file type.";
        }

        if (!url) {
            nextErrors.url = "Enter a sharing link.";
        } else if (!parseSharingLink(url)) {
            nextErrors.url = "Enter a valid HTTP or HTTPS URL.";
        }

        setErrors(nextErrors);

        const firstInvalidField = Object.keys(nextErrors)[0];

        if (firstInvalidField) {
            // Let React render the error before focusing its field.
            requestAnimationFrame(() => {
            form.querySelector<HTMLElement>(`#${firstInvalidField}`)?.focus();
            });
            return;
        }

        // Send the form only after all fields pass validation.
        setPublish({ status: "pending" });

        try {
        const response = await fetch("/api/resources", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ courseId, title, fileType, url, description }),
        });

        const result: CreateResourceResponse | null =
            await response.json().catch(() => null);
        const resourceId = result?.resource?.id;

        if (!response.ok || typeof resourceId !== "number") {
            setPublish({
            status: "error",
            message: result?.error ?? "Could not confirm that the resource was shared.",
            });
            return;
        }

        // Open the resource details page after the server confirms creation.
        router.replace(`/resources/${resourceId}`);
        } catch {
        setPublish({
            status: "error",
            message: "Could not confirm that the resource was shared. Check your connection and try again.",
        });
        }
    }

    return (
        <form onSubmit = {handleSubmit} noValidate className = "min-w-0 space-y-5">

            {/* Course*/}
            <div className = "space-y-2">
                <Label htmlFor = "courseId">
                    Course
                </Label>

                <select
                    id = "courseId"
                    name = "courseId"
                    key = {defaultCourseId}
                    defaultValue = {defaultCourseId}
                    required
                    className = {selectClassName}
                    aria-invalid = {Boolean(errors.courseId)}
                    aria-describedby = {errors.courseId ? "course-error" : undefined}
                    disabled = {!courses?.length}
                >
                    <option value = "" disabled>
                        {coursePlaceholder}
                    </option>

                    {courses?.map((course) => (
                        <option key = {course.id} value = {course.id}>
                            {course.code}
                        </option>
                    ))}
                </select>
                {courseLoadError && (
                    <p role = "alert" className = "text-sm text-destructive">
                        {courseLoadError}
                    </p>
                )}
                {errors.courseId && (
                    <p id = "course-error" className = "text-sm text-destructive">
                        {errors.courseId}
                    </p>
                )}
            </div>

            {/* Title */}
            <div className = "space-y-2">
                <Label htmlFor = "title">
                    Title
                </Label>
                <Input
                    id = "title" name = "title" type = "text"
                    required className = "h-10"
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={errors.title ? "title-error" : undefined}
                />
                {errors.title && (
                <p id="title-error" className="text-sm text-destructive">
                    {errors.title}
                </p>
                )}
            </div>

            {/* File type*/}
            <div className = "space-y-2">
                <Label htmlFor = "fileType">
                    File type
                </Label>

                <select
                    id = "fileType"
                    name = "fileType"
                    defaultValue = ""
                    required
                    className = {selectClassName}
                    aria-invalid = {Boolean(errors.fileType)}
                    aria-describedby = {errors.fileType ? "file-type-error" : undefined}
                >
                    <option value = "" disabled>
                        Select a file type
                    </option>

                    {fileTypes.map((fileType) => (
                        <option key = {fileType} value = {fileType}>
                            {fileType}
                        </option>
                    ))}
                </select>
                {errors.fileType && (
                <p id="file-type-error" className="text-sm text-destructive">
                    {errors.fileType}
                </p>
                )}
            </div>

            {/* Sharing link */}
            <div className = "space-y-2">
                <Label htmlFor = "url">
                    Sharing link
                </Label>

                <Input
                    id = "url"
                    name = "url"
                    type = "url"
                    placeholder = "https://"
                    aria-describedby = "sharing-link-hint"
                    aria-invalid = {Boolean(urlError)}
                    required
                    className = "h-10"

                    value = {sharingLink}
                    onChange = {(event) => {
                        setSharingLink(event.currentTarget.value);

                        if (urlError) {
                            setErrors((current) => ({ ...current, url: undefined }));
                        }
                    }}
                />
                <p
                id = "sharing-link-hint"
                aria-live = "polite"
                className = {urlError ? "text-sm text-destructive" : "text-sm text-muted-foreground"}
                >
                    {urlError || "Paste a sharing link from Google Drive or another cloud service."}
                </p>

                {previewUrl && (
                    <Card className = "space-y-1 p-4">
                        <h2 className = "text-sm font-semibold">
                            Link preview
                        </h2>
                        <p className = "break-all text-sm">
                            {previewUrl.hostname}
                        </p>
                        <p className = "break-all text-sm text-muted-foreground">
                            {previewUrl.href}
                        </p>
                    </Card>
                )}
            </div>

            {/* Description */}
            <div className = "space-y-2">
                <Label htmlFor = "description">
                    Description (optional)
                </Label>
                <textarea
                    id = "description"
                    name = "description"
                    rows = {4}
                    className = {`
                        block w-full resize-none rounded-md border border-input
                        bg-background px-3 py-2 text-sm focus-visible:outline-none
                        focus-visible:ring-2 focus-visible:ring-ring
                        `}
                />
            </div>

            {/* Share & Cancel Button */}
            {publish.status === "error" && (
            <p role="alert" className="text-sm text-destructive">
                {publish.message}
            </p>
            )}

            <div className = "flex flex-wrap gap-3">
                <Button type = "submit" size = "lg" disabled = {!courses?.length || isPublishing}>
                    {isPublishing ? "Sharing..." : "Share resource"}
                </Button>

                <Button asChild variant = "outline" size = "lg">
                    <Link href = "/dashboard">
                        Cancel
                    </Link>
                </Button>
            </div>
        </form>
    );
}