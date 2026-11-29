"use client";

import Link from "next/link";
import {ArrowLeft, Download, Bookmark, ThumbsUp, ThumbsDown, Eye, Trash2, ReceiptRussianRuble} from "lucide-react";
import {useParams, useRouter} from "next/navigation";
import {Suspense, useEffect, useState} from "react";
import {DriveEmbed} from "@/components/drive-embed";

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
    previewTitle: string | null;
    previewImage: string | null;
    likes: number;
    dislikes: number;
    views: number;
    myVote: number
    isMine: boolean;

}

function ResourceDetailsContent() {

    const {id} = useParams<{ id:string }>();
    const [resource, setResource] = useState<Resource | null>(null);
    const router = useRouter();
    const [error, setError] = useState<number | null>(null);

    useEffect(() => {
        async function fetchResource() {
            setError(null);
            setResource(null);

            try {
                const response = await fetch(`/api/resources/${id}`);
                
                if(!response.ok) {
                    setError(response.status);
                    return;
                }

                const data = await response.json();
                setResource(data.resource);

                const viewResponse = await fetch(`/api/resources/${id}/view`, {
                    method:"POST"
                });

                if (viewResponse.ok) {
                    const viewData = await viewResponse.json();

                    setResource(prev => prev ? {
                        ...prev,
                        views: viewData.views
                    } : prev);
                }
            } catch {
                    setError(500);
                }
        }
        fetchResource();
    }, [id]);

    
    async function handleVote(value: number) {
        if (!resource) return ;

        const newVote = resource.myVote === value ? 0 : value;

        const response = await fetch(`/api/resources/${id}/vote`, {
            method:"POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ value:newVote })
     });

        if (response.ok) {
            const data = await response.json();

            setResource({
                ...resource,
                likes: data.likes,
                dislikes: data.dislikes,
                myVote: data.myVote
            });
        }    
    }

    async function handleDelete(){
        if (!resource || !resource.isMine) return;

        const confirmed = window.confirm ("Are you sure you want to delete this resource?");
        if (!confirmed) return;

        const response = await fetch(`/api/resources/${id}`, {
            method:"DELETE"
        });
        if (response.ok) {
            router.push("/dashboard");
        }else {
            alert("Failed to delete resource.");
        }
    }
    
    if (error !== null) {
        const errorMessages: Record<number, string> = {
            400: "Invalid resource request.",
            404: "This page could not be found.",
            500: "Something went wrong. Please try again later."
    };
    return (
        <main className="flex-1 flex flex-col items-center justify-center gap-6 p-6">
            <div className="flex items-center gap-4">
                <h1 className="text-2xl font-bold">
                    {error}
                </h1>
                <div className="h-10 border-l border-border" />
                <p className="text-muted-foreground">
                    {errorMessages[error] ?? "Unable to load resource."}
                </p>
            </div>

            <Link
            href="/dashboard"
            className="flex items-center gap-2 text-primary hover:underline"
            >
                <ArrowLeft size={18} />
                Back to dashboard
            </Link>
        </main>
    );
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

if (!resource) {
    return <p>Loading resource...</p>;
}

  return (
    <main className="flex-1 p-8 min-w-0 p-4 sm:p-6 lg:p-8">
      <Link
        href="/dashboard"
        className="flex items-center gap-2 text-primary"
      >
        <ArrowLeft size={20} />
        Back to dashboard
      </Link>

      <div className="flex flex-col sm:flex-row items-start gap-4 mt-6">
        <span className="inline-block bg-primary/10 text-primary font-bold px-4 py-1 rounded-lg">
        {resource.course.code}
        </span>
        <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground break-words">
                {resource.title}
            </h1>

            <p className="text-lg text-muted-foreground">
                by {resource.uploader.name}
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-muted-foreground">
                <div className="flex items-center gap-1">
                    <Eye size={18} />
                    {resource.views}
                </div>
                <button
                onClick={() => handleVote(1)}
                aria-label="Like resource"
                aria-pressed={resource.myVote === 1}
                className={`flex items-center gap-2 px-3 py-2
                    border rounded-lg cursor-pointer transition-colors
                    hover:bg-primary/10 hover:border-primary hover:text-primary ${
                        resource.myVote === 1
                        ? "bg-primary/10 border-primary text-primary font-semibold"
                        : "border-border text-muted-foreground"
                        }`}>
                            <ThumbsUp size={18}
                            fill={resource.myVote === 1 ? "currentColor" : "none"}
                            />
                            {resource.likes}
                            </button>

                <button 
                onClick={() => handleVote(-1)}
                className={`flex items-center gap-2 px-3 py-2
                    border rounded-lg cursor-pointer transition-colors
                    hover:bg-primary/10 hover:border-primary hover:text-primary ${
                        resource.myVote === -1
                        ? "bg-primary/10 border-primary text-primary font-semibold"
                        : "border-border text-muted-foreground"
                        }`} >
                            <ThumbsDown
                            size={18}
                            fill={resource.myVote === -1 ? "currentColor" : "none"}
                            />
                            {resource.dislikes}
                        </button>

            </div>

        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        <div className="min-w-0 lg:col-span-2">
            <div className="border border-border rounded-lg overflow-hidden">
                <div className="bg-primary/10 px-4 py-3">
                <h2 className="text-lg font-bold text-foreground">
                    {resource.fileType === "OTHER" ? "Resource preview" : `${resource.fileType} preview`}
                </h2>
                </div>

                <div className="p-4">
                    <DriveEmbed
                    url={resource.url}
                    previewTitle={resource.previewTitle}
                    previewImage={resource.previewImage}
                    />
                </div>
            </div>

        </div>

        <div className="min-w-0 lg:col-span-1 border-t lg:border-t-0 lg:border-l border-border pt-6 lg:pt-0 lg:pl-6">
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

                    {resource.isMine && (
                        <button 
                        onClick={handleDelete}
                        className="flex items-center justify-center gap-2 border 
                        border-destructive text-destructive rounded-lg py-3 px-3 mt-3 font-semibold">
                            <Trash2 size={18} />
                            Delete resource
                        </button>
                    )}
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