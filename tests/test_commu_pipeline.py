import copy
import importlib.util
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
spec=importlib.util.spec_from_file_location("commu_pipeline",Path(__file__).resolve().parents[1]/"scripts"/"commu_pipeline.py")
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
V=m.PILOT; V2="abcdefghijk"
def video(vid=V,duration=645):
    return {"videoId":vid,"title":"海奏ララバイ 楽曲コミュ","category":"music","url":"https://www.youtube.com/watch?v="+vid,"durationSeconds":duration,"availability":"public"}
class FakeYT:
    def __init__(self,fail=False): self.fail=fail
    def get(self,resource,**p):
        if resource=="playlists": return {"items":[]}
        if resource=="channels": return {"items":[{"contentDetails":{"relatedPlaylists":{"uploads":"UUtest"}}}]}
        if resource=="playlistItems":
            if p.get("pageToken") and self.fail: raise m.ApiFailure(429,"quota")
            vid=V2 if p.get("pageToken") else V
            return {"items":[{"contentDetails":{"videoId":vid},"snippet":{"title":"楽曲コミュ"}}], **({} if vid==V2 else {"nextPageToken":"second"})}
        return {"items":[{"id":i,"snippet":{"title":"楽曲コミュ","publishedAt":"2026-12-15T00:00:00Z","channelId":m.CHANNEL},
                           "contentDetails":{"duration":"PT10M45S"},"status":{"privacyStatus":"public"}} for i in p["id"].split(",")]}
def result(w,frame="readable",speaker="screen_label",wording="screen_audio_agree"):
    off=w["clipStartSec"]
    a=w["startSec"]-off;b=w["endSec"]-off
    return {"coverage":[{"startSec":s-off,"endSec":t-off,"frames":frame,"audio":"clear","dialogue":"present","note":""} for s,t in m.bins(w)],
            "evidence":[{"startSec":a,"endSec":b,"speaker":"架空テスト人物","speakerScreenLabel":"架空テスト人物" if speaker=="screen_label" else "","speakerBasis":speaker,"target":"","mentioned":"","scene":"テスト用場面","location":"","storyTime":"","paraphrase":"架空のテスト要旨","wordingBasis":wording,"visualCue":"テスト動作","tone":"","speechKind":"speech","phrase":"テスト","phraseKind":"other","uncertainty":""}]}
class FakeGemini:
    model=m.MODEL
    def __init__(self,fail=False): self.fail=fail
    def analyze(self,v,w,recheck=False):
        if self.fail:raise m.ApiFailure(429,"quota_or_rate_limit")
        return result(w)
