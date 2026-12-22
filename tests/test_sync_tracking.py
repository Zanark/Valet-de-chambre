import contextlib
import importlib.util
import io
from pathlib import Path
import unittest
from unittest.mock import patch


spec = importlib.util.spec_from_file_location("sync_tracking", Path(__file__).parents[1] / "scripts" / "sync-tracking.py")
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)


class ProjectPaginationTests(unittest.TestCase):
    def run_preview(self, continuation):
        project = {"id": "project-id", "number": 22, "title": sync.TITLE}
        first = {"nodes": [{"id": f"item-{number}", "content": None} for number in range(100)],
                 "pageInfo": {"hasNextPage": True, "endCursor": "cursor-100"}}
        queries = []

        def graphql(query, **variables):
            queries.append(variables)
            if "viewer" in query:
                return {"viewer": {"projectsV2": {"nodes": [project], "pageInfo": {"hasNextPage": False}}},
                        "repository": {"id": "repo-id"}}
            if "cursor" in variables:
                return {"node": {"items": continuation}}
            return {"node": {"fields": {"nodes": [{"id": "status", "name": "Status",
                "options": [{"name": "Done", "id": "done"}, {"name": "In Progress", "id": "active"}]}]},
                "items": first}}

        with patch.object(sync, "graphql", side_effect=graphql), patch.object(
            sync, "gh", side_effect=lambda *args: {"login": "Zanark"} if args == ("api", "user") else []
        ), patch("sys.argv", ["sync-tracking.py", "--only", "102_COMPARE_VIEWPORT_AND_SEARCH_FOCUS.todo"]), contextlib.redirect_stdout(io.StringIO()):
            sync.main()
        return first, queries

    def test_reads_items_beyond_the_first_hundred(self):
        first, queries = self.run_preview({"nodes": [{"id": "item-101", "content": {"id": "issue-101"}}],
                                          "pageInfo": {"hasNextPage": False, "endCursor": "cursor-101"}})
        self.assertEqual(len(first["nodes"]), 101)
        self.assertEqual(queries[-1], {"id": "project-id", "cursor": "cursor-100"})

    def test_repeated_cursor_stops_instead_of_polling(self):
        with self.assertRaisesRegex(RuntimeError, "pagination did not advance"):
            self.run_preview({"nodes": [], "pageInfo": {"hasNextPage": True, "endCursor": "cursor-100"}})

    def test_missing_cursor_is_an_explicit_failure(self):
        with self.assertRaisesRegex(RuntimeError, "pagination did not advance"):
            self.run_preview({"nodes": [], "pageInfo": {"hasNextPage": True, "endCursor": None}})


if __name__ == "__main__":
    unittest.main()
