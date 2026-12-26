"""Offline regression tests for local MP3 storage."""
import os
import unittest
from tempfile import TemporaryDirectory
from unittest.mock import patch

import elevenlabs_audio as audio


class Recordings(unittest.TestCase):
    def setUp(self):
        cache = TemporaryDirectory()
        self.addCleanup(cache.cleanup)
        env = patch.dict(os.environ, {"MENDJA_AUDIO_CACHE": cache.name,
                                      "ELEVENLABS_API_KEY": "test"}, clear=True)
        env.start()
        self.addCleanup(env.stop)
        provider = patch.object(audio, "urlopen")
        self.request = provider.start()
        self.addCleanup(provider.stop)
        response = self.request.return_value.__enter__.return_value
        response.headers = {"Content-Type": "audio/mpeg"}
        response.read.return_value = b"mock-audio"

    def test_existing_file_works_offline_while_busy(self):
        args = ("meditimi", "panika-trupi", "Grua")
        file = audio.prepare_audio(*args)
        del os.environ["ELEVENLABS_API_KEY"]
        with patch.object(audio, "LOCK") as lock:
            self.assertEqual(audio.prepare_audio(*args), file)
            lock.__enter__.assert_not_called()
        self.request.assert_called_once()

    @patch("builtins.print")
    def test_resume_and_check(self, output):
        audio.prepare_meditations(check_only=True)
        self.request.assert_not_called()
        audio.prepare_audio("meditimi", "panika-audio-01.0", "Burrë")
        audio.prepare_meditations()
        count = len({audio.audio_request("meditimi", part, voice)[0]
                     for parts in audio.SEGMENTS.values() for part in parts
                     for voice in ("Grua", "Burrë")})
        self.assertEqual(self.request.call_count, count)
        self.assertEqual(len(list(audio.cache_directory().glob("*.mp3"))), count)
        audio.prepare_meditations()
        self.assertEqual(self.request.call_count, count)

    @patch("builtins.print")
    def test_stop_on_provider_failure(self, output):
        self.request.side_effect = TimeoutError()
        audio.prepare_meditations()
        self.request.assert_called_once()
        self.assertFalse(list(audio.cache_directory().glob("*.mp3")))
