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
        with self.assertRaises(audio.TTSError):
            audio.prepare_audio("meditimi", "panika-audio-01.0", "Burrë")
        self.request.assert_not_called()
        audio.prepare_meditations()
        count = len({audio.audio_request("meditimi", part, voice)[0]
                     for row in audio.SERIES for voice in ("Grua",)
                     for part in audio.recording_ids(row,voice)})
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

    @patch("builtins.print")
    def test_limit_and_incremental_update(self, output):
        opts = dict(voices=("Grua",), topics=["panika"], intros=True)
        self.assertFalse(audio.prepare_meditations(limit=1, **opts))
        self.request.assert_not_called()
        self.assertTrue(audio.prepare_meditations(**opts))
        count = self.request.call_count
        part = "panika-audio-01"
        with patch.dict(os.environ, {"ELEVENLABS_MODEL":"different"}):
            self.assertTrue(audio.prepare_meditations(**opts))
            self.assertEqual(self.request.call_count, count)
        with patch.dict(audio.CATALOG["meditimi"], {part:"Teksti i ri."}):
            self.assertIsNone(audio.local_recording("meditimi",part,"Grua"))
            self.assertTrue(audio.prepare_meditations(**opts))
            self.assertEqual(self.request.call_count, count+1)

    def test_http_player_never_generates(self):
        from server import Handler, ThreadingHTTPServer
        from threading import Thread
        from urllib.request import urlopen
        from urllib.error import HTTPError
        with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server:
            Thread(target=server.serve_forever,daemon=True).start()
            try:
                base = "http://127.0.0.1:%s" % server.server_port
                url = base+"/audio/meditimi/panika-audio-01/lauren.mp3"
                with self.assertRaises(HTTPError) as err:
                    urlopen(url)
                self.assertEqual(err.exception.code,404)
                with self.assertRaises(HTTPError) as err:
                    urlopen(base+"/api/audio",data=b"{}")
                self.assertEqual(err.exception.code,410)
                self.request.assert_not_called()
                audio.prepare_audio("meditimi","panika-audio-01","Grua")
                del os.environ["ELEVENLABS_API_KEY"]
                with urlopen(url) as r:
                    self.assertEqual(r.read(),b"mock-audio")
                self.request.assert_called_once()
            finally:
                server.shutdown()

    @patch("builtins.print")
    def test_rounds(self, output):
        import lauren
        jobs = list(lauren.plan())
        width = len({r["topic"] for r in audio.SERIES})
        self.assertEqual(width,13)
        self.assertEqual(len(jobs),width*10)
        for i in range(10):
            group = jobs[width*i:width*(i+1)]
            self.assertEqual(len({r["topic"] for r,_ in group}),width)
            self.assertEqual({int(r["num"]) for r,_ in group},{i+1})
        self.assertFalse(lauren.render(jobs,sum(n for _,n in jobs[:3*width])))
        self.assertEqual(self.request.call_count,3*width)
        self.assertEqual(list(lauren.plan()),jobs[3*width:])
        for call,(row,n) in zip(self.request.call_args_list,jobs):
            import json
            text=json.loads(call.args[0].data)["text"]
            self.assertEqual(len(text),n)
            self.assertTrue(text.endswith(" ".join(row["parts"])))

    @patch("builtins.print")
    def test_only_first_episode_once(self, output):
        import lauren
        from server import available_tracks
        jobs = list(lauren.plan(intros=True))
        self.assertEqual(len(jobs),13)
        self.assertEqual(len({r['topic'] for r,_ in jobs}),13)
        self.assertEqual({r['num'] for r,_ in jobs},{'01'})
        self.assertEqual(sum(n for _,n in jobs),30767)
        self.assertTrue(lauren.render(jobs,30767))
        self.assertEqual(self.request.call_count,13)
        self.request.reset_mock()
        del os.environ['ELEVENLABS_API_KEY']
        self.assertEqual(list(lauren.plan(intros=True)),[])
        self.assertTrue(lauren.render(jobs,30767))
        self.assertEqual(available_tracks('Grua'),[r['id'] for r,_ in jobs])
        self.request.assert_not_called()
