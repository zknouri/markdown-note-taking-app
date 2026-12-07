import { useCallback, useEffect, useState } from "react";
import { useFileDialog } from "@reactuses/core";

import type { Note } from "./utils/types";

import Sidebar from "./components/Sidebar";
import NoteEditor from "./components/NoteEditor";
import NotePreview from "./components/NotePreview";
import debounce from "./lib/debounce";
import { defaultNote } from "./lib/default-content";

// Unsaved state while edting(Auto saving)
// Responsive design
// UI documentation

function App() {
  const [notes, setNotes] = useState<Note[]>([]); // Notes Data
  const [selectedNote, setSelectedNote] = useState<Note>(); // User selected Note to edit or preview
  const [markdown, setMarkdown] = useState<string>(defaultNote.content); // Markdown change
  const [docTitle, setDocTitle] = useState<string>(defaultNote.title); // Marikdown title change
  const [isEditing, setIsEditing] = useState<boolean>(false); // Title text input
  const [files, open, reset] = useFileDialog(); // To open file explorer
  let fileReader: FileReader; // Read the content of files

  // Import File
  useEffect(() => {
    if (files) {
      chosenFileHandler(files[0]);
    }
  }, [files]);

  // Load saved notes from localStorage
  useEffect(() => {
    const notesData: string | null = localStorage.getItem("notes");
    if (notesData) {
      setNotes(JSON.parse(notesData));
    }
  }, []);

  // Auto saving selected Note content
  useEffect(
    debounce(() => {
      if (selectedNote) {
        noteSavingHandler(selectedNote.id);
      }
    }, 2000),
    [markdown],
  );

  {
    /* ------ Sidebar-start ------ */
  }

  // Create New Note - Button
  // Prop: onNewNoteClick()
  // - Clears markdown
  // - Clears title and title editing
  // - Clears if there is a selected Note
  function createNewNoteHandler(): void {
    setSelectedNote(undefined);
    setMarkdown("");
    setDocTitle("");
    setIsEditing(false); // Title editing
  }

  // Selects a Note to read it - List
  // Prop: onNoteSelect()
  // Filters the selected Note from Notes data
  // Sets the selected Note
  // Sets the Note markdown and title in the NoteEditor
  function selectedNoteHandler(id: string): void {
    const note: Note = notes.filter((note) => note.id === id)[0];
    setSelectedNote(note);
    setMarkdown(note.content);
    setDocTitle(note.title);
  }

  // Session Save - Button
  // Prop: onSave()
  // Save if the Note in new
  // Update content and date if there is a selected Note
  // Update local storage
  function noteSavingHandler(id: string | undefined): void {
    if (!id) {
      const newNote: Note = {
        id: crypto.randomUUID(),
        title: docTitle !== "" ? docTitle : "UntitledFile.md",
        content: markdown,
        updatedAt: Temporal.Now.plainDateTimeISO(),
      };

      setNotes((prevNotes) => [...prevNotes, newNote]);

      localStorage.setItem("notes", JSON.stringify([...notes, newNote]));
    } else {
      const updatedNotes = notes.map((note) =>
        note.id === id
          ? {
              ...note,
              content: markdown,
              updatedAt: Temporal.Now.plainDateTimeISO(),
            }
          : note,
      );
      setNotes(updatedNotes);
      localStorage.setItem("notes", JSON.stringify(updatedNotes));
    }
  }

  // Delete Document - Button
  // Prop: onDelete()
  // Delete the current selected Note
  // Update Notes state
  // Create a new Note
  // Update local storage
  function noteDeleteHandler(id: string | undefined): void {
    if (id) {
      const updatedNotes = notes.filter((note) => note.id !== id);
      setNotes(updatedNotes);
      createNewNoteHandler();
      localStorage.setItem("notes", JSON.stringify(updatedNotes));
    }
  }

  // Import (.md) File - Button
  // Open file Explorer
  // Options: 1 file limit and markdown only file types are accepted
  async function importFileHandler(): Promise<void> {
    open({ multiple: false, accept: ".md" });
  }

  {
    /* ------ Sidebar-end ------ */
  }

  {
    /* ------ NoteEditor-start ------ */
  }

  // Markdown Editing - Textarea
  // Prop: onMarkdownChange()
  // Handles the app markdown change
  // Debouncing preview while waiting for user input
  const markdownChangeHandler = useCallback(
    debounce((markd: string): void => {
      setMarkdown(markd);
      // Auto saving
      if (selectedNote) {
        console.log("auto-saving");
        noteSavingHandler(selectedNote.id);
      }
    }, 300),
    [],
  );

  // Note Title Update - Text Input
  // Prop: onNoteTitleChange()
  // Updates selected Note title
  // Sets Updated Notes
  function noteTitleChangeHandler(id: string, newTitle: string): void {
    const updatedNotes = notes.map((note) =>
      note.id === id ? { ...note, title: newTitle } : note,
    );
    setNotes(updatedNotes);
  }

  // New markdown title change - Text Input
  // Prop: onMarkdownTitleChange()
  // Sets new markdown title
  function markdownTitleChangeHandler(title: string): void {
    setDocTitle(title);
  }

  // Enable/Disable title text input
  // Prop: onEditTitleClick()
  // true: Enables text input, save button and disables edit button
  // false: Disables text input, save button and enables edit button
  function setIsEditingHandler(value: boolean): void {
    setIsEditing(value);
  }

  {
    /* ------ NoteEditor-end ------ */
  }

  // View File title and content in NoteEditor and NotePreview
  function readFileHandler(): void {
    const content = fileReader.result; // Returns the file's contents if it's not null
    if (content && files) {
      setMarkdown(content?.toString());
      setDocTitle(files[0].name);
    }
  }

  // Import File
  function chosenFileHandler(file: Blob): void {
    try {
      fileReader = new FileReader(); // Asynchronously read the contents of files
      fileReader.onloadend = readFileHandler; // Loadend event to be triggred when the read is done
      fileReader.readAsText(file); // Read the contents of the specified File
    } catch (error) {
      console.log(error);
    }
  }

  // Export File
  async function exportFileHandler(): Promise<void> {
    // For browsers supporting File System Access API
    // Note: TypeScript doesn't support showSaveFilePicker method type yet
    // Fix: install @types/wicg-file-system-access" dependency
    // Fix: Add "@types/wicg-file-system-access" to types in tsconfig.node.json file
    if ("showSaveFilePicker" in window) {
      try {
        const filePicker: FileSystemFileHandle =
          await window.showSaveFilePicker({
            suggestedName: docTitle
              ? docTitle
              : `Untitled-${Temporal.Now.plainDateTimeISO()}.md`,
            types: [
              {
                description: "Markdown",
                accept: { "text/markdown": [".md"] },
              },
            ],
          });

        const writable: FileSystemWritableFileStream =
          await filePicker.createWritable();
        await writable.write(markdown);
        await writable.close();
      } catch (error) {
        console.log(error);
      }
      return;
    }

    // Direct download for non chromium browsers
    const blob: Blob = new Blob([markdown], { type: "text/markdown" }); // Convert markdown to binary object(Blob)
    const url: string = URL.createObjectURL(blob); // Generate temporary URL pointing to blob
    const link: HTMLAnchorElement = document.createElement("a"); // Create anchor element
    link.href = url; // Link temporary URL with the anchor element
    link.download = docTitle
      ? docTitle
      : `Untitled-${Temporal.Now.plainDateTimeISO()}.md`; // Set file name
    document.body.appendChild(link); // Add anchor element to the DOM
    link.click(); // Click the anchor element to export the File in the browser's default
    URL.revokeObjectURL(url); // Release the temporary URL
  }

  return (
    <>
      <main className="flex overflow-hidden">
        <aside className="relative w-1/5">
          <Sidebar
            notesData={notes} // Notes List
            selectedNote={selectedNote} // Note Update(onSave()) and selected note marking
            onSave={noteSavingHandler}
            onDelete={noteDeleteHandler}
            onNoteSelect={selectedNoteHandler}
            onNewNoteClick={createNewNoteHandler}
            onImportFile={importFileHandler}
            onExportFile={exportFileHandler}
          />
          <footer className="absolute bottom-0  bg-stone-500 p-1 w-full">
            <p className="flex justify-center items-center gap-1 my-1 text-[#001e58] text-xl dark:text-dark-primary">
              <span className="text-2xl text-stone-50">&copy;</span>{" "}
              <a
                href="https://github.com/zknouri/"
                className="flex justify-center gap-1 my-1 text-stone-50 hover:text-stone-300"
              >
                <svg
                  xmlns="http://w3.org"
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  fill="currentColor"
                >
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
                zknouri
              </a>
            </p>
          </footer>
        </aside>
        <section className="w-2/5">
          <NoteEditor
            onNoteTitleChange={noteTitleChangeHandler}
            onMarkdownChange={markdownChangeHandler}
            onMarkdownTitleChange={markdownTitleChangeHandler}
            onEditTitleClick={setIsEditingHandler}
            selectedNote={selectedNote} // Show selected note
            markdown={markdown} // Markdown change before saving
            title={docTitle} // Title change before saving
            isEditing={isEditing} // Enable/Disable Title text input and Save/Edit buttons
          />
        </section>
        <section className="w-2/5">
          <NotePreview
            markdown={markdown} // Markdown to HTML preview
          />
        </section>
      </main>
    </>
  );
}

export default App;
