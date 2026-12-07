import type { Note } from "../utils/types";

export const defaultNote: Note = {
        id: '0',
        title: "default-content.md",
        content: `# Welcome to Makdown Note-Taking App

- Create a Note and write a Markdown online and watch its preview while editing the content.
- Save your Notes in your local storage and modify them whenever you want.
- Add or edit Note title, (UntitledFile.md) if there isn't a specified title.
- Delete a Note from the local storage after selecting it.
- Export your saved Notes as a Markdown file.
- Import external Markdown files and edit them.
- Search and filter Notes by title.
- Auto-saving while editing your selected note.

## New to Makrdown Syntax?

You can use this [Markdown cheat sheet](https://www.markdownguide.org/cheat-sheet/), it provides a quick overview of all the Markdown syntax elements.

## What can you write with Makdown Note-Taking App?

From simple to complex content that can ends up in Markdown:

- GitHub README files.
- Blog posts, notes and technical writing.
- Academic papers with equations.
- Reports.
- Testing markdown syntax before you commit it.

## What can you preview with Makdown Note-Taking App?

- GitHub-flavored markdown syntax.
- Tables with column alignment.
- Code syntax highlighting.
- LaTeX math equations and formulas.
- Links, images, and media embedding.
- Task lists and checkboxes.`,
        updatedAt: Temporal.Now.plainDateTimeISO(),
      };