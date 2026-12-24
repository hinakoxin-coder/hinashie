#!/usr/bin/env python3
"""Import a permitted YouTube community video; publish only a short AI summary, never a transcript."""
import json,os,re,subprocess,tempfile,pathlib,datetime,urllib.request
VIDEO=os.environ.get("VIDEO_URL","https://www.youtube.com/watch?v=-RXnJy-lTLQ")
ID=re.search(r"(?:v=|youtu.be/)([\w-]{11})",VIDEO)
if not ID: raise SystemExit("Invalid YouTube URL")
id=ID.group(1)
out=pathlib.Path("fukuoka-trip-deploy/story-lab-data.json")
db=json.loads(out.read_text()) if out.exists() else {"stories":[]}
entry={"id":id,"url":"https://www.youtube.com/watch?v="+id,"status":"metadata-only","updated":datetime.datetime.now(datetime.timezone.utc).isoformat()}
with tempfile.TemporaryDirectory() as d:
 def run(args):
  return subprocess.run(args,cwd=d,capture_output=True,text=True,timeout=180)
 info=run(["yt-dlp","--dump-single-json","--skip-download",VIDEO])
 if info.returncode:
  entry["status"]="fetch-failed"
  print("METADATA FETCH FAILED",info.stderr[-800:])
 else:
  obj=json.loads(info.stdout)
  entry.update(title=obj.get("title",""),channel=obj.get("uploader",""),duration=obj.get("duration"))
  sub=run(["yt-dlp","--skip-download","--write-subs","--write-auto-subs","--sub-langs","ja,ja-orig","--sub-format","vtt","-o",id+".%(ext)s",VIDEO])
  texts=[]
  for f in pathlib.Path(d).glob("*.vtt"):
   for line in f.read_text(errors="ignore").splitlines():
    if not line.strip() or "-->" in line or line.startswith(("WEBVTT","Kind:","Language:")) or line.strip().isdigit():continue
    line=re.sub(r"<[^>]+>","",line).strip()
    if line and (not texts or texts[-1]!=line):texts.append(line)
  transcript="\n".join(texts)[:80000]
  if not transcript:
   entry["status"]="no-accessible-subtitles"
  elif not os.environ.get("OPENAI_API_KEY"):
   entry["status"]="needs-ai-key"
  else:
   prompt="あなたは学園アイドルマスターのコミュを分析する編集者です。提供された字幕だけに基づき、推測を事実と混同しないでください。JSONで返答してください。キーは summary (日本語200文字以内), characters (人物名の配列), events (各項目は summary と evidence の短い引用で最大8件), relationships (人物間の変化と根拠の配列), uncertainties (不確実な点の配列)。著作権に配慮し引用は最小限に。"
   payload=json.dumps({"model":os.environ.get("OPENAI_MODEL","gpt-4.1-mini"),"messages":[{"role":"system","content":prompt},{"role":"user","content":"動画タイトル: "+entry.get("title","")+"\n字幕:\n"+transcript}],"response_format":{"type":"json_object"}},ensure_ascii=False).encode()
   req=urllib.request.Request("https://api.openai.com/v1/chat/completions",data=payload,headers={"Authorization":"Bearer "+os.environ["OPENAI_API_KEY"],"Content-Type":"application/json"})
   try:
    with urllib.request.urlopen(req,timeout=120) as resp: answer=json.load(resp)
    analysis=json.loads(answer["choices"][0]["message"]["content"])
    entry.update(status="analyzed",analysis=analysis)
   except Exception as exc:
    entry["status"]="analysis-failed";print("AI analysis failed",str(exc)[:250])
db["stories"]=[x for x in db["stories"] if x.get("id")!=id]+[entry]
out.write_text(json.dumps(db,ensure_ascii=False,indent=2)+"\n")
print("RESULT",id,entry["status"],entry.get("title",""))
