import json, urllib.request, datetime, collections
def read(path):
    import subprocess
    return json.loads(subprocess.check_output(["curl","-fsSL","--max-time","45","https://mayweallgethome.org/"+path]))
directory={str(row[0]):row for row in read("city-search.json")}
entries=read("offerings")["entries"]
counts=collections.Counter(str(row["cityId"]) for row in entries if row.get("city") and str(row.get("cityId")) in directory)
assert counts
places=[[round(directory[key][4],2), round(directory[key][3],2),directory[key][1],directory[key][2],total] for key,total in counts.most_common()]
with open("memorial-counts.json","w") as file:
    json.dump(dict(time=datetime.datetime.now(datetime.timezone.utc).isoformat(),total=len(entries),places=places),file,ensure_ascii=False)
