"""Regression tests for cancelled browser requests. No external network."""
import unittest
from unittest.mock import Mock, patch
from pathlib import Path
from tempfile import TemporaryDirectory
from server import Handler


class CancelledResponse(unittest.TestCase):
    def handler(self, fail_on, error):
        h = Handler.__new__(Handler)
        h.request_version = 'HTTP/1.1'
        h.close_connection = False
        h.log_request = Mock()
        h.headers = {}
        h.wfile = Mock()
        h.wfile.write.side_effect = [None] * (fail_on - 1) + [error]
        return h

    def test_json_disconnect(self):
        for write in (1, 2):
            for error in (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
                with self.subTest(write=write, error=error):
                    h = self.handler(write, error)
                    h.reply(200, {'url': '/api/audio/files/test.mp3'})
                    self.assertTrue(h.close_connection)
                    self.assertEqual(h.wfile.write.call_count, write)

    def test_audio_disconnect(self):
        with TemporaryDirectory() as tmp:
            path = Path(tmp) / 'test.mp3'
            path.write_bytes(b'ID3' * 30000)
            with patch('server.cached_audio', return_value=path):
                for write in (1, 2):
                    h = self.handler(write, BrokenPipeError)
                    h.audio_response(path.name)
                    self.assertTrue(h.close_connection)
                    self.assertEqual(h.wfile.write.call_count, write)

    def test_other_errors_remain_visible(self):
        with self.assertRaises(PermissionError):
            self.handler(2, PermissionError).reply(200, {})
