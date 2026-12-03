// Author: Grace Liu
// 261239284

"use client";

import {
  Upload,
  FileText,
  Heart,
  Eye,
  Link,
  Folder,
  Image as ImageIcon,
  FileArchive,
  Presentation,
} from "lucide-react";
import { useState, useEffect } from "react";
import NextLink from "next/link";

// Shapes come from the API contract (#3)
type Course = {
  id: number;
  code: string;
  title: string;
  following: boolean;
};

type Resource = {
  id: number;
  title: string;
  fileType: string;
  course: { id: number; code: string };
  uploader: { id: string; name: string };
  createdAt: string;
  likes: number;
  dislikes: number;
  views: number;
  myVote: number;
  previewImage: string | null;
};

type Sort = "recent" | "likes" | "views";

// Picks an icon for each fileType the API can send back
function FileIcon({ fileType }: { fileType: string }) {
  switch (fileType) {
    case "PDF":
    case "DOCX":
      return <FileText size={50} className="text-red-600" />;
    case "PPTX":
      return <Presentation size={50} className="text-red-600" />;
    case "IMAGE":
      return <ImageIcon size={50} className="text-red-600" />;
    case "ZIP":
      return <FileArchive size={50} className="text-red-600" />;
    case "FOLDER":
      return <Folder size={50} className="text-red-600" />;
    default:
      return <Link size={40} className="text-red-600" />;
  }
}

