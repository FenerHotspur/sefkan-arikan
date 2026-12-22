"""Offline tests of the rules that keep the live data honest. Run: python3 -m unittest discover tests"""
import datetime as dt
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
import discover_city_events as city
import discover_news as news
import livelib
import verify_city_updates as verify

DAY = dt.timedelta(days=1)


def event(source="vega", title="Koncert", days=1, **kw):
    return city.record(source, source, title, f"https://x.dk/{title}-{days}", livelib.now().replace(hour=20, minute=0) + days * DAY, venue="Sal", kinds=["music"], **kw)


class Sources(unittest.TestCase):
    def read(self, fn, page):
        with mock.patch.object(city, "fetch", return_value=page.encode()):
            return list(fn())

    def test_matches_only_at_home_and_no_invented_kickoff(self):
        entry = lambda title, start: f"BEGIN:VEVENT\r\n{start}\r\nSUMMARY:{title}\r\nURL:https://fck.dk/kamp/x\r\n -y\r\nLOCATION:Parken - connected by 3\r\nCATEGORIES:Kamp,3F Superliga\r\nEND:VEVENT\r\n"
        got = self.read(city.fck, entry("AGF – F.C. København", "DTSTART:20270228T170000Z") + entry("F.C. København – Viborg FF", "DTSTART:20270221T170000Z")
                        + entry("F.C. København – Getafe CF", "DTSTART;VALUE=DATE:20270225"))
        self.assertEqual([e["start"] for e in got], ["2027-02-21T18:00+01:00", "2027-02-25"])
        self.assertEqual((got[0]["url"], got[0]["venue"], got[0]["topics"]), ("https://fck.dk/kamp/x-y", "Parken", ["sports"]))

    def test_walks_only_in_greater_copenhagen(self):
        walk = lambda title, lat, lng: {"id": "1", "slug": "s", "title": title, "dateYmd": "2027-01-05", "tidspunkt": "10:00", "lat": lat, "lng": lng, "km": 10, "afdeling": "København", "ledigePladser": None}
        tours = json.dumps([walk("Amager", 55.66, 12.61), walk("Aarhus", 56.17, 10.12), walk("Ukendt", None, None)])
        got = self.read(city.vandrelaug, f'<script type="application/json" id="dvl-tour-search-embed">{tours}</script>')
        self.assertEqual([(e["title"], e["start"], e["status"]) for e in got], [("Amager", "2027-01-05T10:00+01:00", "scheduled")])

    def test_runs_use_the_stated_year_and_are_not_doubled(self):
        page = ('<h4 class="a">Nike Spring Run 2027</h4><p>den 7. marts 2027.</p><a href="https://sparta.dk/events/spring/?utm=1">x</a>'
                '<h4>Events i 2027</h4><p>7. marts: Spring Run (<a href="https://sparta.dk/a">åben</a>)<br /> 9. maj: Copenhagen Marathon (udsolgt)<br /> 17. maj: Royal Run (udsolgt)*</p>')
        got = self.read(city.sparta, page)
        self.assertEqual([(e["title"], e["start"], e["status"]) for e in got],
                         [("Nike Spring Run 2027", "2027-03-07", "scheduled"), ("Copenhagen Marathon", "2027-05-09", "sold_out"), ("Royal Run", "2027-05-17", "sold_out")])
        self.assertEqual(got[0]["url"], "https://sparta.dk/events/spring/")


