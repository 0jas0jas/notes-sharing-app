"use client";

import Link from "next/link";
import {ArrowLeft, Download, Bookmark} from "lucide-react";
import {useParams} from "next/navigation";
import {Suspense, useEffect, useState} from "react";

type Resource = {
    id: number;
    title: string;
    description: string;
    url: string;
    fileType: string;
    course: {
        id: number;
        code: string;
    };
    uploader: {
        id: string;
        name: string;
    };
}

function ResourceDetailsContent() {

    const {id} = useParams<{ id:string }>();
    const [resource, setResource] = useState<Resource | null>(null);

    useEffect(() => {
        async function fetchResource() {
            const response = await fetch(`/api/resources/${id}`);
            const data = await response.json();

            if (response.ok) {
                setResource(data.resource);
            }
        }
        fetchResource();
    }, [id]);

    if (!resource) {
    return <p>Loading resource...</p>;
}

const buttonLabels: Record<string, string> = {
    PDF: "Open PDF",
    DOCX: "Open document",
    PPTX: "Open presentation",
    IMAGE: "Open image",
    ZIP: "Open archive",
    FOLDER: "Open folder",
    OTHER: "Open link",
};

  return (
    <main className="flex-1 p-8">
      <Link
        href="/dashboard"
        className="flex items-center gap-2 text-primary"
      >
        <ArrowLeft size={20} />
        Back to dashboard
      </Link>

      <div className="flex items-start gap-4 mt-6">
        <span className="inline-block bg-primary/10 text-primary font-bold px-4 py-1 rounded-lg">
        {resource.course.code}
        </span>
        <div>
            <h1 className="text-4xl font-bold text-foreground">
                {resource.title}
            </h1>

            <p className="text-lg text-muted-foreground">
                by {resource.uploader.name}
            </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 mt-8">
        <div className="col-span-2">
            <div className="border border-border rounded-lg overflow-hidden">
                <div className="bg-primary/10 px-4 py-3">
                <h2 className="text-lg font-bold text-foreground">
                    {resource.fileType === "OTHER" ? "Resource preview" : `${resource.fileType} preview`}
                </h2>
                </div>

                <div className="h-[500px] bg-muted flex items-center justify-center">
                    <p className="text-muted-foreground">
                        Document preview
                    </p>
                </div>
            </div>

        </div>

        <div className="col-span-1 border-l border-border pl-6">
            <div className="flex flex-col gap-4">
                <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-lg py-3 font-semibold">
                <Download size={24} />
                {buttonLabels[resource.fileType] ?? "Open link"}
                </a>
                <button className="w-full border border-border flex items-center justify-center gap-2 
                bg-primary/30 text-primary rounded-lg py-3 font-semibold">
                    <Bookmark size={24} />
                    Save
                </button>
                <div className="border-t border-border mt-2 pt-2">
                    <h2 className="text-xl font-bold text-foreground">
                        About this note
                    </h2>
                    <p className="text-muted-foreground mt-2">
                        {resource.description}
                    </p>
                </div>
                <div className="border-t border-border mt-2 pt-2">
                    <h2 className="text-xl font-bold text-foreground">
                        Author
                    </h2>
                    <p className="text-muted-foreground mt-2 font-medium">
                        {resource.uploader.name}
                    </p>
                    <p className="text-muted-foreground">
                        {resource.course.code}
                    </p>
                </div>

            </div>

        </div>
        
    </div>

    </main>
  );
}

export default function ResourceDetailsPage() {
    return (
        <Suspense fallback={<p>Loading resource...</p>}>
            <ResourceDetailsContent />
        </Suspense>
    );
}