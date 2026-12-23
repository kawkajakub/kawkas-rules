# Parallel browser checks and edits on Windows

Part of `task-routing`, section 6. Open it before several agents check pages in browsers at once, and before editing files
from a shell on Windows.

- **Parallel browser checks:** every agent gets its own address (its own port AND its own host name, e.g.
  `localhost:8101` and `127.0.0.1:8102` — cookies are shared per host, so logins on the same host log each other out).
  At the end, check that no test server is still listening (list listening ports) and stop the leftovers.
- **Windows: no `sed -i` for edits.** It can rewrite the line endings of the whole file (CRLF → LF) or break UTF-8
  characters. Use the editor tool (Edit) or a UTF-8-aware tool (`perl -CSD -Mutf8 -pi`), and check `git diff --stat`
  that only the intended lines changed.