export default function DashboardPage() {
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [courses, setCourses] = useState<Course[]>([]);
  const [notes, setNotes] = useState<Resource[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [sort, setSort] = useState<Sort>("recent");
  // True when the last resources fetch failed, so we don't show "No notes found" by mistake
  const [loadFailed, setLoadFailed] = useState(false);
  // Bumping this refetches resources (used by the Retry button)
  const [reloadKey, setReloadKey] = useState(0);
  // Short message for course list / follow failures, shown under the filters
  const [notice, setNotice] = useState<string | null>(null);

  // Courses come with a "following" flag, so the followed list is derived from them
  const following = courses.filter((course) => course.following).map((course) => course.id);

  useEffect(() => {
    async function fetchCourses() {
      try {
        const response = await fetch("/api/courses");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: { courses: Course[] } = await response.json();
        setCourses(data.courses);
      } catch (err) {
        console.error("Could not load courses:", err);
        setNotice("Couldn't load the course list. Refresh the page to try again.");
      }
    }
    fetchCourses();
  }, []);

  // Refetch whenever the sort changes, the API does the sorting
  useEffect(() => {
    async function fetchResources() {
      try {
        const response = await fetch(`/api/resources?sort=${sort}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: { resources: Resource[] } = await response.json();
        setNotes(data.resources);
        setLoadFailed(false);
      } catch (err) {
        console.error("Could not load resources:", err);
        setLoadFailed(true);
      } finally {
        setLoaded(true);
      }
    }
    fetchResources();
  }, [sort, reloadKey]);

  function retryLoad() {
    setLoaded(false);
    setReloadKey((key) => key + 1);
  }

  const filteredNotes = notes.filter((note) => {
    const matchCourse =
      selectedCourse === "all" ||
      (selectedCourse === "mine" && following.includes(note.course.id)) ||
      note.course.id === Number(selectedCourse);

    // The list endpoint doesn't send descriptions, so search matches titles
    const matchSearch = note.title.toLowerCase().includes(submittedSearch.toLowerCase());

    return matchCourse && matchSearch;
  });

  function clearFilters() {
    setSelectedCourse("all");
    setSearch("");
    setSubmittedSearch("");
  }

  // Saves the follow through /api/enrollments, then updates the course list
  async function toggleFollow(id: number) {
    const isFollowing = following.includes(id);
    try {
      const response = await fetch("/api/enrollments", {
        method: isFollowing ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: id }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data: { courseId: number; following: boolean } = await response.json();
      setCourses((current) =>
        current.map((course) =>
          course.id === data.courseId ? { ...course, following: data.following } : course,
        ),
      );
      setNotice(null);
    } catch (err) {
      console.error("Could not update follow:", err);
      setNotice(`Couldn't ${isFollowing ? "unfollow" : "follow"} that course. Please try again.`);
    }
  }

  // Pass a course ID only when the dashboard is filtered to one course.
  const shareHref =
    selectedCourse === "all" || selectedCourse === "mine"
      ? "/share"
      : `/share?courseId=${encodeURIComponent(selectedCourse)}`;

  return (
    <main className="flex-1 min-w-0 p-4 md:p-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold">
            Course notes
          </h1>

          <p className="text-muted-foreground mt-2">
            Find and share notes for your courses.
          </p>
        </div>

        <NextLink
          href={shareHref}
          className="bg-primary text-primary-foreground rounded-md px-6 py-3 flex items-center gap-2"
        >
          <Upload size={20} />
          Upload note
        </NextLink>
      </div>
      <div className="mt-8 flex flex-col lg:flex-row items-stretch lg:items-center gap-4">
        <div className="flex items-center gap-3 w-full lg:w-auto lg:flex-none">
          <select
            id="course"
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="rounded-md border border-border bg-card p-3 flex-1 min-w-0 lg:w-64"
          >
            <option value="all">All courses</option>
            <option value="mine">My courses</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code}
              </option>
            ))}
          </select>
          {selectedCourse !== "all" && selectedCourse !== "mine" && (
            <button
              onClick={() => toggleFollow(Number(selectedCourse))}
              className="bg-primary text-primary-foreground rounded-md px-6 py-3"
            >
              {following.includes(Number(selectedCourse)) ? "Unfollow" : "Follow"}
            </button>

          )}
        </div>

        <input
          id="search"
          placeholder="Search by title or topic"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              setSubmittedSearch(search);
            }
          }}
          className="rounded-md border border-border bg-card p-3 w-full lg:flex-1 min-w-0"
        />

        <button
          onClick={() => setSubmittedSearch(search)}
          className="bg-primary text-primary-foreground rounded-md px-6 lg:px-12 py-3 font-medium"
        >
          Search
        </button>

        {(search || submittedSearch) && (
          <button
            onClick={() => {
              setSearch("");
              setSubmittedSearch("");
            }}
            className="border border-border text-primary rounded-md px-6 py-3">
            Clear
          </button>
        )}

      </div>
      {notice && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {notice}
        </p>
      )}
      <hr className="mt-6 border-border border-t-2" />
      <div className="mt-4 flex justify-end items-center gap-3">
        <label htmlFor="sort">Sort by:</label>
        <select
          id="sort"
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className="rounded-md border border-border bg-card p-3 w-40 lg:w-1/6"
        >
          <option value="recent">Most recent</option>
          <option value="likes">Most liked</option>
          <option value="views">Most viewed</option>
        </select>
      </div>

      {!loaded ? (
        <p className="mt-20 text-center text-muted-foreground">Loading notes...</p>
      ) : loadFailed ? (
        <div role="alert" className="mt-12 md:mt-20 text-center">
          <h2 className="text-2xl md:text-3xl font-bold">Couldn&apos;t load notes</h2>
          <p className="mt-2">Check your connection and try again.</p>
          <button
            onClick={retryLoad}
            className="mt-4 bg-primary text-primary-foreground rounded-md px-8 py-3">
            Retry
          </button>
        </div>
      ) : notes.length === 0 ? (
        <div className="mt-12 md:mt-20 text-center">
          <h2 className="text-2xl md:text-3xl font-bold">No notes found</h2>
          <p className="mt-2">Be the first to share a note!</p>
          <NextLink
            href={shareHref}
            className="inline-block mt-4 bg-primary text-primary-foreground rounded-md px-8 py-3">
            Upload note
          </NextLink>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="mt-12 md:mt-20 text-center">
          <h2 className="text-2xl md:text-3xl font-bold">No notes found</h2>
          <p className="mt-2">Try a different keyword or clear your filters</p>
          <button
            onClick={clearFilters}
            className="mt-4 bg-primary text-primary-foreground rounded-md px-8 py-3">
            Clear filters
          </button>
        </div>
      ) : (
        <>
            <div className="lg:hidden mt-6 space-y-4">
              {filteredNotes.map((note) => (
                <div
                  key={note.id}
                  className="bg-card border border-border rounded-lg p-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="shrink-0">
                      <FileIcon fileType={note.fileType} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-primary font-semibold">
                        {note.course.code}
                      </p>

                      <h3 className="font-bold text-lg break-words">
                        {note.title}
                      </h3>

                      <p className="text-sm text-muted-foreground">
                        {note.fileType} · {note.uploader.name}
                      </p>
                    </div>
                  </div>

                  <hr className="border-border my-4" />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <Heart size={20} className="text-primary" />
                        {note.likes}
                      </div>

                      <div className="flex items-center gap-2">
                        <Eye size={20} className="text-primary" />
                        {note.views}
                      </div>
                    </div>

                    <NextLink
                      href={`/resources/${note.id}`}
                      className="bg-primary/20 text-primary font-bold rounded-md px-4 py-2 whitespace-nowrap"
                    >
                      View Note
                    </NextLink>
                  </div>
                </div>
              ))}
            </div>
            <div className="hidden lg:block w-full mt-6">
            <table
              className="w-full border-separate border-spacing-0">
              <thead className="bg-primary/20 text-left text-primary">
                <tr>
                  <th className="p-3 rounded-l-xl">File</th>
                  <th>Course</th>
                  <th>Note title</th>
                  <th>Author</th>
                  <th className="text-center">Likes</th>
                  <th className="text-center">Views</th>
                  <th className="rounded-r-xl"> </th>
                </tr>
              </thead>
              <tbody>
                {filteredNotes.map((note) => (
                  <tr key={note.id}>

                    <td className="p-8 border-b border-border">
                      <FileIcon fileType={note.fileType} />
                    </td>
                    <td className="font-bold border-b border-border">
                      {note.course.code}
                    </td>
                    <td className="border-b border-border">
                      <span className="font-bold ">{note.title}</span><br />
                      {note.fileType}
                    </td>
                    <td className="border-b border-border">
                      {note.uploader.name}
                    </td>
                    <td className="border-b border-border">
                      <div className="flex items-center justify-center gap-2">
                        <Heart size={28} className="text-primary" />
                        {note.likes}
                      </div>
                    </td>
                    <td className="border-b border-border">
                      <div className="flex items-center justify-center gap-2">
                        <Eye size={28} className="text-primary" />
                        {note.views}
                      </div>
                    </td>
                    <td className="border-b border-border text-center">
                      <NextLink
                        href={`/resources/${note.id}`}
                        className="inline-block bg-primary/20 text-primary font-bold rounded-md px-6 py-3"
                      >
                        View Note
                      </NextLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}


    </main>
  );
}
