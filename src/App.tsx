import { useCallback, useEffect, useState } from "react";

import type { Note } from "./utils/types";

import Sidebar from "./components/Sidebar";
import NoteEditor from "./components/NoteEditor";
import NotePreview from "./components/NotePreview";
import debounce from "./lib/debounce";
import { useFileDialog } from "@reactuses/core";

// import/export md files
// UI documentation

function App() {
  const [notes, setNotes] = useState<Note[]>([]); // Notes Data
  const [selectedNote, setSelectedNote] = useState<Note>(); // User selected Note to edit or preview
  const [markdown, setMarkdown] = useState<string>(""); // Markdown change
  const [docTitle, setDocTitle] = useState<string>(""); // Marikdown title change
  const [isEditing, setIsEditing] = useState<boolean>(false); // Title text input
  const [files, open, reset] = useFileDialog(); // To open file explorer
  let fileReader: FileReader; //Read the contents of files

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
    if(content && files){
      setMarkdown(content?.toString());
      setDocTitle(files[0].name);
    }
  }

  // Import File
  function chosenFileHandler(file: Blob): void {
    fileReader = new FileReader(); // Asynchronously read the contents of files
    fileReader.onloadend = readFileHandler; //Loadend event to be triggred when the read is done
    fileReader.readAsText(file); // Read the contents of the specified File
  }

  // https://dev.to/ilonacodes/frontend-shorts-how-to-read-content-from-the-file-input-in-react-1kfb
  // https://reactuse.com/browser/usefiledialog/#usefiledialogoptions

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
          />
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
