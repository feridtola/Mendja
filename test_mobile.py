import json
import tempfile
import unittest
from collections import Counter
from pathlib import Path
from mobile_config import settings, free


class MobileTests(unittest.TestCase):
    def test_guest_and_public_config(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            self.assertEqual(settings(root), {})
            path = root / 'mobile.local.json'
            data = {'url':'https://example.supabase.co','key':'sb_publishable_'+'x'*24}
            path.write_text(json.dumps(data))
            self.assertEqual(settings(root), data)
            for bad in [dict(data, key='sb_secret_'+'x'*24),dict(data, admin='oops'),
                        dict(data,url='https://example.supabase.co.other.example')]:
                path.write_text(json.dumps(bad))
                with self.assertRaises(ValueError):
                    settings(root)

    def test_free_positions(self):
        rows = json.loads((Path(__file__).parent/'static/series.json').read_text())
        counts = Counter(r['topic'] for r in rows if free(r))
        self.assertEqual(len(counts),13)
        self.assertEqual(set(counts.values()),{7})
        self.assertEqual({int(r['num']) for r in rows if not free(r)}, {8,9,10})