class TestPipeline(unittest.TestCase):
    def test_step3_compare_ignores_unretrieved_windows(self):
        spec=importlib.util.spec_from_file_location("compare",Path(__file__).resolve().parents[1]/"scripts"/"commu_step3_compare.py")
        mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
        ref={"reference":{"turns":[{"id":str(t),"startSec":t,"screenLabel":"A"} for t in (5,20,25,40,120)]}}
        pilot={"status":"ready_for_benchmark","windows":{"20":{"startSec":20,"endSec":30,"evidence":[{"startSec":20,"endSec":24,"speakerScreenLabel":"A","speakerBasis":"screen_label","dialogueStart":True}]}}}
        r=mod.compare(ref,pilot)
        self.assertEqual((r["referenceCount"],r["referenceOutsideComparedWindows"],r["timingMatched"]),(2,3,1))
        self.assertEqual(r["unmatchedReferenceIds"],["25"])
        pilot["windows"]={}
        r=mod.compare(ref,pilot)
        self.assertEqual((r["referenceCount"],r["referenceOutsideComparedWindows"]),(0,5))
    def test_step3_independent_turn_counts_and_order(self):
        w=m.windows(645)[0]
        raw=result(w)
        raw["evidence"][0].update(startSec=1,endSec=5,dialogueStart=True)
        for c in raw["coverage"]:
            c["dialogueStarts"]=1 if c["startSec"]==0 else 0
            c["dialogue"]="present" if c["startSec"]==0 else "none"
        out=m.validate_step3(raw,w)
        self.assertEqual(out["turnCoverage"][0]["recordedStarts"],1)
        self.assertTrue(out["evidence"][0]["dialogueStart"])
        raw["coverage"][0]["dialogueStarts"]=3
        raw["evidence"].extend([dict(raw["evidence"][0],startSec=8,endSec=9),dict(raw["evidence"][0])])
        out=m.validate_step3(raw,w)
        self.assertIn("duplicate_turn",{r for g in out["gaps"] for r in g["reasons"]})
        self.assertIn("turn_order_wrong",{r for g in out["gaps"] for r in g["reasons"]})
        self.assertEqual(out["status"],"needs_recheck")
        raw["coverage"][0]["dialogueStarts"]=4
        self.assertIn("turn_count_mismatch",{r for g in m.validate_step3(raw,w)["gaps"] for r in g["reasons"]})

    def test_step3_absolute_time_does_not_double_offset(self):
        w={"startSec":20,"endSec":30,"clipStartSec":17,"clipEndSec":33,"step3Pilot":True}
        raw=result(w)
        raw["evidence"][0]["dialogueStart"]=True
        raw["coverage"][0]["dialogueStarts"]=1
        with self.assertRaises(m.ApiFailure):m.validate_step3(raw,w)
        raw["timeBasis"]="video_absolute"
        # Declaring absolute time but returning relative values is rejected as out of range.
        self.assertFalse(m.validate_step3(raw,w)["evidence"])
        for row in raw["evidence"]+raw["coverage"]:
            row["startSec"]+=17;row["endSec"]+=17
        out=m.validate_step3(raw,w)
        self.assertEqual(out["evidence"][0]["startSec"],20)
        self.assertEqual(out["turnCoverage"][0]["recordedStarts"],1)
        prompt=m.build_step3_prompt(video(),w)
        self.assertIn("元動画の担当時刻は 20〜30 秒",prompt)
        self.assertIn("クリップ0秒は元動画17秒",prompt)

    def test_step3_new_parser_single_early_probe_after_503(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            t=m.dt.datetime(2026,12,29,12,5,tzinfo=m.dt.timezone.utc)
            request={"mode":"recovery","requestId":"fixture","notBefore":t.isoformat()}
            failure={"status":"stopped_on_error","error":"temporary_unavailable (503)","attempted":1,"windows":{},"parserVersion":"previous"}
            with patch.object(m,"run_step3_pilot",return_value=failure) as pilot:
                m.run_step3_recovery(root,request,lambda x:x,clock=lambda:t)
                request["resumeParserVersion"]=m.STEP3_VERSION
                later=t+m.dt.timedelta(minutes=15)
                self.assertTrue(m.run_step3_recovery(root,request,lambda x:x,clock=lambda:later)["handled"])
                self.assertFalse(m.run_step3_recovery(root,request,lambda x:x,clock=lambda:later+m.dt.timedelta(minutes=15))["handled"])
                self.assertEqual(pilot.call_count,2)

    def test_independent_footage_and_probe_resume_once(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            t=m.dt.datetime(2026,12,29,12,5,tzinfo=m.dt.timezone.utc)
            req={"mode":"recovery","requestId":"r","notBefore":t.isoformat(),"collectUnseenFirst":True}
            def run(start):
                return m.run_step3_recovery(root,req,lambda x:x,clock=lambda:t+m.dt.timedelta(hours=start))
            def fake(root,transport,**kw):
                a=kw["start_sec"]
                if a==120:
                    return {"status":"stopped_on_error","error":"temporary_unavailable (503)","attempted":2,"windows":{"120":{"startSec":120,"endSec":150}}}
                if a==150:
                    return {"status":"ready_for_benchmark","attempted":4,"windows":{str(k):{"startSec":k,"endSec":k+30} for k in range(150,270,30)}}
                w={"startSec":20,"endSec":40,"evidence":[{"dialogueStart":True,"speakerBasis":"screen_label","speakerScreenLabel":"A"}]*3,"turnCoverage":[{"declaredStarts":3,"recordedStarts":3}]}
                return {"status":"ready_for_benchmark","attempted":1,"windows":{"20":w}}
            with patch.object(m,"run_step3_pilot",side_effect=fake) as pilot:
                self.assertEqual(run(0)["nextStartSec"],150)
                self.assertFalse(run(0)["handled"])
                self.assertEqual(run(1)["nextStartSec"],20)
                self.assertEqual(run(2)["status"],"ready_for_benchmark")
                self.assertFalse(run(3)["handled"])
                self.assertEqual([c.kwargs["start_sec"] for c in pilot.call_args_list],[120,150,20])

    def test_step3_isolated_five_windows_and_shared_quota(self):
        class PilotGemini(FakeGemini):
            def analyze(self,v,w,recheck=False):
                assert w["step3Pilot"] and not recheck
                r=result(w);r["evidence"][0]["dialogueStart"]=True
                for c in r["coverage"]:c["dialogueStarts"]=int(c["startSec"]==w["startSec"]-w["clipStartSec"])
                for row in r["coverage"]+r["evidence"]:
                    row["startSec"]+=w["clipStartSec"];row["endSec"]+=w["clipStartSec"]
                r["timeBasis"]="video_absolute"
                return r
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            p=root/"drafts"/(V+".json");m.write(p,m.empty_draft(video()))
            before=p.read_bytes()
            report=m.run_step3_pilot(root,PilotGemini())
            self.assertEqual(report["status"],"ready_for_benchmark")
            self.assertEqual(report["attempted"],5)
            self.assertEqual(m.read(root/"quota.json",{})["requests"],5)
            self.assertEqual(p.read_bytes(),before)
            resumed=m.run_step3_pilot(root,PilotGemini(),start_sec=60)
            self.assertEqual(resumed["attempted"],4)
            self.assertNotIn("0",resumed["windows"])
            targeted=m.run_step3_pilot(root,PilotGemini(),start_sec=20,end_sec=40,window_sec=20)
            self.assertEqual(targeted["attempted"],1)
            self.assertEqual(targeted["windows"]["20"]["clipStartSec"],17)
            self.assertEqual(targeted["windows"]["20"]["clipEndSec"],43)
            self.assertEqual(m.run_step3_pilot(root,PilotGemini(),window_sec=20)["attempted"],0)
            self.assertFalse((root/"run-latest.json").exists())
            self.assertEqual(m.run_step3_pilot(root,PilotGemini(),max_requests=5)["attempted"],0)
            ledger=m.read(root/"quota.json",{});ledger["providerDailyLimit"]=True;m.write(root/"quota.json",ledger)
            self.assertEqual(m.run_step3_pilot(root,PilotGemini())["status"],"provider_daily_limit")

    def test_step3_recovery_cooldown_fallback_resume_and_terminal(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            request={"mode":"recovery","requestId":"fixture","notBefore":"2026-12-29T08:00:00+00:00"}
            clock=[m.dt.datetime(2026,12,29,7,0,tzinfo=m.dt.timezone.utc)]
            make=lambda transport:transport
            delay=lambda hours:clock.__setitem__(0,clock[0]+m.dt.timedelta(hours=hours))
            def fake(root,transport,**kw):
                # First alternate transport unavailable, primary succeeds.
                if transport=="generateContent":
                    return {"status":"stopped_on_error","error":"temporary_unavailable (503)","attempted":1,"windows":{}}
                start=kw["start_sec"]
                if start==20:
                    w={"startSec":20,"endSec":40,"evidence":[{"dialogueStart":True,"speakerBasis":"screen_label","speakerScreenLabel":"名"} for _ in range(3)],
                       "turnCoverage":[{"declaredStarts":3,"recordedStarts":3}],"gaps":[]}
                    return {"status":"ready_for_benchmark","attempted":1,"windows":{"20":w}}
                if start==120:
                    return {"status":"stopped_on_error","error":"temporary_unavailable (503)","attempted":2,"windows":{"120":{"startSec":120,"endSec":150,"evidence":[]}}}
                return {"status":"ready_for_benchmark","attempted":4,"windows":{
                    str(a):{"startSec":a,"endSec":a+30,"evidence":[]} for a in range(150,270,30)}}
            with patch.object(m,"run_step3_pilot",side_effect=fake) as pilot:
                self.assertFalse(m.run_step3_recovery(root,request,make,clock=lambda:clock[0])["handled"])
                self.assertEqual(pilot.call_count,0)
                delay(1)
                self.assertTrue(m.run_step3_recovery(root,request,make,clock=lambda:clock[0])["handled"])
                self.assertFalse(m.run_step3_recovery(root,request,make,clock=lambda:clock[0])["handled"])
                self.assertEqual(pilot.call_count,1)
                delay(1)
                report=m.run_step3_recovery(root,request,make,clock=lambda:clock[0])
                self.assertEqual(report["stage"],"remainder")
                self.assertEqual(report["nextStartSec"],120)
                report=m.run_step3_recovery(root,request,make,clock=lambda:clock[0])
                self.assertEqual(report["nextStartSec"],150)
                self.assertFalse(m.run_step3_recovery(root,request,make,clock=lambda:clock[0])["handled"])
                delay(1)
                # Alternate transport also fails; next cooldown resumes from 150, not 120.
                m.run_step3_recovery(root,request,make,clock=lambda:clock[0])
                delay(2)
                report=m.run_step3_recovery(root,request,make,clock=lambda:clock[0])
                self.assertEqual(report["status"],"ready_for_benchmark")
                self.assertEqual(report["nextStartSec"],270)
                self.assertFalse(m.run_step3_recovery(root,request,make,clock=lambda:clock[0])["handled"])
                state=m.read(root/"step3-recovery-state.json",{})
                self.assertNotIn("evidence",str(state))
                self.assertEqual([x["requestedStartSec"] for x in state["runs"]],[20,20,120,150,150])

    def test_step3_recovery_narrows_a_structurally_weak_probe(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            request={"mode":"recovery","requestId":"split","notBefore":"2026-12-29T08:00:00+00:00"}
            t=m.dt.datetime(2026,12,29,8,0,tzinfo=m.dt.timezone.utc)
            def window(a,b,n):
                return {"startSec":a,"endSec":b,"evidence":[{"dialogueStart":True,"speakerBasis":"screen_label","speakerScreenLabel":"名"} for _ in range(n)],
                        "turnCoverage":[{"declaredStarts":n,"recordedStarts":n}],"gaps":[]}
            def fake(root,transport,**kw):
                if kw["window_sec"]==20:return {"status":"ready_for_benchmark","attempted":1,"windows":{"20":window(20,40,1)}}
                return {"status":"ready_for_benchmark","attempted":2,"windows":{"20":window(20,30,1),"30":window(30,40,2)}}
            with patch.object(m,"run_step3_pilot",side_effect=fake):
                r=m.run_step3_recovery(root,request,lambda x:x,clock=lambda:t)
                self.assertEqual(r["status"],"waiting")
                state=m.read(root/"step3-recovery-state.json",{})
                self.assertEqual(state["probeWindowSec"],10)
                r=m.run_step3_recovery(root,request,lambda x:x,clock=lambda:t+m.dt.timedelta(hours=1))
                self.assertEqual(r["stage"],"remainder")
                self.assertEqual(r["nextStartSec"],120)

    def test_step3_recovery_invalid_alternate_and_bounded_failures(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            request={"mode":"recovery","requestId":"cap","notBefore":"2026-12-29T08:00:00+00:00"}
            t=m.dt.datetime(2026,12,29,8,0,tzinfo=m.dt.timezone.utc)
            def fake(root,transport,**kw):
                return {"status":"stopped_on_error","attempted":1,"windows":{},
                        "error":"invalid_request (400)" if transport=="generateContent" else "temporary_unavailable (503)"}
            with patch.object(m,"run_step3_pilot",side_effect=fake) as pilot:
                for n in range(6):m.run_step3_recovery(root,request,lambda x:x,clock=lambda:t+m.dt.timedelta(hours=4*n))
                state=m.read(root/"step3-recovery-state.json",{})
                self.assertTrue(state["alternateDisabled"])
                self.assertEqual(state["status"],"exhausted")
                self.assertEqual(pilot.call_count,6)
                self.assertFalse(m.run_step3_recovery(root,request,lambda x:x,clock=lambda:t+m.dt.timedelta(hours=30))["handled"])
                self.assertEqual(pilot.call_count,6)

    def test_observation_first_prompt_and_truncation_hold(self):
        w=m.windows(645)[0]
        prompt=m.build_prompt(video(),w)
        self.assertIn("重要そうな発言だけを選ばず",prompt)
        self.assertIn("同じ話者の連続した異なる発言もまとめない",prompt)
        raw=result(w)
        raw["evidence"][0]["paraphrase"]="あ"*221
        out=m.validate_result(raw,w)
        self.assertIn("文字数超過",out["evidence"][0]["uncertainty"])
        self.assertTrue(any("model_uncertainty" in g["reasons"] for g in out["gaps"]))
        self.assertFalse(out["evidence"][0]["phrase"])

    def test_screen_label_requires_actual_name_field(self):
        w=m.windows(645)[0]
        raw=result(w)
        raw["evidence"][0].pop("speakerScreenLabel")
        evidence=m.validate_result(raw,w)["evidence"][0]
        self.assertEqual(evidence["speakerBasis"],"unclear")
        self.assertFalse(evidence["phrase"])

    def test_full_and_failed_inventory(self):
        old={"videos":[video("oldvideo123")]}
        full=m.inventory_scan(FakeYT(),old)
        self.assertEqual(full["scan"]["status"],"complete")
        self.assertEqual(full["scan"]["listed"],2)
        self.assertEqual(len(full["videos"]),3)
        self.assertEqual(next(v for v in full["videos"] if v["videoId"]=="oldvideo123")["availability"],"not_in_current_uploads")
        partial=m.inventory_scan(FakeYT(True),old)
        self.assertEqual(partial["scan"]["status"],"partial")
        self.assertEqual(next(v for v in partial["videos"] if v["videoId"]=="oldvideo123")["availability"],"public")
    def test_categories_duration(self):
        self.assertEqual([m.classify(s) for s in ["初星コミュ","親愛度10話","イベントコミュ","楽曲コミュ","サポートカード"]],list(m.CATEGORIES))
        self.assertEqual(m.classify("楽曲コミュ 親愛度"),"unknown")
        self.assertEqual(m.classify("SSRサポカ『テスト』コミュまとめ"),"support")
        self.assertEqual(m.seconds("PT1H5M30S"),3930)
        self.assertIsNone(m.seconds("no"))
    def test_only_commu_not_shorts_or_unclassified(self):
        self.assertTrue(m.commu_candidate(video()))
        self.assertFalse(m.commu_candidate(video()|{"category":"unknown"}))
        self.assertFalse(m.commu_candidate(video()|{"title":"楽曲コミュ 切り抜き"}))
        self.assertFalse(m.commu_candidate(video(duration=34)))
        self.assertFalse(m.commu_candidate(video()|{"possibleClip":True}))
    def test_interleave_categories_before_multiple_windows(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"draft.json";w=m.windows(645)
            tasks=[(False,video()|{"category":c},p,a) for c in m.PRIORITY for a in w[:2]]
            ordered=m.fair_order(tasks,8)
            self.assertEqual([t[1]["category"] for t in ordered[:5]],list(m.PRIORITY))
    def test_playlist_requires_story_title_not_just_membership(self):
        class Playlist:
            def get(self,res,**kw):
                if res=="playlists":return {"items":[{"id":"event-list","snippet":{"title":"イベントコミュ"}}]}
                return {"items":[{"contentDetails":{"videoId":V}},{"contentDetails":{"videoId":V2}}]}
        rows={V:video()|{"category":"unknown","title":"学マス 全話まとめ"},V2:video(V2)|{"category":"unknown","title":"かわいいところ"}}
        self.assertEqual(m.playlist_categories(Playlist(),rows),2)
        self.assertEqual(rows[V]["category"],"event")
        self.assertEqual(rows[V2]["category"],"unknown")

    def test_partition(self):
        w=m.windows(645)
        self.assertEqual(len(w),11);self.assertEqual(w[-1]["endSec"],645)
        self.assertEqual(w[1]["clipStartSec"],57)
        self.assertTrue(all(a["endSec"]==b["startSec"] for a,b in zip(w,w[1:])))
    def test_relative_timestamp_and_gaps(self):
        w=m.windows(645)[1];good=m.validate_result(result(w),w)
        self.assertEqual(good["status"],"model_reviewed")
        self.assertEqual(good["evidence"][0]["startSec"],60)
        bad=m.validate_result(result(w,"unclear","audio_only","audio_only"),w)
        self.assertEqual(bad["status"],"needs_recheck")
        self.assertIn("frames_unconfirmed",bad["gaps"][0]["reasons"])
        self.assertIn("speaker_unconfirmed",bad["gaps"][0]["reasons"])
        self.assertEqual(bad["evidence"][0]["phrase"],"")
    def test_missing_coverage_and_evidence(self):
        w=m.windows(645)[0];r=result(w);r["coverage"].pop();r["evidence"]=[]
        checked=m.validate_result(r,w)
        self.assertIn("coverage_missing_or_duplicate",checked["gaps"][-1]["reasons"])
        self.assertIn("dialogue_without_evidence",checked["gaps"][0]["reasons"])
        r=result(w);r["evidence"][0]["endSec"]=9999
        self.assertIn("invalid_evidence_range_or_shape",m.validate_result(r,w)["gaps"][0]["reasons"])
    def test_budget_is_durable_per_day(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"ledger.json"
            self.assertTrue(m.reserve(p,645,60,1,28800))
            self.assertFalse(m.reserve(p,645,60,1,28800))
            with patch.object(m,"day",return_value="future"):
                self.assertTrue(m.reserve(p,645,60,1,28800))
            self.assertFalse(m.reserve(p,29000,60,9,28800))
    def test_one_window_smoke_and_missing_ranges(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            report=m.run(root,FakeYT(),FakeGemini(),smoke=True,max_requests=1)
            self.assertEqual(report["attempted"],1)
            draft=m.read(root/"drafts"/(V+".json"),{})
            self.assertEqual(draft["processedSeconds"],60)
            self.assertEqual(draft["status"],"partial")
            self.assertEqual(draft["gaps"][0]["startSec"],60)
            second=m.run(root,FakeYT(),FakeGemini(),smoke=True,max_requests=1)
            self.assertEqual(second["attempted"],0)
    def test_smoke_transient_retry_same_day_and_no_duplicate_gap(self):
        class Unavailable(FakeGemini):
            def analyze(self,v,w,recheck=False): raise m.ApiFailure(503,"temporary_unavailable")
        with tempfile.TemporaryDirectory() as d:
            root=Path(d); first=m.run(root,FakeYT(),Unavailable(),smoke=True,max_requests=2)
            self.assertEqual(first["attempted"],1)
            draft=m.read(root/"drafts"/(V+".json"),{})
            self.assertEqual(len(draft["gaps"]),11)
            second=m.run(root,FakeYT(),FakeGemini(),smoke=True,max_requests=2)
            self.assertEqual(second["attempted"],1)
            draft=m.read(root/"drafts"/(V+".json"),{})
            self.assertEqual(draft["processedSeconds"],60)
            self.assertEqual(len(draft["windows"]["0"]["attempts"]),2)
            third=m.run(root,FakeYT(),FakeGemini(),smoke=True,max_requests=2)
            self.assertEqual(third["attempted"],0)
    def test_failure_is_recorded_and_stops_batch(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);r=m.run(root,FakeYT(),FakeGemini(True))
            self.assertEqual(r["analysisStatus"],"stopped_on_error")
            self.assertEqual(r["attempted"],1)
            draft=m.read(root/"drafts"/(V+".json"),{})
            self.assertEqual(draft["processedSeconds"],0)
            self.assertEqual(draft["windows"]["0"]["attempts"][0]["status"],"failed")
    def test_timeout_is_retryable_and_does_not_stop_after_one(self):
        class SometimesTimeout(FakeGemini):
            calls=0
            def analyze(self,v,w,recheck=False):
                self.calls+=1
                if self.calls==1: raise m.ApiFailure("timeout","request_timeout")
                return result(w)
        with tempfile.TemporaryDirectory() as d:
            r=m.run(Path(d),FakeYT(),SometimesTimeout(),max_requests=2)
            self.assertEqual(r["attempted"],2)
            self.assertEqual(r["saved"],1)
            self.assertTrue(m.is_temporary_attempt({"status":"failed","reason":"request_timeout (timeout)"}))

    def test_unconfirmed_free_mode_never_calls_gemini(self):
        with tempfile.TemporaryDirectory() as d:
            r=m.run(Path(d),FakeYT(),None)
            self.assertEqual(r["analysisStatus"],"not_enabled_or_key_missing")
            self.assertEqual(r["attempted"],0)
    def test_free_batch_continues_across_videos_with_clip_accounting(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            r=m.run(root,FakeYT(),FakeGemini())
            self.assertEqual((r["attempted"],r["updatedVideos"],r["saved"]),(22,2,22))
            self.assertEqual(r["quota"]["reservedVideoSeconds"],2*(645+10*6))
            self.assertEqual(r["wordingSamples"],22)
            self.assertEqual(m.run(root,None,FakeGemini(),refresh=False)["attempted"],0)

    def test_empty_markers_and_real_missing_detail(self):
        w=m.windows(645)[0];raw=result(w)
        raw["evidence"][0]["uncertainty"]="特になし。"
        for c in raw["coverage"]:c["missingDetail"]="なし"
        self.assertEqual(m.validate_result(raw,w)["evidence"][0]["phrase"],"テスト")
        raw["coverage"][0]["missingDetail"]="話者名の一部が隠れた"
        self.assertFalse(m.validate_result(raw,w)["evidence"][0]["phrase"])
        self.assertNotIn("村雨",m.build_prompt(video(),w))
    def test_unmatched_name_is_retained_for_review_not_profile(self):
        w=m.windows(645)[0];checked=m.validate_result(result(w),w)
        m.check_speakers(checked,[{"name":"別の名前","aliases":[]}])
        self.assertEqual(checked["status"],"needs_recheck")
        self.assertEqual(checked["evidence"][0]["speaker"],"架空テスト人物")
        self.assertFalse(m.draft_summary({"windows":{"0":checked}})["participantRefs"])
    def test_short_interval_of_long_video_fits(self):
        with tempfile.TemporaryDirectory() as d:
            r=m.run(Path(d),FakeYT(),FakeGemini(),max_seconds=63)
            self.assertEqual(r["saved"],1)
            self.assertEqual(r["quota"]["reservedVideoSeconds"],63)

    def test_only_readable_named_screen_evidence_with_exact_wording(self):
        w=m.windows(645)[1]
        raw=result(w,wording="screen_only")
        e=raw["evidence"][0]
        e.update(phrase="わたし、ですか……？",phraseKind="hesitation")
        for c in raw["coverage"]:c["audio"]="unavailable"
        self.assertEqual(m.validate_result(raw,w)["evidence"][0]["phrase"],e["phrase"])
        for change in [dict(phrase="あ"*25),dict(phrase="改行\nあり"),dict(speakerBasis="audio_only"),dict(uncertainty="曖昧"),dict(wordingBasis="conflict"),dict(speechKind="action")]:
            self.assertFalse(m.validate_result(raw|{"evidence":[e|change]},w)["evidence"][0]["phrase"])
        raw["coverage"][1]["frames"]="unavailable"
        self.assertFalse(m.validate_result(raw,w)["evidence"][0]["phrase"])

    def test_missing_quote_tracked_and_backfill_keeps_prior_on_failure(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            m.run(root,FakeYT(),FakeGemini(),smoke=True)
            p=root/"drafts"/(V+".json");draft=m.read(p,{})
            w=draft["windows"]["0"];w.pop("wordingVersion");w["attempts"][0].pop("parserVersion");w["evidence"][0]["phrase"]=""
            m.write(p,draft)
            r=m.run(root,FakeYT(),FakeGemini(),max_requests=4)
            self.assertEqual(m.read(p,{})["windows"]["0"]["evidence"][0]["phrase"],"テスト")
            raw=result(m.windows(645)[0]);raw["evidence"][0]["phrase"]=""
            gap=m.validate_result(raw,m.windows(645)[0])
            self.assertIn("wording_sample_missing",gap["gaps"][0]["reasons"])
            self.assertFalse(m.prefer_retry(m.read(p,{})["windows"]["0"],gap))

    def test_daily_provider_quota_stops_calls_until_reset(self):
        class Exhausted(FakeGemini):
            def analyze(self,*a):raise m.ApiFailure(429,"daily_quota")
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            self.assertEqual(m.run(root,FakeYT(),Exhausted())["analysisStatus"],"provider_daily_limit")
            self.assertEqual(m.run(root,FakeYT(),FakeGemini())["attempted"],0)
            with patch.object(m,"day",return_value="new"):
                self.assertGreater(m.run(root,FakeYT(),FakeGemini())["saved"],8)

    def test_continue_past_temporary_unavailability(self):
        class Unstable(FakeGemini):
            n=0
            def analyze(self,*a):
                self.n+=1
                if self.n==1:raise m.ApiFailure(503,"temporary_unavailable")
                return super().analyze(*a)
        with tempfile.TemporaryDirectory() as d:
            r=m.run(Path(d),FakeYT(),Unstable())
            self.assertEqual(r["saved"],21)
            self.assertEqual(len(r["errors"]),1)
    def test_smoke_model_fallback_after_two_503s(self):
        class Unavailable(FakeGemini):
            def analyze(self,v,w,recheck=False): raise m.ApiFailure(503,"temporary_unavailable")
        class Fallback(FakeGemini):
            model=m.FALLBACK_MODEL
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            for _ in range(2):
                r=m.run(root,FakeYT(),Unavailable(),smoke=True,max_requests=3)
                self.assertEqual(r["attempted"],1)
            self.assertEqual(m.choose_model(root),m.FALLBACK_MODEL)
            r=m.run(root,FakeYT(),Fallback(),smoke=True,max_requests=3)
            self.assertEqual(r["attempted"],1)
            draft=m.read(root/"drafts"/(V+".json"),{})
            self.assertEqual(draft["processedSeconds"],60)
            self.assertEqual([a["model"] for a in draft["windows"]["0"]["attempts"]],[m.MODEL,m.MODEL,m.FALLBACK_MODEL])
            self.assertEqual(m.run(root,FakeYT(),Fallback(),smoke=True,max_requests=3)["attempted"],0)
    def test_provider_outages_do_not_exhaust_window_review_budget(self):
        class Unavailable(FakeGemini):
            def analyze(self,v,w,recheck=False): raise m.ApiFailure(503,"temporary_unavailable")
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            for day in ("2026-12-24","2026-12-25","2026-12-26","2026-12-27"):
                with patch.object(m,"day",return_value=day):
                    self.assertEqual(m.run(root,FakeYT(),Unavailable(),max_requests=1)["attempted"],1)
            with patch.object(m,"day",return_value="2026-12-28"):
                self.assertEqual(m.run(root,FakeYT(),FakeGemini(),max_requests=1)["saved"],1)
            draft=m.read(root/"drafts"/(V+".json"),{})
            self.assertEqual(draft["processedSeconds"],60)
            self.assertEqual(len(draft["windows"]["0"]["attempts"]),5)
    def test_model_fallback_not_for_quota(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            report={"model":m.MODEL,"quota":{"requests":2},"errors":[{"reason":"temporary_unavailable (503)"}]}
            m.write(root/"run-latest.json",report)
            self.assertEqual(m.choose_model(root),m.FALLBACK_MODEL)
            report["errors"]=[{"reason":"quota_or_rate_limit (429)"}]
            m.write(root/"run-latest.json",report)
            self.assertEqual(m.choose_model(root),m.MODEL)
    def test_diagnostic_alternate_transport_once_and_preserve_history(self):
        class Probe(FakeGemini):
            model=m.FALLBACK_MODEL
            def probe(self): return True
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            m.write(root/"inventory.json",m.inventory_scan(FakeYT(),{}))
            r=m.run_diagnostic(root,Probe())
            self.assertEqual(r["textStatus"],"passed")
            self.assertEqual(r["videoStatus"],"passed")
            self.assertEqual(m.read(root/"quota.json",{})["requests"],2)
            self.assertEqual(m.read(root/"drafts"/(V+".json"),{})["processedSeconds"],60)
            self.assertEqual(m.run_diagnostic(root,Probe()),r)
            self.assertEqual(m.read(root/"quota.json",{})["requests"],2)
    def test_diagnostic_stops_if_text_fails(self):
        class Probe(FakeGemini):
            def probe(self): raise m.ApiFailure(503,"temporary_unavailable")
            def analyze(self,*a):raise AssertionError("video must not be called")
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);r=m.run_diagnostic(root,Probe())
            self.assertEqual(r["textStatus"],"failed")
            self.assertEqual(r["videoStatus"],"not_run")
            self.assertEqual(m.read(root/"quota.json",{})["requests"],1)
    def test_generate_content_contract(self):
        w=m.windows(645)[0];raw=result(w)
        with patch.object(m,"request_json",return_value={"candidates":[{"finishReason":"STOP","content":{"parts":[{"thought":True,"text":"internal"},{"text":m.json.dumps(raw)}]}}]}) as req:
            self.assertEqual(m.GenerateContentGemini("FAKE",m.FALLBACK_MODEL).analyze(video(),w),raw)
            p=req.call_args.kwargs["data"]["contents"][0]["parts"][0]
            self.assertEqual(p["videoMetadata"]["contentLayers"],["FRAMES","AUDIO"])
            self.assertEqual(p["mediaProcessing"],"STATIC")
    def test_media_probe_distinguishes_inline_from_url_without_retaining_output(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            m.write(root/"inventory.json",m.inventory_scan(FakeYT(),{}))
            with patch.object(m,"create_probe_video",return_value="test"),patch.object(m,"media_probe",side_effect=["RED BLUE",m.ApiFailure(503,"temporary_unavailable")]) as probe:
                r=m.run_media_diagnostic(root,m.Gemini("FAKE",m.LITE_MODEL))
                self.assertEqual(r["inlineStatus"],"passed"); self.assertEqual(r["urlStatus"],"failed")
                self.assertEqual(probe.call_args_list[1].args[1],{"type":"video","uri":video()["url"]})
                self.assertEqual(m.read(root/"quota.json",{})["requests"],2)
                self.assertEqual(m.run_media_diagnostic(root,m.Gemini("FAKE",m.LITE_MODEL)),r)
                self.assertEqual(probe.call_count,2)
    def test_media_probe_no_free_key(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d);r=m.run_media_diagnostic(root,None)
            self.assertEqual(r["reason"],"free_mode_or_key_missing")
            self.assertFalse((root/"quota.json").exists())
    def test_recover_same_day_hole_first_and_bound_retries(self):
        class ServiceOutage(FakeGemini):
            def analyze(self,*args):
                raise m.ApiFailure(503,"temporary_unavailable")
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            for n in (1,2):
                r=m.run(root,FakeYT(),ServiceOutage(),max_requests=n)
                self.assertEqual(r["errors"][0]["startSec"],0)
                self.assertEqual(r["recoveryWindows"],n-1)
            r=m.run(root,FakeYT(),FakeGemini(),max_requests=3)
            self.assertEqual(r["recoveryWindows"],0)
            draft=m.read(root/"drafts"/(V+".json"),{})
            self.assertEqual(len(draft["windows"]["0"]["attempts"]),2)
            self.assertTrue(draft["windows"]["60"]["coverage"])

    def test_short_tail_advanced_before_new_video(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            v=video(V2,191)
            draft=m.empty_draft(v)
            for w in m.windows(191)[:3]:
                draft["windows"][str(w["startSec"])]=w|m.validate_result(result(w),w)
            m.draft_status(draft)
            path=root/"drafts"/(V2+".json")
            m.write(path,draft)
            m.write(root/"inventory.json",{"videos":[video(),v],"scan":{"status":"complete","quotaDate":m.day()}})
            report=m.run(root,None,FakeGemini(),max_requests=1,refresh=False)
            self.assertEqual(report["saved"],1)
            self.assertEqual(m.read(path,{})["processedSeconds"],191)
            self.assertEqual(report["quota"]["reservedVideoSeconds"],14)

    def test_audio_observation_not_substituted_for_screen_text(self):
        w=m.windows(240)[2]
        for basis in ("screen_audio_agree","screen_only","audio_only","conflict"):
            raw=result(w,wording=basis)
            raw["evidence"][0].update(audioCue="言い直す前に短い間",audioSummary="迷いながら参加を希望する")
            e=m.validate_result(raw,w)["evidence"][0]
            self.assertEqual(bool(e.get("audioCue")),basis!="screen_only")
            self.assertEqual(bool(e.get("audioSummary")),basis!="screen_only")
            self.assertEqual(bool(e["phrase"]),basis in ("screen_audio_agree","screen_only"))
        raw=result(w)
        raw["evidence"][0]["audioCue"]="大きな声"
        raw["coverage"][1]["audio"]="unavailable"
        window=m.validate_result(raw,w)
        e=window["evidence"][0]
        self.assertEqual((e["wordingBasis"],e["phrase"],e.get("audioCue")),("unclear","",None))
        self.assertEqual(window["status"],"needs_recheck")

    def test_request_contract(self):
        w=m.windows(645)[1];raw=result(w)
        with patch.object(m,"request_json",return_value={"status":"completed","steps":[{"type":"model_output","content":[{"type":"text","text":m.json.dumps(raw)}]}]}) as req:
            self.assertEqual(m.Gemini("FAKE").analyze(video(),w),raw)
            data=req.call_args.kwargs["data"]
            self.assertEqual(data["input"][0]["processing"]["content_layers"],["frames","audio"])
            self.assertEqual(data["input"][0]["processing"]["start_offset"],"57s")
            self.assertFalse(data["store"])
    def test_distributed_samples_use_relative_slots_and_preserve_endings(self):
        w=m.windows(800)[7]
        raw=result(w)
        e=raw["evidence"][0]
        a=e["startSec"]
        raw["evidence"]=[dict(e,startSec=a+i*10,endSec=a+i*10+6,phrase=t,
            phraseScope="sentence" if i!=0 else "excerpt",phraseKind="address" if i==0 else "ending")
            for i,t in enumerate(["先生","確認します。","テスト、","再考します。","調べます。","返答します。"])]
        out=m.validate_result(raw,w)
        kept=[x for x in out["evidence"] if x["phrase"]]
        self.assertEqual([x["startSec"] for x in kept],[430,450,470])
        self.assertTrue(all(x["phraseScope"]=="sentence" for x in kept))
        self.assertTrue(all("phraseScope" not in x for x in out["evidence"] if not x["phrase"]))
        self.assertEqual(out["wordingVersion"],3)
        self.assertFalse(m.prefer_retry(out,m.validate_result(result(w),w)))

    def test_supplement_keeps_previous_claims_and_requires_exact_match(self):
        w=m.windows(90)[0]
        raw=result(w)
        raw["evidence"]=[dict(raw["evidence"][0],startSec=i,endSec=i+8,
            phrase="架空の確認"+str(i),phraseScope="sentence") for i in (0,20,40)]
        new=m.validate_result(raw,w)
        old={**w,**copy.deepcopy(new)}
        old["wordingVersion"]=2
        for x in old["evidence"]:
            x.update(phrase="",phraseKind="none",paraphrase="以前の要旨")
            del x["phraseScope"]
        old["evidence"][2]["target"]="別の人"
        out=m.supplement(old,new,V,{"draft:"+V+":0:0"})
        self.assertEqual([x["phrase"] for x in out["evidence"]],["","架空の確認20",""])
        self.assertEqual(out["evidence"][1]["paraphrase"],"以前の要旨")
        self.assertTrue(all(not x["phrase"] for x in old["evidence"]))
        self.assertEqual(m.supplement(out,new,V,{"draft:"+V+":0:0"}),out)

    def test_temporary_error_does_not_downgrade_old_window(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            m.run(root,FakeYT(),FakeGemini(),smoke=True)
            p=root/"drafts"/(V+".json")
            draft=m.read(p,{})
            old=draft["windows"]["0"]
            old["wordingVersion"]=2
            old["attempts"][0]["parserVersion"]="old"
            m.write(p,draft)
            class Unavailable(FakeGemini):
                def analyze(self,v,w,recheck=False):
                    if "sampleTimes" in w:raise m.ApiFailure(503,"temporary_unavailable")
                    return result(w)
            m.run(root,FakeYT(),Unavailable(),max_requests=4)
            out=m.read(p,{})["windows"]["0"]
            self.assertEqual(len(out["attempts"]),2)
            for key in ["status","evidence","gaps","wordingVersion"]:
                self.assertEqual(out[key],old[key])

    def test_main_story_priority_and_supplemental_metadata(self):
        class Sources(FakeYT):
            def get(self,resource,**params):
                if resource=="videos" and params.get("id")==",".join(m.MAIN_SOURCES):
                    return {"items":[{"id":vid,"snippet":{"title":title,"channelId":"other-public-channel"},
                        "contentDetails":{"duration":"PT2M"},"status":{"privacyStatus":"public"}} for vid,title in
                        [("Jf60QjzKNMM","初星コミュ 第1章～第3章 一挙配信"),("CTPvlF7ZhZU","初星コミュ ４章１～５話")]]}
                return super().get(resource,**params)
        rows=m.inventory_scan(Sources(),{"videos":[]})["videos"]
        first,second=list(m.MAIN_SOURCES)
        self.assertTrue(all(m.commu_candidate(v) for v in rows if v["videoId"] in m.MAIN_SOURCES))
        late={**video("12345678901",120),"title":"初星コミュ 第４章１６～２０話","category":"hatsuboshi"}
        self.assertEqual(m.main_order(late),(4,16))
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            self.assertIsNone(m.main_gate(root,[late]))
            self.assertEqual(m.main_gate(root,[v for v in rows if v["videoId"]!=second]+[late]),first)
            m.write(root/"drafts"/(first+".json"),{"windows":{str(w["startSec"]):{"coverage":[1]} for w in m.windows(120)}})
            self.assertEqual(m.main_gate(root,rows+[late]),second)
            m.write(root/"drafts"/(second+".json"),{"windows":{str(w["startSec"]):{"coverage":[1]} for w in m.windows(120)}})
            self.assertEqual(m.main_gate(root,rows+[late]),late["videoId"])

if __name__=="__main__":unittest.main()