class Sandbox(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        data = Path(self.dir.name)
        for m in (mock.patch.object(livelib, "DATA", data), mock.patch.object(verify, "DATA", data)):
            m.start()
            self.addCleanup(m.stop)
        self.addCleanup(self.dir.cleanup)
        self.data = data

    def no_rest(self):
        m = mock.patch.dict(city.REST, {"venue": 0})
        m.start()
        self.addCleanup(m.stop)

    def run_city(self, sources):
        with mock.patch.object(city, "SOURCES", {k: (k, "venue", fn) for k, fn in sources.items()}):
            city.main()
        return livelib.load("city_events.json", {})["events"], livelib.load("status/city.json", {})


def broken():
    raise RuntimeError("HTTP 503")
    yield


class City(Sandbox):
    def test_failed_source_keeps_its_last_valid_events(self):
        self.no_rest()
        self.run_city({"a": lambda: [event("a", "A")], "b": lambda: [event("b", "B")]})
        events, status = self.run_city({"a": broken, "b": lambda: [event("b", "B"), event("b", "C")]})
        self.assertEqual({e["title"] for e in events}, {"A", "B", "C"})
        self.assertFalse(status["sources"]["a"]["ok"])
        self.assertTrue(status["sources"]["b"]["ok"])

    def test_empty_answer_counts_as_failure(self):
        self.no_rest()
        self.run_city({"a": lambda: [event("a", "A")], "b": lambda: [event("b", "B")]})
        events, status = self.run_city({"a": lambda: [], "b": lambda: [event("b", "B")]})
        self.assertIn("A", {e["title"] for e in events})
        self.assertFalse(status["sources"]["a"]["ok"])

    def test_unchanged_data_is_not_written_again(self):
        self.run_city({"a": lambda: [event("a", "A")]})
        before = (self.data / "city_events.json").read_bytes(), (self.data / "status/city.json").read_bytes()
        self.run_city({"a": lambda: [event("a", "A")]})
        self.assertEqual(before, ((self.data / "city_events.json").read_bytes(), (self.data / "status/city.json").read_bytes()))

    def test_nothing_at_all_leaves_the_dataset_untouched(self):
        self.no_rest()
        self.run_city({"a": lambda: [event("a", "A")]})
        before = (self.data / "city_events.json").read_bytes()
        (self.data / "x").touch()
        with mock.patch.object(city, "load", lambda n, d: d), self.assertRaises(SystemExit):
            self.run_city({"a": broken})
        self.assertEqual(before, (self.data / "city_events.json").read_bytes())

    def test_past_events_duplicates_and_repeats(self):
        today = livelib.now().date().isoformat()
        merged, dupes = city.merge([event(days=-1), event(days=1), event(days=1), event(days=3), event("loppen", "KONCERT!", days=1)], today)
        self.assertEqual(len(merged), 1)
        self.assertEqual(len(merged[0]["dates"]), 2)
        self.assertEqual(dupes, 2)

    def test_hidden_when_link_is_broken(self):
        livelib._write(self.data / "status/links.json", {"broken_events": [event("a", "A")["url"]]})
        events, _ = self.run_city({"a": lambda: [event("a", "A"), event("a", "B")]})
        self.assertEqual([e["title"] for e in events], ["B"])

    def test_venue_is_left_in_peace_after_a_successful_visit(self):
        calls = []
        def source():
            calls.append(1)
            return [event("a", "A")]
        self.run_city({"a": source})
        events, status = self.run_city({"a": source})
        self.assertEqual((len(calls), len(events), status["sources"]["a"]["ok"]), (1, 1, True))
        doc = livelib.load("status/city.json", {})
        doc["sources"]["a"]["last_ok"] = livelib.stamp(livelib.now() - dt.timedelta(hours=11))
        livelib._write(self.data / "status/city.json", doc)
        self.run_city({"a": source})
        self.assertEqual(len(calls), 2)

    def test_same_plain_title_in_two_libraries_is_two_events(self):
        a = {**event("kk-bibliotek", "Strikkecafé"), "venue": "Valby"}
        b = {**event("roedovre-bibliotek", "Strikkecafé"), "venue": "Rødovre"}
        self.assertEqual(len(city.merge([a, b], livelib.now().date().isoformat())[0]), 2)

    def test_walk_announced_by_two_branches_is_one_event(self):
        a, b = ({**event("vandrelaug", "Rude Skov"), "venue": v} for v in ("København", "Gentofte"))
        self.assertEqual(len(city.merge([a, b], livelib.now().date().isoformat())[0]), 1)

    def test_long_unverified_events_disappear(self):
        self.run_city({"a": lambda: [event("a", "A")], "b": lambda: [event("b", "B")]})
        doc = livelib.load("city_events.json", {})
        for e in doc["events"]:
            e["last_verified"] = (livelib.now() - 15 * DAY).date().isoformat()
        livelib._write(self.data / "city_events.json", doc)
        events, _ = self.run_city({"a": broken, "b": lambda: [event("b", "B")]})
        self.assertEqual([e["title"] for e in events], ["B"])

    def test_midnight_means_time_not_announced_and_free_is_never_guessed(self):
        r = city.record("a", "a", "X", "https://x.dk", dt.datetime(2027, 1, 23, tzinfo=livelib.CPH))
        self.assertEqual(r["start"], "2027-01-23")
        self.assertIsNone(r["free"])
        self.assertTrue(event(price=city.price_of([0, 0]))["free"])


class News(unittest.TestCase):
    def test_block_list(self):
        for bad in ("Two killed in attack", "Politisk strid om ny plan", "Eating walnuts can lower cholesterol", "Forsker advarer om fejl", "Good News in History, December 21"):
            self.assertTrue(news.BLOCK.search(bad), bad)
        for good in ("Return of otters to Kuala Lumpur’s Klang River", "73.000 ton sten skal få fisk tilbage i havet", "Dansk professor løser matematisk LEGO-gåde"):
            self.assertFalse(news.BLOCK.search(good), good)

    def test_undated_old_and_future_items_are_left_out(self):
        rfc = lambda d: (livelib.now() + d).strftime("%a, %d %b %Y %H:%M:%S %z")
        item = lambda title, date: f"<item><title>{title}</title><link>https://x.org/{title[:5]}</link>{f'<pubDate>{date}</pubDate>' if date else ''}</item>"
        feed = "<rss><channel>" + item("Fresh story about otters", rfc(-DAY)) + item("Undated story here", None) + item("Older story about bees", rfc(-60 * DAY)) + item("Tomorrow never knows", rfc(2 * DAY)) + "</channel></rss>"
        self.assertEqual(set(news.SOURCE_TYPE), set(news.WORLD) | set(news.DENMARK), "every news source needs a publisher type")
        self.assertTrue(set(news.SOURCE_TYPE.values()) <= {"journalism", "press_release", "advocacy", "curated"})
        with mock.patch.object(news, "fetch", lambda u: feed.encode()):
            got, total = news.collect("world", "x", ("X", "u", "en", "people", None))
        self.assertEqual((len(got), total), (1, 4))


class Honesty(unittest.TestCase):
    def status(self, ok, change_h, success_h=1):
        ago = lambda h: livelib.stamp(livelib.now() - dt.timedelta(hours=h))
        return {"last_success": ago(success_h), "last_change": ago(change_h), "sources": {str(i): {"name": str(i), "ok": x} for i, x in enumerate(ok)}}

    def test_states(self):
        self.assertEqual(verify.state(self.status([1, 1, 1], 2))[0], "updated")
        self.assertEqual(verify.state(self.status([1, 1, 1], 60))[0], "monitoring")
        self.assertEqual(verify.state(self.status([1, 1, 1], 60, 40))[0], "attention")
        self.assertEqual(verify.state(self.status([1, 0, 0], 2))[0], "attention")
        self.assertEqual(verify.state(self.status([0, 0], 2))[0], "unavailable")
        self.assertEqual(verify.state({})[0], "unavailable")


if __name__ == "__main__":
    unittest.main()
