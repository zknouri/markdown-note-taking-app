import type { SidebarProps } from "../utils/types";

import saveIcon from "../assets/svg/save-outline-icon.svg";
import deleteIcon from "../assets/svg/recycle-bin-line-icon.svg";
import createIcon from "../assets/svg/text-document-add-icon.svg";
import importIcon from "../assets/svg/import-file-icon.svg";
import exportIcon from "../assets/svg/export-file-icon.svg";
import { useCallback, useRef, useState } from "react";
import debounce from "../lib/debounce";

export default function Sidebar({
  notesData,
  selectedNote,
  onSave,
  onDelete,
  onNoteSelect,
  onNewNoteClick,
  onImportFile,
  onExportFile,
}: SidebarProps) {
  const [searchQuery, setSearchQueary] = useState<string>(""); // For results debouncing
  const [searchInput, setSearchInput] = useState<string>(""); // For input change
  const closeRef = useRef<HTMLDivElement | null>(null);
  const sidebarRef = useRef<HTMLElement | null>(null);

  // searchHandler function caching & results debouncing
  const searchHandler = useCallback(
    debounce((query: string): void => setSearchQueary(query), 300),
    [],
  );

  // Handles input change & Executes search function
  function onSearchQueryChangeHandler(value: string): void {
    setSearchInput(value);
    searchHandler(value);
  }

  // Responsive design
  function sidebarOpenHandler(): void {
    closeRef.current?.classList.remove("max-sm:hidden");
    sidebarRef.current?.classList.remove("max-sm:hidden");
    closeRef.current?.classList.add("max-sm:fixed");
  }

  // Responsive design
  function sidebarCloseHandler(): void {
    closeRef.current?.classList.add("max-sm:hidden");
    sidebarRef.current?.classList.add("max-sm:hidden");
  }

  return (
    <>
      <nav
        ref={sidebarRef}
        className="fixed max-sm:hidden z-10 bg-olive-500 w-1/5 h-full max-lg:w-1/3 max-sm:w-2/3 overflow-auto"
      >
        <div className="p-2">
          <div className="flex flex-col border-b  border-b-cyan-900 mb-2">
            <button
              onClick={onNewNoteClick}
              className="block bg-cyan-500 hover:bg-cyan-400 rounded-md p-2 mb-2 font-bold text-stone-600 cursor-pointer"
            >
              <div className="flex gap-1 justify-center items-center">
                <img src={createIcon} alt="" className="size-6" />
                <span>Create New Note</span>
              </div>
            </button>
            <button
              onClick={() => onSave(selectedNote?.id)}
              className="block bg-green-500 hover:bg-green-400 rounded-md p-2 mb-2 font-bold text-stone-600 cursor-pointer"
            >
              <div className="flex gap-1 justify-center items-center">
                <img src={saveIcon} alt="" className="size-6" />
                <span>Save Session</span>
              </div>
            </button>
            <button
              disabled={selectedNote ? false : true}
              onClick={() => onDelete(selectedNote?.id)}
              className={`block hover:bg-red-400 rounded-md p-2 mb-2 font-bold text-stone-600  ${selectedNote ? "bg-red-500 cursor-pointer" : "bg-red-400"}`}
            >
              <div className="flex gap-1 justify-center items-center">
                <img src={deleteIcon} alt="" className="size-6" />
                <span>Delete Document</span>
              </div>
            </button>
            <button
              onClick={onImportFile}
              className={`block bg-yellow-500 cursor-pointer hover:bg-yellow-400 rounded-md p-2 mb-2 font-bold text-stone-600`}
            >
              <div className="flex gap-1 justify-center items-center">
                <img src={importIcon} alt="" className="size-6" />
                <span>Import (.md) File</span>
              </div>
            </button>
            <button
              onClick={onExportFile}
              className={`block bg-emerald-500 cursor-pointer hover:bg-emerald-400 rounded-md p-2 mb-2 font-bold text-stone-600`}
            >
              <div className="flex gap-1 justify-center items-center">
                <img src={exportIcon} alt="" className="size-6" />
                <span>Export (.md) File</span>
              </div>
            </button>
          </div>

          <input
            value={searchInput}
            onChange={(event) => onSearchQueryChangeHandler(event.target.value)}
            type="text"
            className="bg-white w-full p-0.5 h-10 rounded-md text-center text-xl"
            placeholder="Search"
          />
          <div>
            <ul className="mt-4 overflow-auto">
              {notesData.length > 0
                ? notesData.map((note) =>
                    note.title
                      .toLowerCase()
                      .includes(searchQuery.toLowerCase()) ? (
                      <li
                        onClick={() => onNoteSelect(note.id)}
                        key={note.id}
                        className={`mt-2 ${note.id === selectedNote?.id ? "bg-olive-300" : "bg-olive-400"} hover:bg-olive-200 p-2 rounded-md font-bold text-lg cursor-pointer`}
                      >
                        {note.title}
                      </li>
                    ) : null,
                  )
                : null}
            </ul>
          </div>
        </div>
        <footer className="absolute bottom-0 bg-stone-500 p-1 w-full h-11.5">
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
      </nav>
      <div
        ref={closeRef}
        onClick={sidebarCloseHandler}
        className="max-sm:hidden max-sm:bg-black/15 max-sm:size-full"
      >
        <button
          onClick={sidebarCloseHandler}
          className="absolute right-2 top-1 size-10 cursor-pointer text-xl hover:rounded-full hover:border-2 hover:border-red-500 hover:text-red-500 active:rounded-full active:border-2 active:border-red-500 active:text-red-500"
        >
          &#10006;
        </button>
      </div>

      <div onClick={sidebarOpenHandler} className="hidden max-sm:block absolute top-1 left-2 size-12">
        <button>
          <svg
            version="1.1"
            id="Layer_1"
            xmlns="http://www.w3.org/2000/svg"
            x="0px"
            y="0px"
            viewBox="0 0 122.88 103.17"
            className="size-10 cursor-pointer"
          >
            <g>
              <path d="M26,0h70.87c7.15,0,13.65,2.93,18.36,7.64l0.22,0.24c4.58,4.69,7.42,11.1,7.42,18.13v51.16c0,7.15-2.93,13.65-7.64,18.36 c-4.71,4.71-11.21,7.64-18.36,7.64H26c-7.14,0-13.64-2.93-18.35-7.64H7.64C2.93,90.82,0,84.32,0,77.16V26 c0-7.13,2.92-13.63,7.64-18.35l0.02-0.03C12.38,2.92,18.87,0,26,0L26,0z M41.31,29.74h40.26c2.25,0,4.09,1.84,4.09,4.09l0,0 c0,2.25-1.84,4.09-4.09,4.09H41.31c-2.25,0-4.09-1.84-4.09-4.09l0,0C37.22,31.58,39.06,29.74,41.31,29.74L41.31,29.74L41.31,29.74z M41.31,65.25h40.26c2.25,0,4.09,1.84,4.09,4.09l0,0c0,2.25-1.84,4.09-4.09,4.09l-40.26,0c-2.25,0-4.09-1.84-4.09-4.09l0,0 C37.22,67.09,39.06,65.25,41.31,65.25L41.31,65.25L41.31,65.25z M41.31,47.5h40.26c2.25,0,4.09,1.84,4.09,4.09l0,0 c0,2.25-1.84,4.09-4.09,4.09H41.31c-2.25,0-4.09-1.84-4.09-4.09l0,0C37.22,49.34,39.06,47.5,41.31,47.5L41.31,47.5L41.31,47.5z M96.88,8.2H26c-4.9,0-9.35,2-12.57,5.22l-0.02,0.02C10.2,16.65,8.2,21.1,8.2,26v51.16c0,4.89,2.01,9.34,5.23,12.56l-0.01,0.01 c3.23,3.22,7.68,5.23,12.57,5.23h70.87c4.88,0,9.33-2.01,12.56-5.24c3.23-3.23,5.24-7.68,5.24-12.56V26c0-4.8-1.93-9.17-5.04-12.39 l-0.19-0.18C106.21,10.21,101.77,8.2,96.88,8.2L96.88,8.2z" />
            </g>
          </svg>
        </button>
      </div>
    </>
  );
}
