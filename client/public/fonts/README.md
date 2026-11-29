# Fonts

QuizForge uses **Hurme Geometric Sans 2** (Regular 400, SemiBold 600, Bold 700), the typeface Quizlet uses. It is a commercial font sold by Hurme Design (MyFonts / Fontspring), so the font files are **not** in this public repository. Its web font license does not allow redistributing the files.

To use it, place the licensed WOFF2 files here with these exact names:

- `HurmeGeometricSans2-Regular.woff2`
- `HurmeGeometricSans2-SemiBold.woff2`
- `HurmeGeometricSans2-Bold.woff2`

Without them, the app falls back to the system font (`-apple-system`, `Segoe UI`, `Roboto`, `Arial`). Every `*.woff2` file in this folder is git-ignored.
